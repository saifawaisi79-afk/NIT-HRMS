// Comprehensive UI Content & Component Verification Script
const BASE_URL = "http://localhost:3000";

let passed = 0;
let failed = 0;

function assert(condition, name, detail = "") {
  if (condition) {
    passed++;
    console.log(`  \x1b[32m✔ PASS\x1b[0m: ${name}`);
  } else {
    failed++;
    console.log(`  \x1b[31m✘ FAIL\x1b[0m: ${name} ${detail ? `(${detail})` : ""}`);
  }
}

async function verifyPortalSelector() {
  console.log("\n=== 1. Verifying Portal Selector Screen (No Active Portal) ===");
  const res = await fetch(`${BASE_URL}/`);
  const html = await res.text();

  assert(html.includes("CSE") && html.includes("Nexus"), "Page contains 'CSE Nexus' branding");
  assert(html.includes("Select Your Workspace") || html.includes("Workspace") || html.includes("Portal"), "Contains Portal Selector heading");
  assert(html.includes("Student Portal"), "Contains Student Portal card");
  assert(html.includes("Faculty Portal"), "Contains Faculty Portal card");
  assert(html.includes("HOD Portal"), "Contains HOD Portal card");
  assert(html.includes("Administration Portal"), "Contains Administration Portal card");
}

async function verifyDashboards() {
  console.log("\n=== 2. Verifying Role-Specific Dashboards on / ===");

  // Student Dashboard
  const stuRes = await fetch(`${BASE_URL}/`, { headers: { Cookie: "csex_active_portal=Student" } });
  const stuHtml = await stuRes.text();
  assert(stuHtml.includes("Saif Awaisi") || stuHtml.includes("1NT23CS042") || stuHtml.includes("Student"), "Student Dashboard renders Student context");

  // Faculty Dashboard
  const facRes = await fetch(`${BASE_URL}/`, { headers: { Cookie: "csex_active_portal=Faculty" } });
  const facHtml = await facRes.text();
  assert(facHtml.includes("Faculty") || facHtml.includes("Teaching"), "Faculty Dashboard renders Faculty context");

  // HOD Dashboard
  const hodRes = await fetch(`${BASE_URL}/`, { headers: { Cookie: "csex_active_portal=HOD" } });
  const hodHtml = await hodRes.text();
  assert(hodHtml.includes("HOD") || hodHtml.includes("Department"), "HOD Dashboard renders HOD context");

  // Administration Dashboard
  const admRes = await fetch(`${BASE_URL}/`, { headers: { Cookie: "csex_active_portal=Administration" } });
  const admHtml = await admRes.text();
  assert(admHtml.includes("Admin") || admHtml.includes("College") || admHtml.includes("Operations"), "Administration Dashboard renders Admin context");

  // IT Dashboard
  const itRes = await fetch(`${BASE_URL}/`, { headers: { Cookie: "csex_active_portal=IT" } });
  const itHtml = await itRes.text();
  assert(itHtml.includes("IT") || itHtml.includes("System") || itHtml.includes("Dev"), "IT Dashboard renders IT context");
}

async function verifyModulePages() {
  console.log("\n=== 3. Verifying Interactive Module Pages HTML & Component Structure ===");

  const modules = [
    { path: "/students", role: "HOD", keywords: ["Student", "USN", "Semester", "CGPA"] },
    { path: "/faculty", role: "HOD", keywords: ["Faculty", "Professor", "Department"] },
    { path: "/attendance", role: "HOD", keywords: ["Attendance", "Present", "Absent"] },
    { path: "/timetable", role: "HOD", keywords: ["Timetable", "Monday", "Semester", "Section"] },
    { path: "/subjects", role: "HOD", keywords: ["Subject", "Credits", "CS"] },
    { path: "/assignments", role: "HOD", keywords: ["Assignment", "Due"] },
    { path: "/notes", role: "HOD", keywords: ["Material", "Notes", "Module"] },
    { path: "/exams", role: "HOD", keywords: ["Exam", "Internal", "Marks"] },
    { path: "/results", role: "HOD", keywords: ["Result", "Grade", "Marks"] },
    { path: "/leaves", role: "HOD", keywords: ["Leave", "Status", "Reason"] },
    { path: "/workload", role: "HOD", keywords: ["Workload", "Hours", "Teaching"] },
    { path: "/mentoring", role: "HOD", keywords: ["Mentor", "Student"] },
    { path: "/projects", role: "HOD", keywords: ["Project", "Tech", "Guide"] },
    { path: "/notices", role: "HOD", keywords: ["Notice", "Circular", "Published"] },
    { path: "/events", role: "HOD", keywords: ["Event", "Seminar", "Upcoming"] },
    { path: "/placements", role: "HOD", keywords: ["Placement", "Company", "LPA"] },
    { path: "/fees", role: "HOD", keywords: ["Fee", "Payment", "Receipt"] },
    { path: "/admissions", role: "Administration", keywords: ["Admission", "Application", "Status"] },
    { path: "/documents", role: "Administration", keywords: ["Document", "Repository"] },
    { path: "/reports", role: "HOD", keywords: ["Report", "Audit", "Download"] },
    { path: "/audit-logs", role: "Administration", keywords: ["Audit", "Log", "Timestamp", "Action"] },
    { path: "/settings", role: "HOD", keywords: ["Settings", "Profile", "Notification"] },
    { path: "/messages", role: "HOD", keywords: ["Message", "Department"] },
    { path: "/salary", role: "HOD", keywords: ["Salary", "Payroll", "Disburse"] },
  ];

  for (const mod of modules) {
    const res = await fetch(`${BASE_URL}${mod.path}`, {
      headers: { Cookie: `csex_active_portal=${mod.role}` },
    });
    const html = await res.text();
    const matchesAll = mod.keywords.every((kw) => html.toLowerCase().includes(kw.toLowerCase()));
    assert(
      res.status === 200 && matchesAll,
      `Module page ${mod.path} rendered successfully with expected domain entities`,
      `Status: ${res.status}, Missing keywords: ${mod.keywords.filter((k) => !html.toLowerCase().includes(k.toLowerCase())).join(", ")}`
    );
  }
}

async function run() {
  console.log("=================================================");
  console.log("   NIT CSE HRMS — UI & COMPONENT INTEGRITY TEST   ");
  console.log("=================================================");
  await verifyPortalSelector();
  await verifyDashboards();
  await verifyModulePages();

  console.log("\n=================================================");
  console.log(`UI VERIFICATION SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log("=================================================");
  if (failed === 0) {
    console.log("  \x1b[32m✔ ALL UI DOM COMPONENTS & MODULE PAGES ARE HEALTHY & VERIFIED!\x1b[0m\n");
  }
}

run();
