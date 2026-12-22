import { z } from "zod";

export const indianPhoneRegex = /^(?:\+?91[\s\-]?)?[6-9]\d{9}$/;

export function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/[\s\-\(\)\+]/g, "").replace(/^91|^0/, "");
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export const loginSchema = z.object({
  identifier: z.string().trim().min(2, "Login ID or email is required."),
  password: z.string().min(1, "Password is required."),
  portal: z.enum(["Student", "Faculty", "HOD", "Administration", "IT"]).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(10, "New password must be at least 10 characters."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "New password and confirmation do not match.",
    path: ["confirmPassword"],
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "New password must be different from your current password.",
    path: ["newPassword"],
  });

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(2, "Enter your Login ID or registered email."),
});

export const resetPasswordTokenSchema = z
  .object({
    token: z.string().trim().min(16, "Reset token is missing or invalid."),
    newPassword: z.string().min(10, "Password must be at least 10 characters."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const departmentCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{2,8}$/, "Department code must be 2-8 alphanumeric characters (e.g. CSE)."),
  name: z.string().trim().min(2, "Department name is required.").max(100),
  building: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(30).optional(),
});

export const academicYearCreateSchema = z.object({
  label: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}$/, "Academic year format must be YYYY-YY (e.g. 2026-27)."),
  startDate: z.string().trim().min(4, "Start date is required."),
  endDate: z.string().trim().min(4, "End date is required."),
  activeSemesterType: z.enum(["ODD", "EVEN"]).default("ODD"),
  isCurrent: z.boolean().optional(),
});

export const sectionCreateSchema = z.object({
  name: z.string().trim().min(1, "Section name is required (e.g. V-A).").max(24),
  semester: z.coerce.number().int().min(1).max(8),
  departmentId: z.string().trim().min(1, "Department is required."),
  academicYearId: z.string().trim().min(1, "Academic year is required."),
  capacity: z.coerce.number().int().min(1).max(300).optional(),
});

export const onboardHodSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid official email address."),
  phone: z
    .string()
    .trim()
    .refine((v) => indianPhoneRegex.test(v), "Enter a valid 10-digit Indian phone number."),
  departmentId: z.string().trim().min(1, "Department is required."),
  designation: z.string().trim().min(2, "Designation is required.").default("Professor & Head"),
  employeeCode: z.string().trim().max(30).optional(),
  joiningDate: z.string().trim().min(4, "Joining date is required."),
  officeRoom: z.string().trim().max(40).optional(),
  sendEmail: z.boolean().optional(),
});

export const onboardFacultySchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid official email address."),
  phone: z
    .string()
    .trim()
    .refine((v) => indianPhoneRegex.test(v), "Enter a valid 10-digit Indian phone number."),
  departmentId: z.string().trim().optional(), // Ignored or asserted against HOD's own department server-side
  designation: z.string().trim().min(2, "Designation is required."),
  qualification: z.string().trim().min(2, "Qualification is required."),
  specialization: z.string().trim().max(120).optional(),
  officeRoom: z.string().trim().max(40).optional(),
  joiningDate: z.string().trim().min(4, "Joining date is required."),
  sectionIds: z.array(z.string().trim()).optional(),
  sendEmail: z.boolean().optional(),
});

export const onboardStudentSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .refine((v) => indianPhoneRegex.test(v), "Enter a valid 10-digit Indian phone number."),
  sectionId: z.string().trim().min(1, "Assigned section is required."),
  dateOfBirth: z.string().trim().min(4, "Date of birth is required."),
  guardianName: z.string().trim().min(2, "Guardian name is required.").max(100),
  guardianPhone: z
    .string()
    .trim()
    .refine((v) => indianPhoneRegex.test(v), "Enter a valid 10-digit guardian phone number."),
  admissionYear: z.coerce.number().int().min(2015).max(2040),
  gender: z.enum(["Male", "Female", "Other", "Unspecified"]).optional(),
  category: z.string().trim().max(30).optional(),
  avatarUrl: z.string().trim().max(300).optional(),
  sendEmail: z.boolean().optional(),
});

export const updateSettingsSchema = z.object({
  institutionName: z.string().trim().min(2).max(120).optional(),
  shortName: z.string().trim().min(1).max(20).optional(),
  portalName: z.string().trim().min(2).max(60).optional(),
  collegeCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{2,6}$/, "College code must be 2-6 uppercase alphanumeric chars.")
    .optional(),
  studentIdFormat: z.string().trim().min(5).max(60).optional(),
  facultyIdFormat: z.string().trim().min(5).max(60).optional(),
  hodIdFormat: z.string().trim().min(5).max(60).optional(),
  minPasswordLength: z.coerce.number().int().min(8).max(32).optional(),
  maxLoginAttempts: z.coerce.number().int().min(3).max(15).optional(),
  lockoutMinutes: z.coerce.number().int().min(5).max(120).optional(),
  emailEnabled: z.boolean().optional(),
  requireAuth: z.boolean().optional(),
});
