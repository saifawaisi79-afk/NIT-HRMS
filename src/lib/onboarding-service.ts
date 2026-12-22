import { prisma } from "@/lib/prisma";
import type { AuthContext } from "@/lib/auth-server";
import { writeAuditLog } from "@/lib/auth-server";
import { generateUniqueLoginId, OnboardTargetRole } from "@/lib/id-generator";
import { isEmailDeliveryConfigured, sendTransactionalEmail } from "@/lib/mailer";
import { canOnboardRole, DbRole, isHigherOrEqualRole } from "@/lib/roles";
import { generateTempPassword, hashPassword } from "@/lib/security";
import {
  normalizeIndianPhone,
  onboardFacultySchema,
  onboardHodSchema,
  onboardStudentSchema,
} from "@/lib/schemas";

export interface OneTimeCredentialPayload {
  userId: string;
  loginId: string;
  name: string;
  email: string;
  role: OnboardTargetRole;
  tempPassword: string;
  departmentName: string;
  sectionLabel?: string;
  emailDispatched: boolean;
  emailNote: string;
}

export class OnboardingError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

async function checkEmailAndPhoneUnique(email: string, phone: string, excludeUserId?: string) {
  const cleanEmail = email.trim().toLowerCase();
  const normalizedPhone = normalizeIndianPhone(phone);

  const existingEmail = await prisma.user.findUnique({
    where: { email: cleanEmail },
    select: { id: true },
  });
  if (existingEmail && existingEmail.id !== excludeUserId) {
    throw new OnboardingError(`A user with email '${cleanEmail}' already exists.`, 409);
  }

  const digits = phone.replace(/\D/g, "").slice(-10);
  const existingPhones = await prisma.user.findMany({
    where: { phone: { not: null } },
    select: { id: true, phone: true },
  });
  const phoneClash = existingPhones.find(
    (u) => u.id !== excludeUserId && u.phone && u.phone.replace(/\D/g, "").slice(-10) === digits
  );
  if (phoneClash) {
    throw new OnboardingError(`Phone number ${normalizedPhone} is already registered.`, 409);
  }

  return { cleanEmail, normalizedPhone };
}

export async function createHodAccount(
  actor: AuthContext,
  rawInput: unknown,
  originUrl: string
): Promise<OneTimeCredentialPayload> {
  if (!canOnboardRole(actor.user.activeRole, "HOD")) {
    await writeAuditLog({
      actorUserId: actor.user.id,
      actorLoginId: actor.user.loginId,
      actorName: actor.user.name,
      actorRole: actor.user.activeRole,
      action: "PERMISSION_DENIED",
      module: "Onboarding/HOD",
      summary: `Blocked unauthorized HOD creation attempt by ${actor.user.activeRole}`,
      ipAddress: actor.ipAddress,
    });
    throw new OnboardingError("Only Administration can onboard a Head of Department.", 403);
  }

  const parsed = onboardHodSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new OnboardingError(parsed.error.issues[0]?.message || "Invalid HOD details.", 400);
  }

  const data = parsed.data;
  const dept = await prisma.department.findUnique({
    where: { id: data.departmentId },
  });
  if (!dept || !dept.isActive) {
    throw new OnboardingError("Selected department does not exist or is inactive.", 404);
  }

  const activeHodForDept = await prisma.hODProfile.findFirst({
    where: {
      departmentId: dept.id,
      user: { status: "ACTIVE" },
    },
    include: { user: { select: { name: true, loginId: true } } },
  });

  if (activeHodForDept) {
    throw new OnboardingError(
      `Department ${dept.code} already has an active HOD (${activeHodForDept.user.name} · ${activeHodForDept.user.loginId}). Deactivate the existing HOD before appointing a replacement.`,
      409
    );
  }

  const { cleanEmail, normalizedPhone } = await checkEmailAndPhoneUnique(data.email, data.phone);
  const { loginId } = await generateUniqueLoginId({ role: "HOD", deptCode: dept.code });
  const tempPassword = generateTempPassword(12);
  const passwordHash = await hashPassword(tempPassword);

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        loginId,
        email: cleanEmail,
        phone: normalizedPhone,
        name: data.name,
        role: "HOD",
        roles: ["HOD"],
        status: "ACTIVE",
        passwordHash,
        mustChangePassword: true,
        departmentId: dept.id,
        officeRoom: data.officeRoom || null,
        createdById: actor.user.id,
      },
    });

    await tx.hODProfile.create({
      data: {
        userId: user.id,
        departmentId: dept.id,
        employeeCode: data.employeeCode || null,
        designation: data.designation,
        joiningDate: data.joiningDate,
        officeRoom: data.officeRoom || null,
      },
    });

    return user;
  });

  let emailDispatched = false;
  let emailNote = "Email delivery not configured; share the one-time credential slip securely.";
  if (data.sendEmail) {
    const settings = await prisma.systemSettings.findUnique({ where: { key: "default" } });
    if (settings?.emailEnabled && isEmailDeliveryConfigured()) {
      const mailRes = await sendTransactionalEmail({
        to: cleanEmail,
        subject: `${settings.portalName} — Your HOD Account Credentials`,
        text: `Hello ${data.name},\n\nYour Head of Department account has been created.\nPortal: ${originUrl}/login\nLogin ID: ${loginId}\nTemporary Password: ${tempPassword}\n\nYou will be asked to change this password on your first sign-in.`,
      });
      emailDispatched = mailRes.sent;
      emailNote = mailRes.sent ? `Credentials emailed to ${cleanEmail}.` : mailRes.reason || emailNote;
    }
  }

  await writeAuditLog({
    actorUserId: actor.user.id,
    actorLoginId: actor.user.loginId,
    actorName: actor.user.name,
    actorRole: actor.user.activeRole,
    targetUserId: created.id,
    targetLoginId: created.loginId,
    action: "USER_CREATED",
    module: "Onboarding/HOD",
    summary: `Onboarded HOD ${created.name} (${created.loginId}) for ${dept.code}`,
    metadata: { departmentCode: dept.code, designation: data.designation },
    ipAddress: actor.ipAddress,
  });

  return {
    userId: created.id,
    loginId,
    name: created.name,
    email: created.email,
    role: "HOD",
    tempPassword,
    departmentName: `${dept.name} (${dept.code})`,
    emailDispatched,
    emailNote,
  };
}

