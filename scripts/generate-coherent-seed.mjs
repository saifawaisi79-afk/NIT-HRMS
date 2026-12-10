import fs from "fs";
import path from "path";

// Indian first and last names for generating 120 realistic students
const firstNamesMale = [
  "Saif", "Aditya", "Rohan", "Karthik", "Varun", "Rahul", "Pranav", "Nikhil", "Gaurav", "Siddharth",
  "Arjun", "Manish", "Abhishek", "Deepak", "Akash", "Vishal", "Suresh", "Ramesh", "Harish", "Chetan",
  "Kunal", "Tanmay", "Mayank", "Shashank", "Ankit", "Sumit", "Vikram", "Tarun", "Sanjay", "Vinay",
  "Praveen", "Mahesh", "Rajesh", "Santosh", "Dinesh", "Sandeep", "Ajay", "Amit", "Ashwin", "Devendra",
  "Naveen", "Raghav", "Suraj", "Yash", "Mohit", "Pankaj", "Vikas", "Sachin", "Alok", "Girish",
  "Jayant", "Manoj", "Pradeep", "Ravindra", "Satish", "Shailesh", "Sunil", "Vijay", "Yogesh", "Zeeshan"
];

const firstNamesFemale = [
  "Priya", "Ananya", "Sneha", "Pooja", "Divya", "Neha", "Kavya", "Deepika", "Shreya", "Ritu",
  "Aishwarya", "Bhavana", "Megha", "Swati", "Rashmi", "Pallavi", "Preeti", "Sowmya", "Archana", "Geetha",
  "Shilpa", "Sunita", "Anita", "Vandana", "Shweta", "Ankita", "Komal", "Namrata", "Payal", "Rupali",
  "Aditi", "Ishita", "Tanvi", "Simran", "Monika", "Jyoti", "Rekha", "Usha", "Roopa", "Manjula",
  "Kalyani", "Harshita", "Vidya", "Shruti", "Sushma", "Bindu", "Sandhya", "Radhika", "Lavanya", "Sangeeta",
  "Tejaswini", "Chaithra", "Apoorva", "Sahana", "Spandana", "Keerthi", "Nandini", "Madhuri", "Deepa", "Padma"
];

const lastNames = [
  "Awaisi", "Sharma", "Kulkarni", "Deshmukh", "Joshi", "Iyer", "Nair", "Hegde", "Shenoy", "Verma",
  "Patil", "Bhat", "Rao", "Reddy", "Gowda", "Naik", "Shetty", "Kamath", "Pai", "Prabhu",
  "Chavan", "Jadhav", "Shinde", "Pawar", "More", "Gaikwad", "Kadam", "Sawant", "Bhosle", "Mane",
  "Roy", "Sen", "Banerjee", "Chatterjee", "Mukherjee", "Das", "Ghosh", "Bose", "Dutta", "Mitra",
  "Gupta", "Agarwal", "Mishra", "Pandey", "Tiwari", "Dubey", "Shukla", "Tripathi", "Singh", "Yadav",
  "Kumar", "Chauhan", "Thakur", "Rathore", "Solanki", "Parmar", "Mehta", "Shah", "Parekh", "Desai"
];

// Seed realistic attendance rates with realistic uneven distribution:
// 70% in Healthy (>=85%), 20% in Watch (75-84.9%), 10% in Shortage (<75%)
const attendanceDistribution = [
  94.2, 91.8, 88.5, 96.0, 89.2, 92.5, 87.4, 90.1, 95.3, 86.8, // 1-10
  84.4, 78.1, 82.6, 76.9, 81.3, 79.5, 83.2, 77.4, 80.8, 75.8, // 11-20 (Watch)
  93.8, 89.4, 91.2, 97.1, 88.0, 92.1, 86.4, 94.7, 90.6, 87.9, // 21-30
  71.4, 68.2, 62.5, 74.0, 69.8, 73.1, // Shortage students (<75%)
  92.4, 88.6, 95.1, 86.4 // To fill 40
];

const realisticStudents = [];
const realisticFees = [];

