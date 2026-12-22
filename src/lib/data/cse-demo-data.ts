// Institutional Type Definitions & Clean Empty Defaults (Zero Seeded Mock Data)

export interface DepartmentInfo {
  code: string;
  name: string;
  shortName: string;
  college: string;
  campus: string;
  hod: {
    name: string;
    designation: string;
    qualification: string;
    email: string;
    phone: string;
    avatar: string;
  };
  building: string;
  academicYear: string;
  currentSemester: string;
  established: number;
  totalStudents: number;
  totalFaculty: number;
  avgAttendance: number;
  placementRate: number;
}

export interface FacultyMember {
  id: string;
  empId: string;
  name: string;
  designation: "Professor" | "Associate Professor" | "Assistant Professor" | "Guest Faculty";
  qualification: string;
  department: string;
  email: string;
  phone: string;
  subjects: string[];
  experienceYears: number;
  attendanceRate: number;
  status: "Active" | "On Leave" | "Sabbatical";
  avatar: string;
  officeRoom: string;
  specialization: string;
  joiningDate: string;
  publicationsCount: number;
  isSpotlight?: boolean;
  spotlightBadge?: string;
  spotlightCategory?: "month" | "attendance" | "research" | "admin";
}

export interface StudentRecord {
  id: string;
  usn: string;
  name: string;
  email: string;
  phone: string;
  gender: "Male" | "Female";
  year: 1 | 2 | 3 | 4;
  semester: number;
  section: "A" | "B" | "C";
  cgpa: number;
  backlogs: number;
  attendanceRate: number;
  status: "Active" | "At Risk" | "Suspended";
  avatar: string;
  dob: string;
  parentName: string;
  parentPhone: string;
  address: string;
  placedCompany?: string;
  placedPackage?: number;
}

export interface SubjectCourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: number;
  type: "Theory" | "Lab" | "Elective" | "Project" | "Seminar";
  facultyName: string;
  facultyId: string;
  syllabusCompletion: number;
  enrolledStudentsCount: number;
  description: string;
}

export interface TimetableEntry {
  id: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  period: number;
  timeSlot: string;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  room: string;
  semester: number;
  section: "A" | "B" | "C";
  type: "Lecture" | "Lab" | "Tutorial";
}

export interface LeaveItem {
  id: string;
  applicantType: "Faculty" | "Student";
  applicantName: string;
  applicantId: string;
  applicantRoleOrUsn: string;
  avatar: string;
  leaveType: "Casual Leave" | "Medical Leave" | "On Duty" | "Academic Leave";
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  appliedDate: string;
  approverRemarks?: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  category: "Academic" | "Examination" | "Placement" | "Event" | "Holiday" | "Urgent";
  description: string;
  publishedBy: string;
  publishedDate: string;
  targetAudience: "All" | "Faculty" | "Students" | "3rd Year" | "4th Year";
  priority: "Normal" | "High" | "Urgent";
  attachmentName?: string;
}

export interface EventItem {
  id: string;
  title: string;
  type: "Hackathon" | "Workshop" | "Seminar" | "FDP" | "Contest" | "Industrial Visit";
  date: string;
  time: string;
  venue: string;
  organizer: string;
  description: string;
  registrations: number;
  maxCapacity: number;
  status: "Upcoming" | "Ongoing" | "Completed";
  badgeColor: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  team: string[];
  teamUsns: string[];
  guide: string;
  domain: string;
  techStack: string;
  abstract: string;
  status: "Idea" | "Planning" | "Development" | "Testing" | "Completed";
  githubUrl: string;
  demoUrl?: string;
  progressPercent: number;
}

export interface PlacementItem {
  id: string;
  companyName: string;
  logo: string;
  role: string;
  packageLPA: number;
  location: string;
  eligibilityCgpa: number;
  maxBacklogs: number;
  deadline: string;
  driveDate: string;
  appliedCount: number;
  selectedCount: number;
  status: "Open" | "In Progress" | "Completed";
}

export interface AssignmentItem {
  id: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  dueDate: string;
  maxMarks: number;
  submittedCount: number;
  totalStudents: number;
  status: "Active" | "Grading" | "Completed";
  description: string;
}

export interface StudyMaterialItem {
  id: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  semester: number;
  module: number;
  fileType: "PDF" | "PPT" | "DOC" | "Video" | "Code";
  fileSize: string;
  facultyName: string;
  uploadDate: string;
  downloadUrl: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: string;
  unread: boolean;
}

