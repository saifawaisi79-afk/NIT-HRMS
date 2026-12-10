import http from "http";

const BASE_URL = "http://localhost:3000";

function fetchRoute(path, cookie = "") {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const req = http.get(
      url,
      {
        headers: {
          Cookie: cookie,
          "User-Agent": "NIT-QA-Runner/1.0",
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        });
      }
    );
    req.on("error", reject);
  });
}

async function runQAFlows() {
  console.log("=================================================");
  console.log("   NIT CSE HRMS — ROLE WORKFLOW & QA VERIFICATION");
  console.log("=================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✔ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✖ FAIL: ${message}`);
      failed++;
    }
  }

  // --- FLOW 1: STUDENT FLOW ---
  console.log("=== Flow 1: Student Workflow ===");
  try {
    const studentCookie = "csex_active_portal=Student";
    const dash = await fetchRoute("/", studentCookie);
    assert(dash.status === 200, "Student accesses dashboard (200 OK)");
    assert(dash.body.includes("Saif Awaisi"), "Dashboard identifies enrolled student context");
    assert(dash.body.includes("Attendance Shortage Alert"), "Shortage alert banner rendered for course < AICTE cutoff");
    assert(dash.body.includes("Full Matrix"), "Schedule links to full weekly timetable matrix");

    const results = await fetchRoute("/results", studentCookie);
    assert(results.status === 200, "Student accesses academic results & transcripts (200 OK)");

    const fees = await fetchRoute("/fees", studentCookie);
    assert(fees.status === 200, "Student accesses fee ledger and payment modal (200 OK)");
    assert(fees.body.includes("125,000") || fees.body.includes("75,000"), "Fee amounts formatted accurately with Indian currency");

    const leaves = await fetchRoute("/leaves", studentCookie);
    assert(leaves.status === 200, "Student accesses leave application / medical slip submission (200 OK)");
  } catch (err) {
    assert(false, `Flow 1 error: ${err.message}`);
  }

  // --- FLOW 2: FACULTY FLOW ---
  console.log("\n=== Flow 2: Faculty Workflow ===");
  try {
    const facultyCookie = "csex_active_portal=Faculty";
    const att = await fetchRoute("/attendance", facultyCookie);
    assert(att.status === 200, "Faculty accesses attendance marking register (200 OK)");
    assert(att.body.includes("Keyboard Fast Path"), "Fast-path keyboard navigation instructions available");
    assert(att.body.includes("Toggle Absentees"), "Bulk toggle absentees action present");

    const assignments = await fetchRoute("/assignments", facultyCookie);
    assert(assignments.status === 200, "Faculty accesses assignments grading workspace (200 OK)");

    const leaves = await fetchRoute("/leaves", facultyCookie);
    assert(leaves.status === 200, "Faculty accesses leaves review queue (200 OK)");
  } catch (err) {
    assert(false, `Flow 2 error: ${err.message}`);
  }

  // --- FLOW 3: ADMIN FLOW ---
  console.log("\n=== Flow 3: Administration Workflow ===");
  try {
    const adminCookie = "csex_active_portal=Administration";
    const students = await fetchRoute("/students", adminCookie);
    assert(students.status === 200, "Admin accesses student master registry (200 OK)");
    assert(students.body.includes("Enrol New Student") || students.body.includes("Enrol"), "Add student action present");

    const fees = await fetchRoute("/fees", adminCookie);
    assert(fees.status === 200, "Admin accesses fee collection ledger (200 OK)");
    assert(fees.body.includes("Export Fee Ledger"), "Fee ledger CSV export available");

    const reports = await fetchRoute("/reports", adminCookie);
    assert(reports.status === 200, "Admin accesses MIS analytics & reports (200 OK)");
  } catch (err) {
    assert(false, `Flow 3 error: ${err.message}`);
  }

  // --- FLOW 4: RESILIENCE & EDGE CASES ---
  console.log("\n=== Flow 4: Security, A11y & Edge Cases ===");
  try {
    // Unauthenticated access
    const unauth = await fetchRoute("/salary", "");
    assert(unauth.status === 307 || unauth.status === 302, "Unauthenticated access to protected route redirects (307/302)");

    // Student attempting admin route
    const studentBlocked = await fetchRoute("/salary", "csex_active_portal=Student");
    assert(studentBlocked.status === 307 || studentBlocked.status === 302, "Student blocked from salary ledger -> redirects to /unauthorized");

    // Skip to main content link on HTML
    const homeHtml = await fetchRoute("/", "csex_active_portal=Student");
    assert(homeHtml.body.includes("Skip to main content"), "Accessible 'Skip to main content' link present in DOM");
    assert(homeHtml.body.includes("id=\"main-content\""), "Target main content anchor defined with id='main-content'");
  } catch (err) {
    assert(false, `Flow 4 error: ${err.message}`);
  }

  console.log("\n=================================================");
  console.log(`WORKFLOW VERIFICATION SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log("=================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runQAFlows();
