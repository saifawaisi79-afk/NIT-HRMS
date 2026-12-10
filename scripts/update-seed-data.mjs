import fs from "fs";
import path from "path";

const generatedPath = path.join(process.cwd(), "scripts", "generated-students.json");
const { students, fees } = JSON.parse(fs.readFileSync(generatedPath, "utf8"));

// 1. Update src/lib/data/cse-demo-data.ts
const demoDataPath = path.join(process.cwd(), "src", "lib", "data", "cse-demo-data.ts");
let demoContent = fs.readFileSync(demoDataPath, "utf8");

// Replace DEMO_STUDENTS
const studentsRegex = /export const DEMO_STUDENTS: StudentRecord\[\] = \[[\s\S]*?\n\];/;
const newStudentsString = `export const DEMO_STUDENTS: StudentRecord[] = ${JSON.stringify(students, null, 2)};`;
demoContent = demoContent.replace(studentsRegex, newStudentsString);

// Replace DEMO_FEES
const feesRegex = /export const DEMO_FEES: FeeRecord\[\] = \[[\s\S]*?\n\];/;
const newFeesString = `export const DEMO_FEES: FeeRecord[] = ${JSON.stringify(fees, null, 2)};`;
demoContent = demoContent.replace(feesRegex, newFeesString);

fs.writeFileSync(demoDataPath, demoContent, "utf8");
console.log("Successfully updated src/lib/data/cse-demo-data.ts with 120 students and 120 fee records.");

// 2. Update prisma/seed.js to insert realistic students
const seedJsPath = path.join(process.cwd(), "prisma", "seed.js");
let seedContent = fs.readFileSync(seedJsPath, "utf8");

// Prepare students for prisma insertion
const prismaStudents = students.slice(0, 60).map((s, idx) => ({
  id: s.id,
  usn: s.usn,
  name: s.name,
  email: s.email,
  phone: s.phone,
  gender: s.gender,
  year: s.year,
  semester: s.semester,
  section: s.section,
  cgpa: s.cgpa,
  backlogs: s.backlogs,
  attendanceRate: s.attendanceRate,
  status: s.status,
  avatarUrl: s.avatar,
  parentName: s.parentName,
  parentPhone: s.parentPhone,
  address: s.address,
}));

const prismaSeedSnippet = `  // Seed 60 Realistic Core Students
  console.log("Seeding core students in Prisma dev.db...");
  for (const stu of ${JSON.stringify(prismaStudents, null, 2)}) {
    await prisma.student.create({ data: stu });
  }`;

// Replace stu1 / stu2 in prisma/seed.js
const seedOldRegex = /const stu1 = await prisma\.student\.create\([\s\S]*?const stu2 = await prisma\.student\.create\([\s\S]*?\n  \}\);/;
if (seedOldRegex.test(seedContent)) {
  seedContent = seedContent.replace(seedOldRegex, prismaSeedSnippet);
  fs.writeFileSync(seedJsPath, seedContent, "utf8");
  console.log("Successfully updated prisma/seed.js with realistic students.");
} else {
  console.log("stu1/stu2 regex did not match; leaving prisma/seed.js as is.");
}
