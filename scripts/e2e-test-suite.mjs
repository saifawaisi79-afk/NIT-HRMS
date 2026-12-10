// Comprehensive End-to-End Test Suite for NIT CSE HRMS
// Tests API RBAC, Page Routing RBAC, Data Operations, and Middleware Integrity

const BASE_URL = "http://localhost:3000";

const ALL_ROLES = ["Student", "Faculty", "HOD", "Administration", "IT"];

const PROTECTED_PAGES = [
  "/students",
  "/faculty",
  "/attendance",
  "/timetable",
  "/subjects",
  "/assignments",
  "/notes",
  "/exams",
  "/results",
  "/leaves",
  "/workload",
  "/mentoring",
  "/projects",
  "/notices",
  "/events",
  "/placements",
  "/fees",
  "/admissions",
  "/documents",
  "/reports",
  "/audit-logs",
  "/settings",
  "/messages",
  "/salary",
];

const ROUTE_ROLE_MAP = {
  "/students": ["HOD", "Administration", "IT"],
  "/faculty": ["Faculty", "HOD", "Administration", "IT"],
  "/fees": ["Student", "HOD", "Administration"],
  "/salary": ["Faculty", "HOD", "Administration", "IT"],
  "/admissions": ["Administration"],
  "/audit-logs": ["Administration", "IT"],
  "/reports": ["Faculty", "HOD", "Administration"],
  "/workload": ["Faculty", "HOD", "Administration"],
  "/attendance": ["Student", "Faculty", "HOD", "Administration"],
  "/timetable": ["Student", "Faculty", "HOD", "Administration"],
  "/subjects": ["Student", "Faculty", "HOD", "Administration"],
  "/assignments": ["Student", "Faculty", "HOD"],
  "/notes": ["Student", "Faculty", "HOD"],
  "/exams": ["Student", "Faculty", "HOD", "Administration"],
  "/results": ["Student", "HOD", "Administration"],
  "/leaves": ["Student", "Faculty", "HOD", "Administration"],
  "/mentoring": ["Student", "Faculty", "HOD"],
  "/projects": ["Student", "Faculty", "HOD", "Administration"],
  "/notices": ["Student", "Faculty", "HOD", "Administration"],
  "/events": ["Student", "Faculty", "HOD", "Administration"],
  "/placements": ["Student", "HOD", "Administration"],
  "/documents": ["Student", "HOD", "Administration"],
  "/settings": ["Student", "Faculty", "HOD", "Administration", "IT"],
  "/messages": ["Student", "Faculty", "HOD", "Administration", "IT"],
};

let passedCount = 0;
let failedCount = 0;
const failures = [];

function assert(condition, testName, details = "") {
  if (condition) {
    passedCount++;
    console.log(`  \x1b[32m✔ PASS\x1b[0m: ${testName}`);
  } else {
    failedCount++;
    failures.push({ testName, details });
    console.log(`  \x1b[31m✘ FAIL\x1b[0m: ${testName} ${details ? `(${details})` : ""}`);
  }
}

async function testPublicPages() {
  console.log("\n=== 1. Public Pages Testing ===");
  const publicPages = ["/", "/login", "/unauthorized"];
  for (const path of publicPages) {
    const res = await fetch(`${BASE_URL}${path}`, { redirect: "manual" });
    assert(res.status === 200, `Public page ${path} is accessible (200 OK)`, `Got ${res.status}`);
  }
}

async function testUnauthenticatedProtectedPages() {
  console.log("\n=== 2. Unauthenticated Protected Pages (Should redirect to /) ===");
  for (const path of PROTECTED_PAGES) {
    const res = await fetch(`${BASE_URL}${path}`, { redirect: "manual" });
    const isRedirect = res.status === 307 || res.status === 302 || res.status === 308;
    const location = res.headers.get("location");
    assert(
      isRedirect && location && (location === "/" || location.endsWith("/")),
      `Unauthenticated access to ${path} redirects to /`,
      `Status: ${res.status}, Location: ${location}`
    );
  }
}

