// End-to-End Integration, Security & Concurrency Verification Suite
// Tests: Auth, Forced Password Rotation, Masters, Admin->HOD->Faculty->Student Chain,
// Bulk CSV, Concurrency-safe Atomic IDs, Anti-IDOR, Privilege Escalation, Soft-Delete Dependent Guard, Lockout.

import fs from "fs";
import path from "path";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}
loadEnv();

class ClientSession {
  constructor(name) {
    this.name = name;
    this.cookies = new Map();
  }

  cookieHeader() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }

  async request(urlPath, opts = {}) {
    const headers = {
      ...(opts.headers || {}),
    };
    const ck = this.cookieHeader();
    if (ck) headers["cookie"] = ck;
    if (opts.body && !(opts.body instanceof FormData) && !headers["content-type"]) {
      headers["content-type"] = "application/json";
    }

    const res = await fetch(`${BASE_URL}${urlPath}`, {
      method: opts.method || "GET",
      headers,
      redirect: "manual",
      body:
        opts.body && !(opts.body instanceof FormData) && typeof opts.body !== "string"
          ? JSON.stringify(opts.body)
          : opts.body,
    });

    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const sc of setCookies) {
      const first = sc.split(";")[0];
      const eq = first.indexOf("=");
      if (eq > 0) {
        const k = first.slice(0, eq).trim();
        const v = first.slice(eq + 1).trim();
        if (!v || sc.toLowerCase().includes("max-age=0")) {
          this.cookies.delete(k);
        } else {
          this.cookies.set(k, v);
        }
      }
    }

    let json = null;
    try {
      json = await res.json();
    } catch {}
    return { status: res.status, json, headers: res.headers };
  }
}

let passed = 0;
let failed = 0;

function check(label, cond, details = "") {
  if (cond) {
    console.log(`  [PASS] ${label}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${label}${details ? " — " + details : ""}`);
    failed++;
  }
}