export async function createFacultyAccount(
  actor: AuthContext,
  rawInput: unknown,
  originUrl: string
): Promise<OneTimeCredentialPayload> {
  if (!canOnboardRole(actor.user.activeRole, "FACULTY")) {
    await writeAuditLog({
      actorUserId: actor.user.id,
      actorLoginId: actor.user.loginId,
      actorName: actor.user.name,
      actorRole: actor.user.activeRole,
      action: "PERMISSION_DENIED",
      module: "Onboarding/Faculty",
      summary: `Blocked unauthorized Faculty creation attempt by ${actor.user.activeRole}`,
      ipAddress: actor.ipAddress,
    });
    throw new OnboardingError("Only a Department HOD can onboard Faculty members.", 403);
  }

  if (!actor.scope.departmentId) {
    throw new OnboardingError("HOD account is not bound to any department.", 400);
  }

  const parsed = onboardFacultySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new OnboardingError(parsed.error.issues[0]?.message || "Invalid Faculty details.", 400);
  }

  const data = parsed.data;
  if (data.departmentId && data.departmentId !== actor.scope.departmentId) {
    await writeAuditLog({
      actorUserId: actor.user.id,
      actorLoginId: actor.user.loginId,
      actorName: actor.user.name,
      actorRole: actor.user.activeRole,
      action: "PERMISSION_DENIED",
      module: "Onboarding/Faculty",
      summary: `Blocked cross-department Faculty creation attempt (target dept ${data.departmentId})`,
      ipAddress: actor.ipAddress,
    });
    throw new OnboardingError("You can only onboard Faculty within your own department.", 403);
  }

  const dept = await prisma.department.findUnique({ where: { id: actor.scope.departmentId } });
  if (!dept) {
    throw new OnboardingError("Department not found.", 404);
  }

  const requestedSectionIds = Array.from(new Set(data.sectionIds || []));
  if (requestedSectionIds.length > 0) {
    const validSections = await prisma.section.findMany({
      where: {
        id: { in: requestedSectionIds },
        departmentId: dept.id,
      },
      select: { id: true },
    });
    if (validSections.length !== requestedSectionIds.length) {
      throw new OnboardingError(
        "One or more selected sections do not belong to your department.",
        403
      );
    }
  }

  const { cleanEmail, normalizedPhone } = await checkEmailAndPhoneUnique(data.email, data.phone);
  const { loginId } = await generateUniqueLoginId({ role: "FACULTY", deptCode: dept.code });
  const tempPassword = generateTempPassword(12);
  const passwordHash = await hashPassword(tempPassword);

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        loginId,
        email: cleanEmail,
        phone: normalizedPhone,
        name: data.name,
        role: "FACULTY",
        roles: ["FACULTY"],
        status: "ACTIVE",
        passwordHash,
        mustChangePassword: true,
        departmentId: dept.id,
        officeRoom: data.officeRoom || null,
        createdById: actor.user.id,
      },
    });

    const faculty = await tx.faculty.create({
      data: {
        userId: user.id,
        employeeId: loginId,
        name: data.name,
        email: cleanEmail,
        phone: normalizedPhone,
        designation: data.designation,
        departmentId: dept.id,
        department: dept.name,
        qualification: data.qualification,
        specialization: data.specialization || dept.name,
        officeRoom: data.officeRoom || null,
        joiningDate: data.joiningDate,
        status: "Active",
      },
    });

    if (requestedSectionIds.length > 0) {
      await tx.facultySectionAssignment.createMany({
        data: requestedSectionIds.map((sectionId) => ({
          facultyId: faculty.id,
          sectionId,
          assignedById: actor.user.id,
        })),
      });
    }

    return user;
  });

  let emailDispatched = false;
  let emailNote = "Email delivery not configured; share the one-time credential slip securely.";
  if (data.sendEmail) {
    const settings = await prisma.systemSettings.findUnique({ where: { key: "default" } });
    if (settings?.emailEnabled && isEmailDeliveryConfigured()) {
      const mailRes = await sendTransactionalEmail({
        to: cleanEmail,
        subject: `${settings.portalName} — Faculty Account Credentials`,
        text: `Hello ${data.name},\n\nYour Faculty account has been created.\nPortal: ${originUrl}/login\nLogin ID: ${loginId}\nTemporary Password: ${tempPassword}\n\nYou will be asked to change this password on first sign-in.`,
      });
      emailDispatched = mailRes.sent;
      emailNote = mailRes.sent ? `Credentials emailed to ${cleanEmail}.` : mailRes.reason || emailNote;
    }
  }

  await writeAuditLog({
    actorUserId: actor.user.id,
    actorLoginId: actor.user.loginId,
    actorName: actor.user.name,
    actorRole: actor.user.activeRole,
    targetUserId: created.id,
    targetLoginId: created.loginId,
    action: "USER_CREATED",
    module: "Onboarding/Faculty",
    summary: `Onboarded Faculty ${created.name} (${created.loginId}) in ${dept.code}`,
    metadata: { departmentCode: dept.code, sectionCount: requestedSectionIds.length },
    ipAddress: actor.ipAddress,
  });

  return {
    userId: created.id,
    loginId,
    name: created.name,
    email: created.email,
    role: "FACULTY",
    tempPassword,
    departmentName: `${dept.name} (${dept.code})`,
    emailDispatched,
    emailNote,
  };
}