async function testPageRoleAccessControl() {
  console.log("\n=== 3. Page Route RBAC Matrix Testing (All 5 Roles × 24 Pages) ===");
  for (const role of ALL_ROLES) {
    console.log(`\n  --- Testing Role: [${role}] ---`);
    for (const path of PROTECTED_PAGES) {
      const allowedRoles = ROUTE_ROLE_MAP[path] || [];
      const isAllowed = allowedRoles.includes(role);

      const res = await fetch(`${BASE_URL}${path}`, {
        headers: {
          Cookie: `csex_active_portal=${role}`,
        },
        redirect: "manual",
      });

      if (isAllowed) {
        assert(
          res.status === 200,
          `Role ${role} accessing allowed page ${path} -> 200 OK`,
          `Status: ${res.status}`
        );
      } else {
        const isRedirect = res.status === 307 || res.status === 302 || res.status === 308;
        const location = res.headers.get("location");
        assert(
          isRedirect && location && location.includes("/unauthorized"),
          `Role ${role} accessing disallowed page ${path} -> redirects to /unauthorized`,
          `Status: ${res.status}, Location: ${location}`
        );
      }
    }
  }
}

async function testApiAuthenticationAndRbac() {
  console.log("\n=== 4. API RBAC & Data Endpoints Testing ===");

  // A. Unauthenticated API calls (no x-portal-role header) -> expect 401
  const apiEndpoints = [
    { url: "/api/attendance", allowed: ["Faculty", "HOD", "Administration", "IT"] },
    { url: "/api/faculty", allowed: ["Faculty", "HOD", "Administration", "IT"] },
    { url: "/api/students", allowed: ["HOD", "Administration", "IT"] },
    { url: "/api/leaves", allowed: ["Student", "Faculty", "HOD", "Administration"] },
  ];

  for (const ep of apiEndpoints) {
    const unauthRes = await fetch(`${BASE_URL}${ep.url}`);
    assert(
      unauthRes.status === 401,
      `API ${ep.url} without role header returns 401 Unauthorized`,
      `Got status: ${unauthRes.status}`
    );

    // B. Invalid role header -> expect 401
    const invalidRes = await fetch(`${BASE_URL}${ep.url}`, {
      headers: { "x-portal-role": "HackerRole" },
    });
    assert(
      invalidRes.status === 401,
      `API ${ep.url} with invalid role returns 401 Unauthorized`,
      `Got status: ${invalidRes.status}`
    );

    // C. Check each role against allowed roles
    for (const role of ALL_ROLES) {
      const roleRes = await fetch(`${BASE_URL}${ep.url}`, {
        headers: { "x-portal-role": role },
      });
      const shouldAllow = ep.allowed.includes(role);
      if (shouldAllow) {
        assert(
          roleRes.status === 200,
          `API ${ep.url} with allowed role [${role}] returns 200 OK`,
          `Got status: ${roleRes.status}`
        );
        const data = await roleRes.json();
        assert(
          data.success === true && Array.isArray(data.data),
          `API ${ep.url} returns valid data payload for [${role}]`,
          `Item count: ${data.data?.length}`
        );
      } else {
        assert(
          roleRes.status === 403,
          `API ${ep.url} with forbidden role [${role}] returns 403 Forbidden`,
          `Got status: ${roleRes.status}`
        );
      }
    }
  }
}

