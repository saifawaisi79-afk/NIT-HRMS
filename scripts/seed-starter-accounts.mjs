// Provision 1 starter test account for HOD, Faculty, Student, and IT portals
// Uses CSPRNG temporary passwords (zero hardcoded secrets) and atomic IdCounter sequences.

import fs from "fs";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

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
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

loadEnv();

const rawDbUrl = (process.env.DATABASE_URL || process.env.MONGODB_URI || "").trim();
let datasourceUrl = rawDbUrl || undefined;
if (rawDbUrl) {
  try {
    const parsed = new URL(rawDbUrl);
    if (
      (parsed.protocol === "mongodb+srv:" || parsed.protocol === "mongodb:") &&
      (!parsed.pathname || parsed.pathname === "/")
    ) {
      parsed.pathname = "/nit_hrms";
      datasourceUrl = parsed.toString();
    }
  } catch {}
}

const prisma = new PrismaClient({
  ...(datasourceUrl ? { datasourceUrl } : {}),
});

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "@#%*-!";
const ALL_CHARS = UPPER + LOWER + DIGITS + SYMBOLS;

function generateTempPassword(length = 12) {
  const pick = (cs) => cs[crypto.randomInt(cs.length)];
  const chars = [
    pick(UPPER),
    pick(UPPER),
    pick(LOWER),
    pick(LOWER),
    pick(DIGITS),
    pick(DIGITS),
    pick(SYMBOLS),
    pick(SYMBOLS),
  ];
  while (chars.length < length) chars.push(pick(ALL_CHARS));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function formatIdTemplate({ template, collegeCode, deptCode, yearFull = 2024, seq }) {
  const yy = String(yearFull).slice(-2);
  const yyyy = String(yearFull);
  return template
    .replace(/\{COLLEGE\}/g, collegeCode.trim().toUpperCase())
    .replace(/\{YY\}/g, yy)
    .replace(/\{YYYY\}/g, yyyy)
    .replace(/\{DEPT\}/g, deptCode.trim().toUpperCase())
    .replace(/\{SEQ(?::(\d+))?\}/g, (_m, w) =>
      String(seq).padStart(w ? parseInt(w, 10) : 3, "0")
    )
    .toUpperCase();
}

async function nextSeq(scopeKey) {
  const res = await prisma.$runCommandRaw({
    findAndModify: "IdCounter",
    query: { scopeKey },
    update: {
      $inc: { seq: 1 },
      $set: { updatedAt: { $date: new Date().toISOString() } },
      $setOnInsert: { _id: crypto.randomUUID(), scopeKey },
    },
    upsert: true,
    new: true,
  });
  return res?.value?.seq;
}

async function nextUniqueId(settings, role, deptCode, yearFull = 2024) {
  const dept = deptCode.toUpperCase();
  const yy = String(yearFull).slice(-2);
  const scopeKey =
    role === "HOD" ? `HOD:${dept}` : role === "FACULTY" ? `FAC:${dept}` : `STD:${yy}:${dept}`;
  const template =
    role === "HOD"
      ? settings.hodIdFormat
      : role === "FACULTY"
        ? settings.facultyIdFormat
        : settings.studentIdFormat;

  for (let i = 0; i < 20; i++) {
    const seq = await nextSeq(scopeKey);
    const candidate = formatIdTemplate({ template, collegeCode: settings.collegeCode, deptCode: dept, yearFull, seq });
    const clash = await prisma.user.findUnique({ where: { loginId: candidate }, select: { id: true } });
    if (!clash) return candidate;
  }
  throw new Error(`Could not allocate sequential ID for ${scopeKey}`);
}

async function main() {
  const settings = await prisma.systemSettings.upsert({
    where: { key: "default" },
    update: {},
    create: { key: "default", requireAuth: false },
  });

  const adminUser = await prisma.user.findFirst({
    where: { role: "ADMIN", status: "ACTIVE" },
    orderBy: { createdAt: "asc" },
  });

  const dept = await prisma.department.upsert({
    where: { code: "CSE" },
    update: { isActive: true },
    create: {
      code: "CSE",
      name: "Computer Science & Engineering",
      building: "Main Academic Block",
      academicYear: "2026-27",
      createdById: adminUser?.id || null,
    },
  });

  const year = await prisma.academicYear.upsert({
    where: { label: "2026-27" },
    update: { isCurrent: true },
    create: {
      label: "2026-27",
      startDate: "2026-08-01",
      endDate: "2027-06-30",
      activeSemesterType: "ODD",
      isCurrent: true,
      createdById: adminUser?.id || null,
    },
  });

  const section = await prisma.section.upsert({
    where: {
      departmentId_academicYearId_semester_name: {
        departmentId: dept.id,
        academicYearId: year.id,
        semester: 5,
        name: "V-A",
      },
    },
    update: { isActive: true },
    create: {
      name: "V-A",
      semester: 5,
      departmentId: dept.id,
      academicYearId: year.id,
      capacity: 60,
    },
  });

  const issued = [];

  // 1. Starter HOD
  const existingHod = await prisma.user.findUnique({ where: { email: "kavita.hod@institution.edu" } });
  let hodUserId = existingHod?.id;
  if (!existingHod) {
    const loginId = await nextUniqueId(settings, "HOD", "CSE");
    const tempPassword = generateTempPassword(12);
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const createdHod = await prisma.user.create({
      data: {
        loginId,
        email: "kavita.hod@institution.edu",
        phone: "+91 98450 11101",
        name: "Dr. Kavita Rao",
        role: "HOD",
        roles: ["HOD"],
        status: "ACTIVE",
        passwordHash,
        mustChangePassword: true,
        departmentId: dept.id,
        createdById: adminUser?.id || null,
      },
    });
    await prisma.hODProfile.create({
      data: {
        userId: createdHod.id,
        departmentId: dept.id,
        designation: "Professor & Head",
        joiningDate: "2026-08-01",
      },
    });
    await prisma.auditLog.create({
      data: {
        actorUserId: adminUser?.id || null,
        actorLoginId: adminUser?.loginId || "SYSTEM",
        actorName: adminUser?.name || "Starter Seeder",
        actorRole: "ADMIN",
        targetUserId: createdHod.id,
        targetLoginId: loginId,
        action: "USER_CREATED",
        module: "Onboarding",
        summary: `Provisioned starter HOD ${loginId} for CSE`,
      },
    });
    hodUserId = createdHod.id;
    issued.push({ portal: "HOD", name: "Dr. Kavita Rao", loginId, email: "kavita.hod@institution.edu", tempPassword });
  } else {
    issued.push({ portal: "HOD", name: existingHod.name, loginId: existingHod.loginId, email: existingHod.email, tempPassword: "(already exists)" });
  }

  // 2. Starter Faculty
  const existingFac = await prisma.user.findUnique({ where: { email: "vikram.fac@institution.edu" } });
  let facUserId = existingFac?.id;
  if (!existingFac) {
    const loginId = await nextUniqueId(settings, "FACULTY", "CSE");
    const tempPassword = generateTempPassword(12);
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const createdFac = await prisma.user.create({
      data: {
        loginId,
        email: "vikram.fac@institution.edu",
        phone: "+91 98450 22201",
        name: "Prof. Vikram Kulkarni",
        role: "FACULTY",
        roles: ["FACULTY"],
        status: "ACTIVE",
        passwordHash,
        mustChangePassword: true,
        departmentId: dept.id,
        createdById: hodUserId || null,
      },
    });
    const facProfile = await prisma.faculty.create({
      data: {
        userId: createdFac.id,
        employeeId: loginId,
        name: "Prof. Vikram Kulkarni",
        email: "vikram.fac@institution.edu",
        phone: "+91 98450 22201",
        designation: "Associate Professor",
        departmentId: dept.id,
        department: dept.name,
        qualification: "Ph.D",
        joiningDate: "2026-08-01",
      },
    });
    await prisma.facultySectionAssignment.create({
      data: {
        facultyId: facProfile.id,
        sectionId: section.id,
        isClassAdvisor: true,
        assignedById: hodUserId || null,
      },
    });
    await prisma.auditLog.create({
      data: {
        actorUserId: hodUserId || null,
        actorLoginId: "NIT-CSE-H-001",
        actorName: "Dr. Kavita Rao",
        actorRole: "HOD",
        targetUserId: createdFac.id,
        targetLoginId: loginId,
        action: "USER_CREATED",
        module: "Onboarding",
        summary: `Provisioned starter Faculty ${loginId} assigned to Section V-A`,
      },
    });
    facUserId = createdFac.id;
    issued.push({ portal: "Faculty", name: "Prof. Vikram Kulkarni", loginId, email: "vikram.fac@institution.edu", tempPassword });
  } else {
    issued.push({ portal: "Faculty", name: existingFac.name, loginId: existingFac.loginId, email: existingFac.email, tempPassword: "(already exists)" });
  }

  // 3. Starter Student
  const existingStu = await prisma.user.findUnique({ where: { email: "neha.stu@institution.edu" } });
  if (!existingStu) {
    const loginId = await nextUniqueId(settings, "STUDENT", "CSE", 2024);
    const tempPassword = generateTempPassword(12);
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const createdStu = await prisma.user.create({
      data: {
        loginId,
        email: "neha.stu@institution.edu",
        phone: "+91 98450 33301",
        name: "Neha Deshpande",
        role: "STUDENT",
        roles: ["STUDENT"],
        status: "ACTIVE",
        passwordHash,
        mustChangePassword: true,
        departmentId: dept.id,
        createdById: facUserId || null,
      },
    });
    await prisma.student.create({
      data: {
        userId: createdStu.id,
        usn: loginId,
        name: "Neha Deshpande",
        email: "neha.stu@institution.edu",
        phone: "+91 98450 33301",
        gender: "Female",
        departmentId: dept.id,
        academicYearId: year.id,
        sectionId: section.id,
        admissionYear: 2024,
        year: 3,
        semester: 5,
        section: section.name,
        dateOfBirth: "2005-04-12",
        parentName: "Suresh Deshpande",
        parentPhone: "+91 98450 33391",
        category: "GM",
      },
    });
    await prisma.auditLog.create({
      data: {
        actorUserId: facUserId || null,
        actorLoginId: "NIT-CSE-F-001",
        actorName: "Prof. Vikram Kulkarni",
        actorRole: "FACULTY",
        targetUserId: createdStu.id,
        targetLoginId: loginId,
        action: "USER_CREATED",
        module: "Onboarding",
        summary: `Provisioned starter Student ${loginId} in Section V-A`,
      },
    });
    issued.push({ portal: "Student", name: "Neha Deshpande", loginId, email: "neha.stu@institution.edu", tempPassword });
  } else {
    issued.push({ portal: "Student", name: existingStu.name, loginId: existingStu.loginId, email: existingStu.email, tempPassword: "(already exists)" });
  }

  // 4. Starter IT Infrastructure Operator
  const existingIt = await prisma.user.findUnique({ where: { email: "it.console@institution.edu" } });
  if (!existingIt) {
    const loginId = "NIT-IT-001";
    const tempPassword = generateTempPassword(12);
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const createdIt = await prisma.user.create({
      data: {
        loginId,
        email: "it.console@institution.edu",
        phone: "+91 98450 44401",
        name: "IT Infrastructure Operator",
        role: "IT",
        roles: ["IT"],
        status: "ACTIVE",
        passwordHash,
        mustChangePassword: true,
        createdById: adminUser?.id || null,
      },
    });
    await prisma.auditLog.create({
      data: {
        actorUserId: adminUser?.id || null,
        actorLoginId: adminUser?.loginId || "SYSTEM",
        actorName: adminUser?.name || "Starter Seeder",
        actorRole: "ADMIN",
        targetUserId: createdIt.id,
        targetLoginId: loginId,
        action: "USER_CREATED",
        module: "Onboarding",
        summary: `Provisioned starter IT Console operator ${loginId}`,
      },
    });
    issued.push({ portal: "IT", name: "IT Infrastructure Operator", loginId, email: "it.console@institution.edu", tempPassword });
  } else {
    issued.push({ portal: "IT", name: existingIt.name, loginId: existingIt.loginId, email: existingIt.email, tempPassword: "(already exists)" });
  }

  console.log(JSON.stringify({ department: dept.code, academicYear: year.label, section: section.name, issued }, null, 2));
}

main()
  .catch((err) => {
    console.error("[seed-starter] Failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
