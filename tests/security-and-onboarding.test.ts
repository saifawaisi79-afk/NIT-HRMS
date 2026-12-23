import { describe, it, expect } from "vitest";
import {
  canOnboardRole,
  isHigherOrEqualRole,
  roleToPortal,
  portalToRole,
} from "../src/lib/roles";
import {
  generateTempPassword,
  validatePasswordPolicy,
  hashPassword,
  verifyPassword,
  sanitizeCsvCell,
  sanitizeAuditMetadata,
  generateOpaqueToken,
  hashOpaqueToken,
} from "../src/lib/security";
import { parseCsvText, buildSafeCsv } from "../src/lib/csv";
import { formatIdTemplate } from "../src/lib/id-generator";
import { signSessionJwt, verifySessionJwt } from "../src/lib/session";
import { normalizeMongoDatabaseUrl } from "../src/lib/prisma";

describe("Role Hierarchy & Permission Matrix", () => {
  it("enforces strict downward-only onboarding hierarchy", () => {
    expect(canOnboardRole("ADMIN", "HOD")).toBe(true);
    expect(canOnboardRole("ADMIN", "FACULTY")).toBe(false);
    expect(canOnboardRole("ADMIN", "STUDENT")).toBe(false);

    expect(canOnboardRole("HOD", "FACULTY")).toBe(true);
    expect(canOnboardRole("HOD", "HOD")).toBe(false);
    expect(canOnboardRole("HOD", "ADMIN")).toBe(false);
    expect(canOnboardRole("HOD", "STUDENT")).toBe(false);

    expect(canOnboardRole("FACULTY", "STUDENT")).toBe(true);
    expect(canOnboardRole("FACULTY", "FACULTY")).toBe(false);
    expect(canOnboardRole("FACULTY", "HOD")).toBe(false);

    expect(canOnboardRole("STUDENT", "STUDENT")).toBe(false);
    expect(canOnboardRole("IT", "HOD")).toBe(false);
    expect(canOnboardRole("IT", "FACULTY")).toBe(false);
    expect(canOnboardRole("IT", "STUDENT")).toBe(false);
  });

  it("blocks same-level or privilege escalation targets", () => {
    expect(isHigherOrEqualRole("HOD", "ADMIN")).toBe(true);
    expect(isHigherOrEqualRole("HOD", "HOD")).toBe(true);
    expect(isHigherOrEqualRole("HOD", "FACULTY")).toBe(false);
    expect(isHigherOrEqualRole("FACULTY", "HOD")).toBe(true);
    expect(isHigherOrEqualRole("STUDENT", "FACULTY")).toBe(true);
  });

  it("round-trips DB roles and Portal types cleanly", () => {
    expect(portalToRole(roleToPortal("ADMIN"))).toBe("ADMIN");
    expect(portalToRole(roleToPortal("HOD"))).toBe("HOD");
    expect(portalToRole(roleToPortal("FACULTY"))).toBe("FACULTY");
    expect(portalToRole(roleToPortal("STUDENT"))).toBe("STUDENT");
    expect(portalToRole(roleToPortal("IT"))).toBe("IT");
  });
});

describe("Credential Generation, Hashing & Policy", () => {
  it("generates readable unambiguous CSPRNG temporary passwords passing complexity", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const pw = generateTempPassword(12);
      expect(pw.length).toBeGreaterThanOrEqual(12);
      expect(pw).not.toMatch(/[0O1Il]/);
      expect(validatePasswordPolicy(pw, 10).valid).toBe(true);
      seen.add(pw);
    }
    expect(seen.size).toBe(40);
  });

  it("hashes and verifies passwords safely via bcrypt", async () => {
    const plain = "Correct#Horse99";
    const hash = await hashPassword(plain);
    expect(hash).not.toBe(plain);
    expect(await verifyPassword(plain, hash)).toBe(true);
    expect(await verifyPassword("WrongPassword1!", hash)).toBe(false);
  });

  it("scrubs sensitive fields from audit log metadata", () => {
    const scrubbed = sanitizeAuditMetadata({
      departmentCode: "CSE",
      tempPassword: "Secret123!",
      passwordHash: "$2a$12$...",
      nested: { resetToken: "abc", role: "HOD" },
    });
    expect(scrubbed).not.toContain("Secret123!");
    expect(scrubbed).not.toContain("passwordHash");
    expect(scrubbed).not.toContain("resetToken");
    expect(scrubbed).toContain("CSE");
  });

  it("hashes opaque reset tokens deterministically without storing raw tokens", () => {
    const raw = generateOpaqueToken();
    const digest = hashOpaqueToken(raw);
    expect(raw.length).toBe(64);
    expect(digest).not.toBe(raw);
    expect(hashOpaqueToken(raw)).toBe(digest);
  });
});