export interface FeeRecord {
  id: string;
  studentName: string;
  usn: string;
  semester: number;
  academicYear: string;
  totalFee: number;
  paidAmount: number;
  pendingAmount: number;
  dueDate: string;
  status: "Paid" | "Partial" | "Pending" | "Overdue";
  receiptNo?: string;
  paymentDate?: string;
}

export interface AdmissionApplicant {
  id: string;
  appNumber: string;
  fullName: string;
  email: string;
  phone: string;
  program: string;
  entranceExam: string;
  rank: number;
  category: string;
  status: "Applied" | "Under Review" | "Approved" | "Admitted" | "Rejected";
  admissionYear: string;
  applicationDate: string;
}

export interface StudentResult {
  id: string;
  semester: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  cieMarks: number;
  seeMarks: number;
  totalMarks: number;
  grade: "O" | "A+" | "A" | "B+" | "B" | "C" | "P" | "S" | "D" | "E" | "F";
  gradePoints: number;
}

export interface FacultyWorkloadItem {
  id: string;
  facultyName: string;
  empId: string;
  designation: string;
  subjects: string[];
  sections: string[];
  weeklyHours: number;
  assignedClasses: number;
  availableHours: number;
  status: "Underloaded" | "Balanced" | "Overloaded";
}

export interface MentoringRecord {
  id: string;
  studentName: string;
  usn: string;
  semester: number;
  section: string;
  attendance: number;
  cgpa: number;
  backlogs: number;
  riskLevel: "Low" | "Moderate" | "High";
  lastMeetingDate: string;
  notes: string;
  mentorName: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: "Student Services" | "Curriculum" | "Accreditation" | "Department Notice" | "Certificates";
  format: "PDF" | "DOCX" | "ZIP";
  size: string;
  uploadedBy: string;
  date: string;
  isPublic: boolean;
  downloadUrl: string;
}

export interface AuditLogItem {
  id: string;
  user: string;
  role: string;
  action: string;
  module: string;
  timestamp: string;
  ipAddress: string;
}

export interface SalaryRecord {
  id: string;
  facultyId: string;
  empId: string;
  facultyName: string;
  designation: string;
  department: string;
  month: string;
  year: number;
  payLevel: string;
  basicPay: number;
  da: number;
  hra: number;
  specialAllowance: number;
  researchAllowance: number;
  grossSalary: number;
  pfDeduction: number;
  professionalTax: number;
  tdsDeduction: number;
  totalDeductions: number;
  netSalary: number;
  status: "Disbursed" | "Processing" | "On Hold";
  disbursementDate: string;
  bankName: string;
  accountMasked: string;
  ifsc: string;
  panNumber: string;
  payslipNo: string;
}

export const EMPTY_DEPARTMENT_INFO: DepartmentInfo = {
  code: "-",
  name: "Institutional Workspace",
  shortName: "NIT",
  college: "Navodaya Institute of Technology",
  campus: "",
  hod: {
    name: "Unassigned",
    designation: "Head of Department",
    qualification: "",
    email: "",
    phone: "",
    avatar: "",
  },
  building: "-",
  academicYear: "Unconfigured",
  currentSemester: "Not Configured",
  established: 0,
  totalStudents: 0,
  totalFaculty: 0,
  avgAttendance: 0,
  placementRate: 0,
};

export const DEPARTMENT_DATA = EMPTY_DEPARTMENT_INFO;
export const DEMO_FACULTY: FacultyMember[] = [];
export const DEMO_STUDENTS: StudentRecord[] = [];
export const DEMO_SUBJECTS: SubjectCourse[] = [];
export const DEMO_TIMETABLE: TimetableEntry[] = [];
export const DEMO_LEAVES: LeaveItem[] = [];
export const DEMO_NOTICES: NoticeItem[] = [];
export const DEMO_EVENTS: EventItem[] = [];
export const DEMO_PROJECTS: ProjectItem[] = [];
export const DEMO_PLACEMENTS: PlacementItem[] = [];
export const DEMO_ASSIGNMENTS: AssignmentItem[] = [];
export const DEMO_MATERIALS: StudyMaterialItem[] = [];
export const DEMO_NOTIFICATIONS: NotificationItem[] = [];
export const DEMO_FEES: FeeRecord[] = [];
export const DEMO_ADMISSIONS: AdmissionApplicant[] = [];
export const DEMO_STUDENT_RESULTS: StudentResult[] = [];
export const DEMO_FACULTY_WORKLOAD: FacultyWorkloadItem[] = [];
export const DEMO_MENTORING: MentoringRecord[] = [];
export const DEMO_DOCUMENTS: DocumentItem[] = [];
export const DEMO_AUDIT_LOGS: AuditLogItem[] = [];
export const DEMO_SALARIES: SalaryRecord[] = [];