export async function createStudentAccount(
  actor: AuthContext,
  rawInput: unknown,
  originUrl: string
): Promise<OneTimeCredentialPayload> {
  if (!canOnboardRole(actor.user.activeRole, "STUDENT")) {
    await writeAuditLog({
      actorUserId: actor.user.id,
      actorLoginId: actor.user.loginId,
      actorName: actor.user.name,
      actorRole: actor.user.activeRole,
      action: "PERMISSION_DENIED",
      module: "Onboarding/Student",
      summary: `Blocked unauthorized Student creation attempt by ${actor.user.activeRole}`,
      ipAddress: actor.ipAddress,
    });
    throw new OnboardingError("Only assigned Faculty members can onboard Students.", 403);
  }

  const parsed = onboardStudentSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new OnboardingError(parsed.error.issues[0]?.message || "Invalid Student details.", 400);
  }

  const data = parsed.data;
  if (!actor.scope.assignedSectionIds.includes(data.sectionId)) {
    await writeAuditLog({
      actorUserId: actor.user.id,
      actorLoginId: actor.user.loginId,
      actorName: actor.user.name,
      actorRole: actor.user.activeRole,
      action: "PERMISSION_DENIED",
      module: "Onboarding/Student",
      summary: `Blocked Student creation for unassigned section ${data.sectionId}`,
      ipAddress: actor.ipAddress,
    });
    throw new OnboardingError(
      "You can only onboard students into sections assigned to you.",
      403
    );
  }

  const section = await prisma.section.findUnique({
    where: { id: data.sectionId },
    include: { department: true, academicYear: true },
  });

  if (!section || !section.isActive) {
    throw new OnboardingError("Selected section is unavailable.", 404);
  }

  const { cleanEmail, normalizedPhone } = await checkEmailAndPhoneUnique(data.email, data.phone);
  const guardianNormalized = normalizeIndianPhone(data.guardianPhone);

  const { loginId } = await generateUniqueLoginId({
    role: "STUDENT",
    deptCode: section.department.code,
    admissionYear: data.admissionYear,
  });

  const tempPassword = generateTempPassword(12);
  const passwordHash = await hashPassword(tempPassword);
  const academicYearInt = Math.min(4, Math.max(1, Math.ceil(section.semester / 2)));

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        loginId,
        email: cleanEmail,
        phone: normalizedPhone,
        name: data.name,
        role: "STUDENT",
        roles: ["STUDENT"],
        status: "ACTIVE",
        passwordHash,
        mustChangePassword: true,
        departmentId: section.departmentId,
        avatarUrl: data.avatarUrl || null,
        createdById: actor.user.id,
      },
    });

    await tx.student.create({
      data: {
        userId: user.id,
        usn: loginId,
        name: data.name,
        email: cleanEmail,
        phone: normalizedPhone,
        gender: data.gender || "Unspecified",
        departmentId: section.departmentId,
        academicYearId: section.academicYearId,
        sectionId: section.id,
        admissionYear: data.admissionYear,
        year: academicYearInt,
        semester: section.semester,
        section: section.name,
        category: data.category || null,
        dateOfBirth: data.dateOfBirth,
        parentName: data.guardianName,
        parentPhone: guardianNormalized,
        avatarUrl: data.avatarUrl || null,
        status: "Active",
      },
    });

    return user;
  });

  let emailDispatched = false;
  let emailNote = "Email delivery not configured; share the one-time credential slip securely.";
  if (data.sendEmail) {
    const settings = await prisma.systemSettings.findUnique({ where: { key: "default" } });
    if (settings?.emailEnabled && isEmailDeliveryConfigured()) {
      const mailRes = await sendTransactionalEmail({
        to: cleanEmail,
        subject: `${settings.portalName} — Student Account Credentials`,
        text: `Hello ${data.name},\n\nYour Student account has been created.\nPortal: ${originUrl}/login\nUSN / Login ID: ${loginId}\nTemporary Password: ${tempPassword}\n\nYou will be asked to change this password on first sign-in.`,
      });
      emailDispatched = mailRes.sent;
      emailNote = mailRes.sent ? `Credentials emailed to ${cleanEmail}.` : mailRes.reason || emailNote;
    }
  }

  await writeAuditLog({
    actorUserId: actor.user.id,
    actorLoginId: actor.user.loginId,
    actorName: actor.user.name,
    actorRole: actor.user.activeRole,
    targetUserId: created.id,
    targetLoginId: created.loginId,
    action: "USER_CREATED",
    module: "Onboarding/Student",
    summary: `Onboarded Student ${created.name} (${created.loginId}) into ${section.department.code} Sem ${section.semester} ${section.name}`,
    metadata: { sectionId: section.id, admissionYear: data.admissionYear },
    ipAddress: actor.ipAddress,
  });

  return {
    userId: created.id,
    loginId,
    name: created.name,
    email: created.email,
    role: "STUDENT",
    tempPassword,
    departmentName: `${section.department.name} (${section.department.code})`,
    sectionLabel: `Sem ${section.semester} · ${section.name}`,
    emailDispatched,
    emailNote,
  };
}