for (let i = 1; i <= 120; i++) {
  const isSecA = i <= 60;
  const section = isSecA ? "A" : "B";
  const rollInSec = isSecA ? i : i - 60;
  const usnNumber = String(i).padStart(3, "0");
  const usn = i === 42 ? "1NT23CS042" : `1NT23CS${usnNumber}`;

  const isMale = i % 2 !== 0 || i === 42;
  const firstName = i === 42 ? "Saif" : (isMale ? firstNamesMale[(i * 7) % firstNamesMale.length] : firstNamesFemale[(i * 11) % firstNamesFemale.length]);
  const lastName = i === 42 ? "Awaisi" : lastNames[(i * 13) % lastNames.length];
  const name = `${firstName} ${lastName}`;
  const gender = isMale ? "Male" : "Female";

  // Uneven realistic attendance
  let attendanceRate = i === 42 ? 86.4 : attendanceDistribution[(i - 1) % attendanceDistribution.length];
  // Adjust backlogs & status based on attendance and CGPA
  const isShortage = attendanceRate < 75.0;
  const backlogs = isShortage ? ((i % 3) + 1) : (i % 17 === 0 ? 1 : 0);
  const status = isShortage ? "At Risk" : "Active";

  // Realistic CGPA
  const cgpaBase = isShortage ? 6.4 : (7.5 + ((i * 3) % 25) / 10);
  const cgpa = i === 42 ? 8.92 : parseFloat(cgpaBase.toFixed(2));

  // Phone number (realistic Indian mobile)
  const phone = `+91 ${98450 + (i % 500)} ${String(10000 + i * 73).slice(-5)}`;

  // Placement for some high CGPA students
  let placedCompany = undefined;
  let placedPackage = undefined;
  if (cgpa >= 8.5 && i % 4 === 0) {
    const companies = ["Google India", "Microsoft IDC", "Amazon AWS", "Cisco Systems", "Oracle Financial"];
    const packages = [18.5, 16.0, 15.2, 14.5, 12.0];
    placedCompany = companies[i % companies.length];
    placedPackage = packages[i % packages.length];
  }

  const studentObj = {
    id: `std-${usn.toLowerCase()}`,
    usn,
    name,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase().replace(/[^a-z]/g, "")}@nitcampus.ac.in`,
    phone,
    gender,
    year: 3,
    semester: 5,
    section,
    cgpa,
    backlogs,
    attendanceRate,
    status,
    avatar: isMale
      ? `https://images.unsplash.com/photo-${1534528741775 + (i * 13) % 10000}?w=150&auto=format&fit=crop&q=80`
      : `https://images.unsplash.com/photo-${1517841905240 + (i * 17) % 10000}?w=150&auto=format&fit=crop&q=80`,
    dob: `2004-${String(((i * 3) % 12) + 1).padStart(2, "0")}-${String(((i * 5) % 28) + 1).padStart(2, "0")}`,
    parentName: `${lastNames[(i * 3) % lastNames.length]} ${isMale ? "Sr." : "G."}`,
    parentPhone: `+91 94480 ${String(20000 + i * 37).slice(-5)}`,
    address: `${100 + i}, ${section === "A" ? "MG Road" : "Netaji Subhash Marg"}, Raichur, Karnataka - 584103`,
    placedCompany,
    placedPackage,
  };

  realisticStudents.push(studentObj);

  // Coherent Fee Record
  const totalFee = 125000;
  let paidAmount = totalFee;
  let feeStatus = "Paid";
  let receiptNo = `NIT-CSE-REC-2026-${String(i).padStart(4, "0")}`;
  let paymentDate = "2026-08-20";

  if (i === 42) {
    // Saif Awaisi: partial fee paid
    paidAmount = 75000;
    feeStatus = "Partial";
    paymentDate = "2026-08-15";
  } else if (i % 7 === 0) {
    paidAmount = 75000;
    feeStatus = "Partial";
    paymentDate = "2026-08-22";
  } else if (i % 11 === 0) {
    paidAmount = 0;
    feeStatus = "Overdue";
    receiptNo = undefined;
    paymentDate = undefined;
  }

  const feeObj = {
    id: `fee-${usn.toLowerCase()}`,
    studentName: name,
    usn,
    semester: 5,
    academicYear: "2026–27",
    totalFee,
    paidAmount,
    pendingAmount: totalFee - paidAmount,
    dueDate: "2026-09-30",
    status: feeStatus,
    receiptNo,
    paymentDate,
  };

  realisticFees.push(feeObj);
}

console.log(`Generated ${realisticStudents.length} coherent students across 2 sections.`);
console.log(`Generated ${realisticFees.length} coherent fee records.`);

// Export as JSON snippet for easy insertion
fs.writeFileSync(
  path.join(process.cwd(), "scripts", "generated-students.json"),
  JSON.stringify({ students: realisticStudents, fees: realisticFees }, null, 2)
);
