import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { MAX_CSV_BYTES, MAX_CSV_ROWS, parseCsvText } from "@/lib/csv";
import {
  createFacultyAccount,
  createHodAccount,
  createStudentAccount,
  OneTimeCredentialPayload,
  OnboardingError,
} from "@/lib/onboarding-service";
import { canOnboardRole } from "@/lib/roles";
import {
  onboardFacultySchema,
  onboardHodSchema,
  onboardStudentSchema,
} from "@/lib/schemas";

type TargetRole = "HOD" | "FACULTY" | "STUDENT";

interface BulkPreviewRow {
  rowNumber: number;
  status: "ACCEPTED" | "REJECTED";
  errors: string[];
  raw: Record<string, string>;
  normalized?: Record<string, unknown>;
}

export const POST = withAuth(async (req: NextRequest, auth) => {
  try {
    const url = req.nextUrl;
    const mode = url.searchParams.get("mode") === "commit" ? "commit" : "preview";

    const contentType = req.headers.get("content-type") || "";
    let targetRoleRaw = "";
    let csvText = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      targetRoleRaw = String(formData.get("targetRole") || "").toUpperCase();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { success: false, error: "CSV file is required." },
          { status: 400 }
        );
      }
      if (file.size > MAX_CSV_BYTES) {
        return NextResponse.json(
          { success: false, error: `CSV file exceeds maximum allowed size (${MAX_CSV_BYTES / 1024} KB).` },
          { status: 400 }
        );
      }
      const lowerName = file.name.toLowerCase();
      if (!lowerName.endsWith(".csv") && file.type !== "text/csv" && file.type !== "application/vnd.ms-excel") {
        return NextResponse.json(
          { success: false, error: "Only .csv files are accepted." },
          { status: 400 }
        );
      }
      csvText = await file.text();
    } else {
      const body = await req.json().catch(() => null);
      targetRoleRaw = String(body?.targetRole || "").toUpperCase();
      csvText = String(body?.csvText || "");
      if (Buffer.byteLength(csvText, "utf8") > MAX_CSV_BYTES) {
        return NextResponse.json(
          { success: false, error: `CSV payload exceeds ${MAX_CSV_BYTES / 1024} KB limit.` },
          { status: 400 }
        );
      }
    }

    if (!["HOD", "FACULTY", "STUDENT"].includes(targetRoleRaw)) {
      return NextResponse.json(
        { success: false, error: "Invalid onboarding targetRole." },
        { status: 400 }
      );
    }

    const targetRole = targetRoleRaw as TargetRole;
    if (!canOnboardRole(auth.user.activeRole, targetRole)) {
      await writeAuditLog({
        actorUserId: auth.user.id,
        actorLoginId: auth.user.loginId,
        actorName: auth.user.name,
        actorRole: auth.user.activeRole,
        action: "PERMISSION_DENIED",
        module: "Onboarding/BulkCSV",
        summary: `Blocked ${auth.user.activeRole} bulk CSV attempt for ${targetRole}`,
        ipAddress: auth.ipAddress,
      });
      return NextResponse.json(
        { success: false, error: `Role '${auth.user.activeRole}' cannot bulk import '${targetRole}'.` },
        { status: 403 }
      );
    }

    const parsedCsv = parseCsvText(csvText);
    if (parsedCsv.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "CSV contains no data rows." },
        { status: 400 }
      );
    }
    if (parsedCsv.rows.length > MAX_CSV_ROWS) {
      return NextResponse.json(
        { success: false, error: `Maximum ${MAX_CSV_ROWS} rows per CSV import batch.` },
        { status: 400 }
      );
    }

    const [departments, sections, existingUsers] = await Promise.all([
      prisma.department.findMany({
        include: {
          hodProfiles: {
            where: { user: { status: "ACTIVE" } },
            select: { id: true },
          },
        },
      }),
      prisma.section.findMany({
        include: { department: true, academicYear: true },
      }),
      prisma.user.findMany({
        select: { email: true, phone: true },
      }),
    ]);

    const existingEmails = new Set(existingUsers.map((u) => u.email.toLowerCase()));
    const existingPhones = new Set(
      existingUsers
        .map((u) => (u.phone ? u.phone.replace(/\D/g, "").slice(-10) : ""))
        .filter(Boolean)
    );

    const seenCsvEmails = new Set<string>();
    const seenCsvPhones = new Set<string>();
    const seenDeptHodInCsv = new Set<string>();

    const previewRows: BulkPreviewRow[] = [];

    for (let idx = 0; idx < parsedCsv.rows.length; idx++) {
      const row = parsedCsv.rows[idx];
      const rowNumber = idx + 2; // 1-indexed including header row
      const errors: string[] = [];

      const email = (row.email || "").trim().toLowerCase();
      const phone = (row.phone || "").trim();
      const phoneDigits = phone.replace(/\D/g, "").slice(-10);

      if (email) {
        if (existingEmails.has(email)) errors.push(`Email '${email}' already exists in system.`);
        if (seenCsvEmails.has(email)) errors.push(`Duplicate email '${email}' inside CSV.`);
        seenCsvEmails.add(email);
      }
      if (phoneDigits.length === 10) {
        if (existingPhones.has(phoneDigits)) errors.push(`Phone '${phone}' already registered.`);
        if (seenCsvPhones.has(phoneDigits)) errors.push(`Duplicate phone '${phone}' inside CSV.`);
        seenCsvPhones.add(phoneDigits);
      }

      let normalized: Record<string, unknown> | undefined;

      if (targetRole === "HOD") {
        const deptCode = (row.departmentcode || row.department || "").trim().toUpperCase();
        const dept = departments.find((d) => d.code === deptCode && d.isActive);
        if (!dept) {
          errors.push(`Department code '${deptCode}' not found or inactive.`);
        } else {
          if (dept.hodProfiles.length > 0) {
            errors.push(`Department ${dept.code} already has an active HOD.`);
          }
          if (seenDeptHodInCsv.has(dept.code)) {
            errors.push(`Duplicate HOD row for department ${dept.code} in CSV.`);
          }
          seenDeptHodInCsv.add(dept.code);
        }

        const candidate = {
          name: row.fullname || row.name || "",
          email,
          phone,
          departmentId: dept?.id || "",
          designation: row.designation || "Professor & Head",
          employeeCode: row.employeecode || undefined,
          joiningDate: row.joiningdate || new Date().toISOString().slice(0, 10),
          officeRoom: row.officeroom || undefined,
        };
        const zRes = onboardHodSchema.safeParse(candidate);
        if (!zRes.success) {
          errors.push(...zRes.error.issues.map((i) => i.message));
        } else if (errors.length === 0) {
          normalized = candidate;
        }
      } else if (targetRole === "FACULTY") {
        const rawDept = (row.departmentcode || row.department || "").trim().toUpperCase();
        const hodDept = departments.find((d) => d.id === auth.scope.departmentId);
        if (!hodDept) {
          errors.push("Your HOD account is not linked to an active department.");
        } else if (rawDept && rawDept !== hodDept.code) {
          errors.push(`Cross-department import blocked: HOD scope locked to '${hodDept.code}'.`);
        }

        const sectionNames = (row.sections || "")
          .split(";")
          .map((s) => s.trim())
          .filter(Boolean);
        const resolvedSectionIds: string[] = [];
        for (const sName of sectionNames) {
          const match = sections.find(
            (s) =>
              s.departmentId === hodDept?.id &&
              s.name.toLowerCase() === sName.toLowerCase()
          );
          if (!match) {
            errors.push(`Section '${sName}' does not exist in ${hodDept?.code || "your dept"}.`);
          } else {
            resolvedSectionIds.push(match.id);
          }
        }

        const candidate = {
          name: row.fullname || row.name || "",
          email,
          phone,
          departmentId: hodDept?.id,
          designation: row.designation || "Assistant Professor",
          qualification: row.qualification || "M.Tech",
          specialization: row.specialization || undefined,
          officeRoom: row.officeroom || undefined,
          joiningDate: row.joiningdate || new Date().toISOString().slice(0, 10),
          sectionIds: resolvedSectionIds,
        };
        const zRes = onboardFacultySchema.safeParse(candidate);
        if (!zRes.success) {
          errors.push(...zRes.error.issues.map((i) => i.message));
        } else if (errors.length === 0) {
          normalized = candidate;
        }
      } else if (targetRole === "STUDENT") {
        const secQuery = (row.section || "").trim();
        const semNum = row.semester ? parseInt(row.semester, 10) : undefined;
        const assignedSections = sections.filter((s) =>
          auth.scope.assignedSectionIds.includes(s.id)
        );
        const matchedSection = assignedSections.find(
          (s) =>
            s.name.toLowerCase() === secQuery.toLowerCase() &&
            (semNum ? s.semester === semNum : true)
        );
        if (!matchedSection) {
          errors.push(
            `Section '${secQuery || "(blank)"}'${semNum ? ` Sem ${semNum}` : ""} is not among your assigned sections.`
          );
        }

        const candidate = {
          name: row.fullname || row.name || "",
          email,
          phone,
          sectionId: matchedSection?.id || "",
          dateOfBirth: row.dob || row.dateofbirth || "",
          guardianName: row.guardianname || "",
          guardianPhone: row.guardianphone || "",
          admissionYear: parseInt(row.admissionyear || String(new Date().getFullYear()), 10),
          gender: (row.gender as "Male" | "Female" | "Other" | "Unspecified") || "Unspecified",
          category: row.category || undefined,
        };
        const zRes = onboardStudentSchema.safeParse(candidate);
        if (!zRes.success) {
          errors.push(...zRes.error.issues.map((i) => i.message));
        } else if (errors.length === 0) {
          normalized = candidate;
        }
      }

      previewRows.push({
        rowNumber,
        status: errors.length === 0 ? "ACCEPTED" : "REJECTED",
        errors: Array.from(new Set(errors)),
        raw: row,
        normalized,
      });
    }

    const acceptedCount = previewRows.filter((r) => r.status === "ACCEPTED").length;
    const rejectedCount = previewRows.length - acceptedCount;

    if (mode === "preview") {
      return NextResponse.json({
        success: true,
        data: {
          mode: "preview",
          targetRole,
          totalRows: previewRows.length,
          acceptedCount,
          rejectedCount,
          rows: previewRows,
        },
      });
    }

    // Commit valid rows sequentially with atomic ID counters & report per-row outcome
    const createdCredentials: OneTimeCredentialPayload[] = [];
    const commitResults: { rowNumber: number; status: "CREATED" | "FAILED"; error?: string; loginId?: string }[] = [];

    for (const row of previewRows) {
      if (row.status === "REJECTED" || !row.normalized) {
        commitResults.push({
          rowNumber: row.rowNumber,
          status: "FAILED",
          error: row.errors.join("; "),
        });
        continue;
      }

      try {
        let cred: OneTimeCredentialPayload;
        if (targetRole === "HOD") {
          cred = await createHodAccount(auth, row.normalized, req.nextUrl.origin);
        } else if (targetRole === "FACULTY") {
          cred = await createFacultyAccount(auth, row.normalized, req.nextUrl.origin);
        } else {
          cred = await createStudentAccount(auth, row.normalized, req.nextUrl.origin);
        }
        createdCredentials.push(cred);
        commitResults.push({
          rowNumber: row.rowNumber,
          status: "CREATED",
          loginId: cred.loginId,
        });
      } catch (err) {
        const msg = err instanceof OnboardingError ? err.message : "Unexpected row failure";
        commitResults.push({
          rowNumber: row.rowNumber,
          status: "FAILED",
          error: msg,
        });
      }
    }

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "BULK_IMPORT",
      module: `Onboarding/${targetRole}`,
      summary: `Bulk CSV import for ${targetRole}: ${createdCredentials.length} created, ${commitResults.length - createdCredentials.length} failed.`,
      metadata: {
        targetRole,
        totalRows: previewRows.length,
        createdCount: createdCredentials.length,
      },
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({
      success: true,
      data: {
        mode: "commit",
        targetRole,
        totalRows: previewRows.length,
        createdCount: createdCredentials.length,
        failedCount: commitResults.length - createdCredentials.length,
        results: commitResults,
        // One-time credential response (not stored server-side)
        credentials: createdCredentials,
      },
    });
  } catch (err) {
    console.error("[onboarding/bulk POST]", err);
    return NextResponse.json(
      { success: false, error: "Bulk CSV onboarding failed." },
      { status: 500 }
    );
  }
});