describe("CSV Parsing & Formula Injection Prevention", () => {
  it("neutralizes spreadsheet formula prefixes (=, +, -, @) on export", () => {
    expect(sanitizeCsvCell("=cmd|' /C calc'!A0")).toBe(`"'=cmd|' /C calc'!A0"`);
    expect(sanitizeCsvCell("+SUM(A1:A2)")).toBe(`"'+SUM(A1:A2)"`);
    expect(sanitizeCsvCell("-1+1")).toBe(`"'-1+1"`);
    expect(sanitizeCsvCell("@IMPORTXML()")).toBe(`"'@IMPORTXML()"`);
    expect(sanitizeCsvCell("Normal Name")).toBe(`"Normal Name"`);

    const csv = buildSafeCsv(["Name", "Formula"], [["Alice", "=1+1"]]);
    expect(csv).toContain(`"'=1+1"`);
  });

  it("parses quoted commas and BOM in uploaded CSV files", () => {
    const raw = '\uFEFFfullName,email,sections\n"Doe, Jane",jane@inst.edu,"V-A;V-B"';
    const parsed = parseCsvText(raw);
    expect(parsed.headers).toEqual(["fullname", "email", "sections"]);
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0].fullname).toBe("Doe, Jane");
    expect(parsed.rows[0].sections).toBe("V-A;V-B");
  });
});

describe("Login ID Format Templates", () => {
  it("formats Student USN, Faculty ID, and HOD ID cleanly", () => {
    expect(
      formatIdTemplate({
        template: "{COLLEGE}{YY}{DEPT}{SEQ:3}",
        collegeCode: "1NT",
        deptCode: "CS",
        yearFull: 2024,
        seq: 42,
      })
    ).toBe("1NT24CS042");

    expect(
      formatIdTemplate({
        template: "NIT-{DEPT}-F-{SEQ:3}",
        collegeCode: "1NT",
        deptCode: "CSE",
        seq: 7,
      })
    ).toBe("NIT-CSE-F-007");

    expect(
      formatIdTemplate({
        template: "NIT-{DEPT}-H-{SEQ:3}",
        collegeCode: "1NT",
        deptCode: "ECE",
        seq: 1,
      })
    ).toBe("NIT-ECE-H-001");
  });
});

describe("Session JWT Integrity", () => {
  it("signs and verifies valid JWTs and rejects tampered tokens", async () => {
    const token = await signSessionJwt({
      sub: "user-1",
      loginId: "NIT-ADMIN-001",
      role: "ADMIN",
      roles: ["ADMIN"],
      activeRole: "ADMIN",
      tv: 0,
      mcp: false,
      tid: "tid-1",
    });

    const verified = await verifySessionJwt(token);
    expect(verified?.sub).toBe("user-1");
    expect(verified?.activeRole).toBe("ADMIN");

    const parts = token.split(".");
    const tampered = `${parts[0]}.${parts[1]}.invalidSig`;
    expect(await verifySessionJwt(tampered)).toBeNull();
  });
});

describe("MongoDB Connection String Normalization", () => {
  it("appends /nit_hrms and fast serverSelectionTimeoutMS when Atlas URI omits pathname", () => {
    expect(
      normalizeMongoDatabaseUrl(
        "mongodb+srv://user:pass@cluster0.example.mongodb.net/?retryWrites=true&w=majority"
      )
    ).toBe(
      "mongodb+srv://user:pass@cluster0.example.mongodb.net/nit_hrms?retryWrites=true&w=majority&serverSelectionTimeoutMS=5000&connectTimeoutMS=5000"
    );

    expect(
      normalizeMongoDatabaseUrl(
        "mongodb+srv://user:pass@cluster0.example.mongodb.net?retryWrites=true"
      )
    ).toBe(
      "mongodb+srv://user:pass@cluster0.example.mongodb.net/nit_hrms?retryWrites=true&serverSelectionTimeoutMS=5000&connectTimeoutMS=5000"
    );

    expect(
      normalizeMongoDatabaseUrl(
        "mongodb+srv://user:pass@cluster0.example.mongodb.net/custom_db?retryWrites=true&serverSelectionTimeoutMS=8000"
      )
    ).toBe(
      "mongodb+srv://user:pass@cluster0.example.mongodb.net/custom_db?retryWrites=true&serverSelectionTimeoutMS=8000&connectTimeoutMS=5000"
    );
  });
});