async function testLeaveSubmissionAndApprovalFlow() {
  console.log("\n=== 5. End-to-End Business Flow: Leave Application & Approval ===");

  // Step 1: Student submits a leave application
  const studentLeavePayload = {
    applicantName: "Saif Awaisi",
    applicantId: "stu-demo-001",
    applicantType: "STUDENT",
    leaveType: "Medical Leave",
    startDate: "2026-10-05",
    endDate: "2026-10-07",
    daysCount: 3,
    reason: "E2E Automated Test Leave Application",
  };

  const submitRes = await fetch(`${BASE_URL}/api/leaves`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-portal-role": "Student",
    },
    body: JSON.stringify(studentLeavePayload),
  });

  assert(submitRes.status === 200, "Student successfully submits leave application via POST /api/leaves");
  const submitData = await submitRes.json();
  const createdLeaveId = submitData.data?.id;
  assert(
    !!createdLeaveId && submitData.data.status === "Pending",
    `Created leave has ID: ${createdLeaveId} and status 'Pending'`
  );

  // Step 2: Student tries to approve their own leave -> should be denied (403)
  const studentApproveRes = await fetch(`${BASE_URL}/api/leaves`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "x-portal-role": "Student",
    },
    body: JSON.stringify({ id: createdLeaveId, status: "Approved" }),
  });
  assert(
    studentApproveRes.status === 403,
    "Student attempting PATCH /api/leaves to approve leave is blocked (403 Forbidden)"
  );

  // Step 3: HOD approves the leave application -> should succeed (200)
  const hodApproveRes = await fetch(`${BASE_URL}/api/leaves`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "x-portal-role": "HOD",
    },
    body: JSON.stringify({ id: createdLeaveId, status: "Approved", remarks: "Approved by HOD E2E Test" }),
  });
  assert(hodApproveRes.status === 200, "HOD approves the leave application via PATCH /api/leaves");
  const approvedData = await hodApproveRes.json();
  assert(
    approvedData.data?.status === "Approved",
    "Leave status successfully updated to 'Approved' in database"
  );
}

async function testMessagingSystem() {
  console.log("\n=== 6. Messaging System E2E Testing ===");

  // 1. Get conversations for student
  const convRes = await fetch(`${BASE_URL}/api/messages/conversations`, {
    headers: {
      "x-portal-role": "Student",
      "x-user-id": "student-1NT23CS042",
      "x-user-name": "Saif Awaisi",
    },
  });
  assert(convRes.status === 200, "Fetch student conversations returns 200 OK");
  const convData = await convRes.json();
  assert(convData.success === true, "Conversations list returned with success: true");

  // 2. Unread count endpoint
  const unreadRes = await fetch(`${BASE_URL}/api/messages/unread-count`, {
    headers: {
      "x-portal-role": "Student",
      "x-user-id": "student-1NT23CS042",
      "x-user-name": "Saif Awaisi",
    },
  });
  assert(unreadRes.status === 200, "Fetch unread messages count returns 200 OK");
  const unreadData = await unreadRes.json();
  assert(typeof unreadData.data?.total === "number", `Unread total is a valid number: ${unreadData.data?.total}`);

  // 3. User search endpoint
  const searchRes = await fetch(`${BASE_URL}/api/messages/users/search?q=Priya`, {
    headers: {
      "x-portal-role": "Student",
      "x-user-id": "student-1NT23CS042",
      "x-user-name": "Saif Awaisi",
    },
  });
  assert(searchRes.status === 200, "User search in messaging returns 200 OK");
  const searchData = await searchRes.json();
  assert(
    searchData.success === true && Array.isArray(searchData.data),
    `User search returned matching candidates (count: ${searchData.data?.length})`
  );
}

async function runAllTests() {
  const startTime = Date.now();
  console.log("=================================================");
  console.log("   NIT CSE HRMS — END-TO-END AUTOMATED TEST SUITE ");
  console.log("=================================================");

  try {
    await testPublicPages();
    await testUnauthenticatedProtectedPages();
    await testPageRoleAccessControl();
    await testApiAuthenticationAndRbac();
    await testLeaveSubmissionAndApprovalFlow();
    await testMessagingSystem();
  } catch (err) {
    console.error("Test execution encountered an error:", err);
  }

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log("\n=================================================");
  console.log(`   TEST RESULTS SUMMARY (${durationSec}s)`);
  console.log("=================================================");
  console.log(`  Total Passed: \x1b[32m${passedCount}\x1b[0m`);
  console.log(`  Total Failed: \x1b[${failedCount > 0 ? "31" : "32"}m${failedCount}\x1b[0m`);

  if (failures.length > 0) {
    console.log("\n  Failures detail:");
    failures.forEach((f, idx) => {
      console.log(`    ${idx + 1}. ${f.testName}: ${f.details}`);
    });
  } else {
    console.log("\n  \x1b[32m🎉 ALL AUTOMATED END-TO-END TESTS PASSED SUCCESSFULLY!\x1b[0m");
  }
}

runAllTests();
