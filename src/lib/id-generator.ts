import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export interface IdFormatInput {
  template: string;
  collegeCode: string;
  deptCode: string;
  yearFull?: number;
  seq: number;
}

/**
 * Format a template like `{COLLEGE}{YY}{DEPT}{SEQ:3}` or `NIT-{DEPT}-F-{SEQ:3}`.
 */
export function formatIdTemplate({
  template,
  collegeCode,
  deptCode,
  yearFull = new Date().getFullYear(),
  seq,
}: IdFormatInput): string {
  const yy = String(yearFull).slice(-2);
  const yyyy = String(yearFull);
  const cleanCollege = collegeCode.trim().toUpperCase();
  const cleanDept = deptCode.trim().toUpperCase();

  let formatted = template
    .replace(/\{COLLEGE\}/g, cleanCollege)
    .replace(/\{YY\}/g, yy)
    .replace(/\{YYYY\}/g, yyyy)
    .replace(/\{DEPT\}/g, cleanDept);

  formatted = formatted.replace(/\{SEQ(?::(\d+))?\}/g, (_match, widthStr) => {
    const width = widthStr ? parseInt(widthStr, 10) : 3;
    return String(seq).padStart(Number.isFinite(width) && width > 0 ? width : 3, "0");
  });

  return formatted.toUpperCase();
}

/**
 * Atomically increment and return the next sequence number for a given scopeKey
 * using MongoDB `findAndModify` ($inc + upsert) so concurrent onboardings never collide.
 */
export async function nextAtomicSequence(scopeKey: string): Promise<number> {
  const res = (await prisma.$runCommandRaw({
    findAndModify: "IdCounter",
    query: { scopeKey },
    update: {
      $inc: { seq: 1 },
      $set: { updatedAt: { $date: new Date().toISOString() } },
      $setOnInsert: { _id: crypto.randomUUID(), scopeKey },
    },
    upsert: true,
    new: true,
  })) as { value?: { seq?: number } | null; ok?: number };

  const seq = res?.value?.seq;
  if (typeof seq !== "number" || !Number.isFinite(seq)) {
    throw new Error(`Atomic IdCounter failure for scope '${scopeKey}'`);
  }
  return seq;
}

export type OnboardTargetRole = "HOD" | "FACULTY" | "STUDENT";

/**
 * Generate a unique, collision-checked loginId according to institutional SystemSettings.
 */
export async function generateUniqueLoginId(params: {
  role: OnboardTargetRole;
  deptCode: string;
  admissionYear?: number;
}): Promise<{ loginId: string; sequence: number; scopeKey: string }> {
  const settings =
    (await prisma.systemSettings.findUnique({ where: { key: "default" } })) || {
      collegeCode: "1NT",
      studentIdFormat: "{COLLEGE}{YY}{DEPT}{SEQ:3}",
      facultyIdFormat: "NIT-{DEPT}-F-{SEQ:3}",
      hodIdFormat: "NIT-{DEPT}-H-{SEQ:3}",
    };

  const dept = params.deptCode.trim().toUpperCase();
  const year = params.admissionYear || new Date().getFullYear();
  const yy = String(year).slice(-2);

  let template = settings.studentIdFormat;
  let scopeKey = `STD:${yy}:${dept}`;

  if (params.role === "HOD") {
    template = settings.hodIdFormat;
    scopeKey = `HOD:${dept}`;
  } else if (params.role === "FACULTY") {
    template = settings.facultyIdFormat;
    scopeKey = `FAC:${dept}`;
  }

  for (let attempt = 0; attempt < 25; attempt++) {
    const sequence = await nextAtomicSequence(scopeKey);
    const candidate = formatIdTemplate({
      template,
      collegeCode: settings.collegeCode,
      deptCode: dept,
      yearFull: year,
      seq: sequence,
    });

    const clash = await prisma.user.findUnique({
      where: { loginId: candidate },
      select: { id: true },
    });

    if (!clash) {
      return { loginId: candidate, sequence, scopeKey };
    }
  }

  throw new Error("Exhausted attempts generating unique login ID.");
}
