const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

// Load .env manually when invoked outside Next.js CLI
function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const prisma = new PrismaClient();

async function cleanDatabase() {
  console.log("[seed] Cleaning legacy / existing database records...");
  await prisma.messageRead.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversationMember.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.placementApplication.deleteMany();
  await prisma.placementCompany.deleteMany();
  await prisma.project.deleteMany();
  await prisma.event.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.studyMaterial.deleteMany();
  await prisma.assignmentSubmission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.examResult.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.timetableSlot.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.feeRecord.deleteMany();
  await prisma.salaryRecord.deleteMany();
  await prisma.admissionApplication.deleteMany();
  await prisma.mentoringRecord.deleteMany();
  await prisma.departmentDocument.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.facultySectionAssignment.deleteMany();
  await prisma.student.deleteMany();
  await prisma.faculty.deleteMany();
  await prisma.hODProfile.deleteMany();
  await prisma.section.deleteMany();
  await prisma.academicYear.deleteMany();
  await prisma.department.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.session.deleteMany();
  await prisma.loginAttempt.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.idCounter.deleteMany();
  await prisma.systemSettings.deleteMany();
  await prisma.user.deleteMany();
  console.log("[seed] All collections cleared.");
}

async function main() {
  const shouldClean = process.argv.includes("--clean");

  const adminLoginId = (process.env.ADMIN_ID || process.env.ADMIN_LOGIN_ID || "").trim();
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminName = (process.env.ADMIN_NAME || "Institution Administrator").trim();
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || "";

  if (!adminLoginId || !adminEmail || !initialPassword) {
    console.error(
      "[seed] Missing required environment variables: ADMIN_ID (or ADMIN_LOGIN_ID), ADMIN_EMAIL, and ADMIN_INITIAL_PASSWORD."
    );
    process.exit(1);
  }

  if (initialPassword.length < 10) {
    console.error("[seed] ADMIN_INITIAL_PASSWORD must be at least 10 characters long.");
    process.exit(1);
  }

  if (shouldClean) {
    await cleanDatabase();
  }

  await prisma.systemSettings.upsert({
    where: { key: "default" },
    update: {},
    create: {
      key: "default",
      institutionName: "Navodaya Institute of Technology",
      shortName: "NIT",
      portalName: "CSE Nexus",
      collegeCode: "1NT",
      studentIdFormat: "{COLLEGE}{YY}{DEPT}{SEQ:3}",
      facultyIdFormat: "NIT-{DEPT}-F-{SEQ:3}",
      hodIdFormat: "NIT-{DEPT}-H-{SEQ:3}",
      minPasswordLength: 10,
      maxLoginAttempts: 5,
      lockoutMinutes: 15,
      emailEnabled: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
    },
  });

  const existingAdmin = await prisma.user.findFirst({
    where: {
      OR: [{ loginId: adminLoginId }, { email: adminEmail }],
    },
  });

  if (existingAdmin) {
    console.log(`[seed] Bootstrap admin '${existingAdmin.loginId}' already exists (role=${existingAdmin.role}).`);
    return;
  }

  const passwordHash = await bcrypt.hash(initialPassword, 12);

  const adminUser = await prisma.user.create({
    data: {
      loginId: adminLoginId,
      email: adminEmail,
      name: adminName,
      role: "ADMIN",
      roles: ["ADMIN"],
      status: "ACTIVE",
      passwordHash,
      mustChangePassword: true,
      tokenVersion: 0,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: adminUser.id,
      actorLoginId: adminUser.loginId,
      actorName: adminUser.name,
      actorRole: "ADMIN",
      targetUserId: adminUser.id,
      targetLoginId: adminUser.loginId,
      action: "USER_CREATED",
      module: "Bootstrap",
      summary: `Bootstrap administrator account ${adminUser.loginId} initialized.`,
    },
  });

  console.log(`[seed] Created bootstrap ADMIN account (${adminUser.loginId} / ${adminUser.email}).`);
  console.log("[seed] First sign-in will require changing the initial password.");
}

main()
  .catch((err) => {
    console.error("[seed] Error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