/**
 * Authorize management actions (`edit`, `reset-password`, `regenerate-credentials`, `status`)
 * strictly along the onboarding hierarchy and department/section scope.
 */
export async function authorizeTargetManagement(actor: AuthContext, targetUserId: string) {
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    include: {
      hodProfile: { include: { department: true } },
      facultyProfile: {
        include: {
          departmentRel: true,
          sectionAssignments: { select: { sectionId: true, section: { select: { name: true } } } },
          subjectsTaught: { select: { id: true, code: true } },
        },
      },
      studentProfile: {
        include: { departmentRel: true, sectionRel: true },
      },
    },
  });

  if (!target) {
    throw new OnboardingError("Target user not found.", 404);
  }

  const targetRole = target.role as DbRole;
  const actorRole = actor.user.activeRole;

  if (actor.user.id === target.id || isHigherOrEqualRole(actorRole, targetRole)) {
    await writeAuditLog({
      actorUserId: actor.user.id,
      actorLoginId: actor.user.loginId,
      actorName: actor.user.name,
      actorRole,
      targetUserId: target.id,
      targetLoginId: target.loginId,
      action: "PERMISSION_DENIED",
      module: "Onboarding/Management",
      summary: `Blocked ${actorRole} attempt to manage ${targetRole} (${target.loginId})`,
      ipAddress: actor.ipAddress,
    });
    throw new OnboardingError("You cannot modify accounts at or above your hierarchy level.", 403);
  }

  if (actorRole === "ADMIN") {
    if (targetRole !== "HOD") {
      throw new OnboardingError("Administration directly manages HOD accounts.", 403);
    }
  } else if (actorRole === "HOD") {
    if (targetRole !== "FACULTY" || target.facultyProfile?.departmentId !== actor.scope.departmentId) {
      throw new OnboardingError("HOD can only manage Faculty belonging to their own department.", 403);
    }
  } else if (actorRole === "FACULTY") {
    const stuSecId = target.studentProfile?.sectionId;
    if (targetRole !== "STUDENT" || !stuSecId || !actor.scope.assignedSectionIds.includes(stuSecId)) {
      throw new OnboardingError("Faculty can only manage Students inside their assigned sections.", 403);
    }
  } else {
    throw new OnboardingError("You do not have onboarding management permissions.", 403);
  }

  return target;
}