async function run() {
  console.log(`\n=== CSE Nexus Onboarding & Security E2E Verification (${BASE_URL}) ===\n`);

  const adminId = process.env.ADMIN_ID || process.env.ADMIN_LOGIN_ID;
  const adminInitPw = process.env.ADMIN_INITIAL_PASSWORD;
  if (!adminId || !adminInitPw) {
    throw new Error("ADMIN_ID and ADMIN_INITIAL_PASSWORD must be present in .env");
  }

  // 0. Open Setup Mode (Direct Entry) & Auth Mode Check
  console.log("0. Setup Mode Direct Entry & Auth Mode Endpoint");
  const anon = new ClientSession("anon");
  const modeRes = await anon.request("/api/system/auth-mode");
  check("Public /api/system/auth-mode reports setupMode=true before lock", modeRes.status === 200 && modeRes.json?.data?.setupMode === true);

  const setupClient = new ClientSession("setup");
  const directRes = await setupClient.request("/api/auth/direct-entry", {
    method: "POST",
    body: { portal: "Administration" },
  });
  check("Direct Entry enters Administration in Setup Mode", directRes.status === 200 && directRes.json?.data?.setupMode === true);
  await setupClient.request("/api/auth/logout", { method: "POST" });

  // 1. Unauthenticated access & spoofed-header bypass checks
  console.log("\n1. Unauthenticated & Header-Spoof Rejection");
  for (const ep of ["/api/workspace", "/api/onboarding/hods", "/api/masters/departments", "/api/students", "/api/faculty", "/api/audit-logs", "/api/messages/conversations"]) {
    const r = await anon.request(ep, {
      headers: {
        "x-portal-role": "Administration",
        "x-user-id": "administration-ADMIN-001",
      },
    });
    check(`Reject unauthenticated ${ep} even with spoofed headers`, r.status === 401, `got ${r.status}`);
  }
  const pageRedirect = await anon.request("/onboarding/hods");
  check("Middleware redirects unauthenticated /onboarding/hods to /login", pageRedirect.status === 307 && (pageRedirect.headers.get("location") || "").includes("/login"), `got ${pageRedirect.status}`);

  // 2. Bootstrap Admin Login + Forced Password Change + Lock Auth Mode
  console.log("\n2. Bootstrap Admin Auth, Portal Matching, Rotation & Locking Auth");
  const admin = new ClientSession("admin");
  const wrongPortal = await admin.request("/api/auth/login", {
    method: "POST",
    body: { identifier: adminId, password: adminInitPw, portal: "Student" },
  });
  check("Reject Admin sign-in on mismatched Student Portal card (403)", wrongPortal.status === 403);

  const badLogin = await admin.request("/api/auth/login", {
    method: "POST",
    body: { identifier: adminId, password: "WrongPassword#99" },
  });
  check("Reject invalid admin password with generic 401", badLogin.status === 401 && !badLogin.json?.error?.toLowerCase().includes("not found"));

  const okLogin = await admin.request("/api/auth/login", {
    method: "POST",
    body: { identifier: adminId, password: adminInitPw, portal: "Administration" },
  });
  check("Bootstrap admin signs in via Administration Portal cleanly", okLogin.status === 200 && okLogin.json?.data?.mustChangePassword === true);

  const staleJwtCookie = admin.cookieHeader();

  // Blocked from APIs until password changed
  const blockedBeforePw = await admin.request("/api/masters/departments");
  check("Enforce mustChangePassword on API before rotation (403)", blockedBeforePw.status === 403 && blockedBeforePw.json?.code === "PASSWORD_CHANGE_REQUIRED");

  // Reject reusing same password
  const reusePw = await admin.request("/api/auth/change-password", {
    method: "POST",
    body: { currentPassword: adminInitPw, newPassword: adminInitPw, confirmPassword: adminInitPw },
  });
  check("Reject reusing current/temp password (400)", reusePw.status === 400);

  const adminNewPw = "AdminSecure#2026!";
  const rotated = await admin.request("/api/auth/change-password", {
    method: "POST",
    body: { currentPassword: adminInitPw, newPassword: adminNewPw, confirmPassword: adminNewPw },
  });
  check("Admin updates initial password cleanly", rotated.status === 200);

  // Old session cookie MUST be rejected globally
  const staleRes = await fetch(`${BASE_URL}/api/auth/me`, { headers: { cookie: staleJwtCookie } });
  check("Prior session invalidated after password change (401)", staleRes.status === 401, `got ${staleRes.status}`);

  // Enforce regular login authentication & verify Direct Entry is blocked + forged setup cookie rejected
  const lockAuthRes = await admin.request("/api/settings", {
    method: "PATCH",
    body: { requireAuth: true },
  });
  check("Admin enforces regular authentication (requireAuth=true)", lockAuthRes.status === 200 && lockAuthRes.json?.data?.requireAuth === true);

  const blockedDirect = await anon.request("/api/auth/direct-entry", {
    method: "POST",
    body: { portal: "Administration" },
  });
  check("Direct Entry blocked once requireAuth=true (403)", blockedDirect.status === 403);

  const forgedSetupRes = await fetch(`${BASE_URL}/api/workspace`, {
    headers: { cookie: "csex_setup_portal=Administration" },
  });
  check("Forged csex_setup_portal cookie ignored when requireAuth=true (401)", forgedSetupRes.status === 401);

  // 3. Masters Setup (Admin)
  console.log("\n3. Administration Masters (Departments, Academic Year, Sections)");
  const cseDeptRes = await admin.request("/api/masters/departments", {
    method: "POST",
    body: { code: "CSE", name: "Computer Science & Engineering", building: "Main Block" },
  });
  const eceDeptRes = await admin.request("/api/masters/departments", {
    method: "POST",
    body: { code: "ECE", name: "Electronics & Communication", building: "East Block" },
  });
  check("Admin creates CSE & ECE departments", cseDeptRes.status === 201 && eceDeptRes.status === 201);
  const cseDeptId = cseDeptRes.json.data.id;
  const eceDeptId = eceDeptRes.json.data.id;

  const yearRes = await admin.request("/api/masters/academic-years", {
    method: "POST",
    body: { label: "2026-27", startDate: "2026-08-01", endDate: "2027-06-30", activeSemesterType: "ODD", isCurrent: true },
  });
  check("Admin creates active Academic Year 2026-27", yearRes.status === 201);
  const yearId = yearRes.json.data.id;

  const secVaRes = await admin.request("/api/masters/sections", {
    method: "POST",
    body: { name: "V-A", semester: 5, departmentId: cseDeptId, academicYearId: yearId, capacity: 60 },
  });
  const secVbRes = await admin.request("/api/masters/sections", {
    method: "POST",
    body: { name: "V-B", semester: 5, departmentId: cseDeptId, academicYearId: yearId, capacity: 60 },
  });
  check("Admin creates Sections V-A & V-B", secVaRes.status === 201 && secVbRes.status === 201);
  const secVaId = secVaRes.json.data.id;
  const secVbId = secVbRes.json.data.id;

  // 4. Admin -> HOD Onboarding & Hierarchy Negative Tests
  console.log("\n4. Admin -> HOD Onboarding & Hierarchy Enforcement");
  const hodRes = await admin.request("/api/onboarding/hods", {
    method: "POST",
    body: {
      name: "Dr. Kavita Rao",
      email: "kavita.hod@institution.edu",
      phone: "9845011101",
      departmentId: cseDeptId,
      designation: "Professor & Head",
      joiningDate: "2026-08-01",
    },
  });
  check("Admin onboards CSE HOD with atomic ID NIT-CSE-H-001", hodRes.status === 201 && hodRes.json?.data?.loginId === "NIT-CSE-H-001" && hodRes.json?.data?.tempPassword?.length >= 12);
  const hodCred = hodRes.json.data;

  // Duplicate department HOD blocked
  const dupHod = await admin.request("/api/onboarding/hods", {
    method: "POST",
    body: {
      name: "Another HOD",
      email: "another.hod@institution.edu",
      phone: "9845011102",
      departmentId: cseDeptId,
      designation: "Professor",
      joiningDate: "2026-08-01",
    },
  });
  check("Block appointing second active HOD to same department (409)", dupHod.status === 409);

  // Strict hierarchy: Admin cannot directly create Faculty or Student via onboarding endpoints
  const adminCreateFac = await admin.request("/api/onboarding/faculty", {
    method: "POST",
    body: { name: "Skip", email: "skip@inst.edu", phone: "9845011103", designation: "Prof", qualification: "Ph.D", joiningDate: "2026-08-01" },
  });
  check("Admin blocked from bypassing HOD to create Faculty directly (403)", adminCreateFac.status === 403);

  // 5. HOD Login -> Faculty Onboarding + Cross-Dept Block + Parallel ID Concurrency
  console.log("\n5. HOD Login, Cross-Dept Anti-IDOR & Concurrency-Safe Faculty IDs");
  const hod = new ClientSession("hod");
  const hodLogin = await hod.request("/api/auth/login", {
    method: "POST",
    body: { identifier: hodCred.loginId, password: hodCred.tempPassword },
  });
  check("HOD logs in with generated credentials (mustChangePassword=true)", hodLogin.status === 200 && hodLogin.json?.data?.mustChangePassword === true);

  const hodNewPw = "HodSecure#2026!";
  const hodChange = await hod.request("/api/auth/change-password", {
    method: "POST",
    body: { currentPassword: hodCred.tempPassword, newPassword: hodNewPw, confirmPassword: hodNewPw },
  });
  check("HOD completes mandatory password rotation", hodChange.status === 200);

  // Tampered cross-department payload MUST fail
  const crossDeptFac = await hod.request("/api/onboarding/faculty", {
    method: "POST",
    body: {
      name: "Cross Dept User",
      email: "cross@institution.edu",
      phone: "9845022200",
      departmentId: eceDeptId,
      designation: "Assistant Professor",
      qualification: "M.Tech",
      joiningDate: "2026-08-01",
    },
  });
  check("HOD tampered cross-department Faculty creation blocked (403)", crossDeptFac.status === 403);

  // HOD privilege escalation to create another HOD MUST fail
  const hodCreateHod = await hod.request("/api/onboarding/hods", {
    method: "POST",
    body: {
      name: "Escalation",
      email: "esc@institution.edu",
      phone: "9845022299",
      departmentId: eceDeptId,
      designation: "Head",
      joiningDate: "2026-08-01",
    },
  });
  check("HOD blocked from creating another HOD (403)", hodCreateHod.status === 403);

  // HOD creates primary Faculty assigned to V-A
  const facRes = await hod.request("/api/onboarding/faculty", {
    method: "POST",
    body: {
      name: "Prof. Vikram Kulkarni",
      email: "vikram.fac@institution.edu",
      phone: "9845022201",
      designation: "Associate Professor",
      qualification: "Ph.D",
      joiningDate: "2026-08-01",
      sectionIds: [secVaId],
    },
  });
  check("HOD onboards Faculty NIT-CSE-F-001 assigned to Section V-A", facRes.status === 201 && facRes.json?.data?.loginId === "NIT-CSE-F-001");
  const facCred = facRes.json.data;

  // Duplicate email check
  const dupEmailFac = await hod.request("/api/onboarding/faculty", {
    method: "POST",
    body: {
      name: "Dup Email",
      email: "vikram.fac@institution.edu",
      phone: "9845022298",
      designation: "Assistant Professor",
      qualification: "M.Tech",
      joiningDate: "2026-08-01",
    },
  });
  check("Duplicate Faculty email rejected (409)", dupEmailFac.status === 409);

  // Concurrent atomic ID generation test (4 simultaneous Faculty creations)
  const concurrentResults = await Promise.all(
    [2, 3, 4, 5].map((i) =>
      hod.request("/api/onboarding/faculty", {
        method: "POST",
        body: {
          name: `Prof. Parallel ${i}`,
          email: `parallel.fac${i}@institution.edu`,
          phone: `984502221${i}`,
          designation: "Assistant Professor",
          qualification: "M.Tech",
          joiningDate: "2026-08-01",
        },
      })
    )
  );
  const concurrentIds = concurrentResults.map((r) => r.json?.data?.loginId).filter(Boolean);
  const allSucceeded = concurrentResults.every((r) => r.status === 201);
  check(
    "4 parallel Faculty onboardings generate 4 collision-free sequential IDs",
    allSucceeded && new Set(concurrentIds).size === 4,
    `ids=${concurrentIds.join(",")}`
  );

  // Soft-delete dependent guard check on Faculty 1 (has section assignment V-A)
  const deactivateBusyFac = await hod.request(`/api/onboarding/users/${facCred.userId}/status`, {
    method: "POST",
    body: { status: "INACTIVE" },
  });
  check("Block deactivating Faculty while assigned to section(s) (409)", deactivateBusyFac.status === 409);

  // 6. Faculty Login -> Student Single & Bulk CSV + Unassigned Section Block
  console.log("\n6. Faculty Login, Section Scope & Bulk CSV Student Import");
  const fac = new ClientSession("faculty");
  const facLogin = await fac.request("/api/auth/login", {
    method: "POST",
    body: { identifier: facCred.loginId, password: facCred.tempPassword },
  });
  check("Faculty logs in and must rotate password", facLogin.status === 200 && facLogin.json?.data?.mustChangePassword === true);

  const facNewPw = "FacultySecure#2026!";
  await fac.request("/api/auth/change-password", {
    method: "POST",
    body: { currentPassword: facCred.tempPassword, newPassword: facNewPw, confirmPassword: facNewPw },
  });

  // Unassigned Section V-B must be blocked
  const badSecStu = await fac.request("/api/onboarding/students", {
    method: "POST",
    body: {
      name: "Unassigned Sec Student",
      email: "unassigned.stu@institution.edu",
      phone: "9845033300",
      sectionId: secVbId,
      dateOfBirth: "2005-04-12",
      guardianName: "Parent Name",
      guardianPhone: "9845033399",
      admissionYear: 2024,
    },
  });
  check("Faculty blocked from onboarding student into unassigned section V-B (403)", badSecStu.status === 403);

  // Onboard Student 1 in assigned Section V-A
  const stuRes = await fac.request("/api/onboarding/students", {
    method: "POST",
    body: {
      name: "Neha Deshpande",
      email: "neha.stu@institution.edu",
      phone: "9845033301",
      sectionId: secVaId,
      dateOfBirth: "2005-04-12",
      guardianName: "Suresh Deshpande",
      guardianPhone: "9845033391",
      admissionYear: 2024,
      gender: "Female",
    },
  });
  check("Faculty creates Student 1NT24CSE001 in Section V-A", stuRes.status === 201 && stuRes.json?.data?.loginId === "1NT24CSE001", `got ${stuRes.status} ${stuRes.json?.data?.loginId}`);
  const stuCred = stuRes.json.data;

  // Bulk CSV Dry-Run Preview & Commit
  const csvText = [
    "fullName,email,phone,section,semester,dob,guardianName,guardianPhone,admissionYear,gender,category",
    "Arjun Kulkarni,arjun.bulk@institution.edu,9845033302,V-A,5,2005-06-15,Mohan Kulkarni,9845033392,2024,Male,GM",
    "Dup Email Student,neha.stu@institution.edu,9845033303,V-A,5,2005-06-16,Parent,9845033393,2024,Female,GM",
    "Wrong Sec Student,wrongsec@institution.edu,9845033304,V-B,5,2005-06-17,Parent,9845033394,2024,Male,GM",
  ].join("\n");

  const previewRes = await fac.request("/api/onboarding/bulk?mode=preview", {
    method: "POST",
    body: { targetRole: "STUDENT", csvText },
  });
  check("Bulk CSV preview accepts 1 valid row and rejects 2 invalid rows", previewRes.status === 200 && previewRes.json?.data?.acceptedCount === 1 && previewRes.json?.data?.rejectedCount === 2);

  const commitRes = await fac.request("/api/onboarding/bulk?mode=commit", {
    method: "POST",
    body: { targetRole: "STUDENT", csvText },
  });
  check("Bulk CSV commit provisions 1 student with one-time credential", commitRes.status === 200 && commitRes.json?.data?.createdCount === 1 && commitRes.json?.data?.credentials?.[0]?.loginId === "1NT24CSE002");

  // 7. Student Login + Negative Access Matrix
  console.log("\n7. Student Sign-in & Strict Least-Privilege Checks");
  const stu = new ClientSession("student");
  const stuLogin = await stu.request("/api/auth/login", {
    method: "POST",
    body: { identifier: stuCred.loginId, password: stuCred.tempPassword },
  });
  check("Student signs in and hits mandatory password rotation", stuLogin.status === 200 && stuLogin.json?.data?.mustChangePassword === true);

  const stuNewPw = "StudentSecure#2026!";
  await stu.request("/api/auth/change-password", {
    method: "POST",
    body: { currentPassword: stuCred.tempPassword, newPassword: stuNewPw, confirmPassword: stuNewPw },
  });

  for (const forbidden of [
    ["POST", "/api/onboarding/hods"],
    ["POST", "/api/onboarding/faculty"],
    ["POST", "/api/onboarding/students"],
    ["GET", "/api/audit-logs"],
    ["GET", "/api/students"],
    ["GET", "/api/faculty"],
    ["POST", "/api/masters/departments"],
  ]) {
    const r = await stu.request(forbidden[1], { method: forbidden[0], body: forbidden[0] === "POST" ? {} : undefined });
    check(`Student blocked on ${forbidden[0]} ${forbidden[1]} (403)`, r.status === 403, `got ${r.status}`);
  }

  const stuWorkspace = await stu.request("/api/workspace");
  check("Student workspace scoped only to own student profile (1 row)", stuWorkspace.status === 200 && stuWorkspace.json?.data?.studentList?.length === 1 && stuWorkspace.json?.data?.studentList?.[0]?.usn === stuCred.loginId);

  // 8. Credential Regeneration, Reset Password & Brute-Force Account Lockout
  console.log("\n8. Credential Reset, Regeneration & Brute-Force Lockout");
  const resetHod = await admin.request(`/api/onboarding/users/${hodCred.userId}/reset-password`, {
    method: "POST",
    body: {},
  });
  check("Admin resets HOD password returning one-time temp password", resetHod.status === 200 && Boolean(resetHod.json?.data?.tempPassword));
  const hodAfterResetCheck = await hod.request("/api/auth/me");
  check("HOD previous active session immediately revoked upon Admin reset (401)", hodAfterResetCheck.status === 401);

  const regenStu = await fac.request(`/api/onboarding/users/${stuCred.userId}/regenerate-credentials`, {
    method: "POST",
    body: {},
  });
  check("Faculty regenerates Student credentials with new USN", regenStu.status === 200 && regenStu.json?.data?.loginId === "1NT24CSE003");
  const stuAfterRegen = await stu.request("/api/auth/me");
  check("Student previous session immediately revoked upon regeneration (401)", stuAfterRegen.status === 401);

  const newStuId = regenStu.json.data.loginId;
  const newStuPw = regenStu.json.data.tempPassword;
  const brute = new ClientSession("brute");
  for (let i = 0; i < 5; i++) {
    await brute.request("/api/auth/login", {
      method: "POST",
      body: { identifier: newStuId, password: "WrongPassword#1" },
    });
  }
  const lockedAttempt = await brute.request("/api/auth/login", {
    method: "POST",
    body: { identifier: newStuId, password: newStuPw },
  });
  check("Account locked after 5 failed attempts even with valid password (401 generic)", lockedAttempt.status === 401);

  // Verify AuditLog recorded everything without leaking plaintext passwords
  const auditRes = await admin.request("/api/audit-logs?limit=50");
  const auditText = JSON.stringify(auditRes.json?.data || []);
  check(
    "Audit log records actions without leaking any plaintext password",
    auditRes.status === 200 &&
      (auditRes.json?.data?.length || 0) >= 8 &&
      !auditText.includes(hodCred.tempPassword) &&
      !auditText.includes(facCred.tempPassword) &&
      !auditText.includes(newStuPw)
  );

  console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error("E2E test runner crashed:", err);
  process.exit(1);
});
