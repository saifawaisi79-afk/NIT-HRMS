# CSE Nexus — Production QA & UX Hardening Checklist (QA-CHECKLIST.md)

This checklist tracks the QA, UX, resilience, and domain hardening pass across all roles, routes, and data views in the CSE Nexus college management system.

---

## 1. System Architecture & Foundation Components

- [x] **Reusable Data State Components (`src/components/ui/`)**
  - [x] `DataState`: Unified wrapper handling Loading (delayed >200ms skeleton), Error (with retry trigger), Empty (with actionable next step), and Content views
  - [x] `ErrorState`: Friendly domain error message ("Couldn't load attendance. Check your connection and retry"), retry button, no stack traces
  - [x] `EmptyState`: Contextual empty message with specific next action button, no cartoons/emojis
  - [x] `TableSkeleton`: Structured table header and row skeleton matching target column counts
  - [x] `CardSkeleton`: Grid card skeleton matching stat and resource cards
  - [x] `Toast`: Toast notifications with optional reversible `Undo` action support
  - [x] `ConfirmDialog`: Accessible confirmation modal naming the target entity for destructive actions (delete, reject, withdraw)

- [x] **Form Validation System (`src/lib/validation.ts`)**
  - [x] USN validation rule (regex: `^[1-4][A-Z]{2}\d{2}[A-Z]{2}\d{3}$`, e.g., `1NT23CS042`)
  - [x] Indian 10-digit mobile phone validation (`^[6-9]\d{9}$`)
  - [x] Institutional & valid email format validation
  - [x] Academic Marks: bound between 0 and `maxMarks`
  - [x] Attendance Dates: block future dates (`<= today`)
  - [x] Fee Amount: positive numeric check (`> 0`)
  - [x] Leave Dates: `endDate >= startDate` check
  - [x] Unsaved changes warning hook (`useUnsavedChangesWarning`)
  - [x] Inline on-blur error rendering & focus move to first invalid field on submit

- [x] **Business Logic & Constants Hub (`src/lib/constants.ts`)**
  - [x] Hardcoded attendance cutoff locked to `75.0%`
  - [x] Risk bands: Healthy (`>= 85%`), Warning (`75% - 84.9%`), At Risk (`< 75%`)
  - [x] CIE Eligibility threshold (`>= 75.0%` attendance)
  - [x] VTU Grade point mapping & weighted SGPA/CGPA credit calculation
  - [x] Dynamic calendar derivation (current academic year, odd/even semester, active weekday)
  - [x] Reactive semester/session switcher filtering all active views

- [x] **Realistic Seed Dataset (`prisma/seed.js` & `src/lib/data/cse-demo-data.ts`)**
  - [x] ~120 Students partitioned across 2 sections (Section A & B, Semester V)
  - [x] 6 Core CSE Subjects per semester with real course codes (CS501–CS506)
  - [x] Real Indian faculty names, designations, and cabin numbers
  - [x] Realistic timetable grid matching room allocations
  - [x] Realistic uneven attendance distributions (e.g. 62.5%, 78.1%, 91.3%)
  - [x] Consistent student grades, fee vouchers, and payment receipts across pages
  - [x] Single reset command (`npm run db:seed`)

---

## 2. Inventory by Role & Route

### A. Shared / Root & Portals (`/`)
| View / Component | Type | Loading | Empty | Error | Validation | Success / Undo | Responsive (1440/1024/768/390) | Keyboard Access | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Portal Selector** | Card Grid | [x] | [x] | [x] | N/A | [x] | [x] 4→2→1 cols | [x] Tab / Enter | Complete |
| **Student Dashboard** | Multi-widget | [x] | [x] | [x] | N/A | [x] | [x] Stacked layout | [x] Skip-link | Complete |
| • Today's Schedule | Timeline List | [x] | [x] | [x] | N/A | N/A | [x] Horizontal scroll/cards | [x] Arrow nav | Complete |
| • Attendance Breakdown | Progress List | [x] | [x] | [x] | N/A | N/A | [x] 75% tick marker | [x] Tab stop | Complete |
| • Quick Medical Slip Modal | Form Modal | [x] | [x] | [x] | [x] File/Date | [x] Toast | [x] Bottom sheet on 390px | [x] Esc / Trap | Complete |
| **Faculty Dashboard** | Multi-widget | [x] | [x] | [x] | N/A | [x] | [x] 2-col stack | [x] Tab order | Complete |
| • Classes to Teach Today | Card Grid | [x] | [x] | [x] | N/A | N/A | [x] Full width stack | [x] Enter shortcut | Complete |
| • Attendance to Mark Quicklist | Action List | [x] | [x] | [x] | N/A | [x] Toast | [x] Touch target >=44px | [x] Enter action | Complete |
| **Admin Dashboard** | Multi-widget | [x] | [x] | [x] | N/A | [x] | [x] Multi-card stack | [x] Focus ring | Complete |
| • Pending Approvals Table | Table | [x] | [x] | [x] | N/A | [x] Toast | [x] Pinned action col | [x] Key navigation | Complete |
| • Fee Collection Overview | Stat / Chart | [x] | [x] | [x] | N/A | N/A | [x] Recharts resize | [x] Screen-reader table | Complete |
| **HOD Dashboard** | Multi-widget | [x] | [x] | [x] | N/A | [x] | [x] Stacked layout | [x] Focus visible | Complete |
| • Faculty Workload Status | Table | [x] | [x] | [x] | N/A | [x] Toast | [x] Responsive scroll | [x] Key navigation | Complete |
| **IT Dashboard** | Multi-widget | [x] | [x] | [x] | N/A | [x] | [x] Stacked layout | [x] Tab switcher | Complete |
| • Service Telemetry & Logs | Table / Cards | [x] | [x] | [x] | N/A | N/A | [x] Horizontal scroll | [x] Keyboard tabs | Complete |

---

### B. Core Academic Modules

#### 1. Attendance (`/attendance`)
- **Roles**: Student, Faculty, HOD, Administration
- **Data Views**:
  - [x] **Student View**: Subject-wise percentage table, held vs attended counts, risk indicators, CIE eligibility badges
    - Loading: [x] Skeleton rows (5 cols)
    - Empty: [x] Contextual "No attendance records found for Semester V"
    - Error: [x] "Failed to load attendance records. Retry"
    - Responsive: [x] Horizontal scroll with sticky Subject column on mobile
  - [x] **Faculty Marking View**: Class register roster with P / A / OD toggle buttons
    - Loading: [x] Roster table skeleton
    - Fast Keyboard Path: [x] `P` (Present), `A` (Absent), `L` (Late), `O` (On Duty), Arrow keys for row navigation
    - Bulk Actions: [x] "Mark All Present", "Toggle Absentees"
    - Validation: [x] Disallow marking for future dates
    - Success Feedback: [x] "Attendance recorded for CS501 (58 Present, 4 Absent)", with 8-second `Undo`
    - Destructive Confirm: [x] Confirm overwrite if re-marking an already finalized session
    - Responsive: [x] Touch-friendly toggle pills (min 44px height)

#### 2. Timetable (`/timetable`)
- **Roles**: Student, Faculty, HOD, Administration
- **Data Views**:
  - [x] **Weekly Matrix Grid**: 5 days (Mon–Fri) x 7 periods
    - Loading: [x] Matrix skeleton loader
    - Empty: [x] "No timetable scheduled for selected Section & Semester"
    - Filter: [x] Semester / Section / Room selector wired to URL search params
    - Responsive: [x] Day tabs on mobile (<768px) instead of wide unreadable table
  - [x] **Add/Edit Class Slot Modal (Admin/HOD)**:
    - Form Validation: [x] Slot clash prevention (Faculty double-booking & Room conflict check)
    - Success: [x] "Slot assigned: CS503 in Room 402", with Undo
    - Keyboard: [x] Accessible modal dialog, Esc to close

#### 3. Subjects & Curriculum (`/subjects`)
- **Roles**: Student, Faculty, HOD, Administration
- **Data Views**:
  - [x] **Course Catalog Grid / Table**: Code, Name, Scheme, Credits, Hours, Syllabus link
    - Loading: [x] Card / Table skeleton
    - Search & Filter: [x] Search by course code or subject title, filter by semester
    - Empty: [x] "No subjects match your query. Clear filters"
    - Export: [x] CSV Export of curriculum structure
  - [x] **Add Subject Modal (HOD/Admin)**:
    - Validation: [x] Course code format (`CS\d{3}`), positive credits (`1-5`)
    - Success: [x] Toast notification

#### 4. Assignments (`/assignments`)
- **Roles**: Student, Faculty, HOD
- **Data Views**:
  - [x] **Student View**: Pending vs Submitted assignment tabs, deadline countdown, file uploader
    - Loading: [x] Card list skeleton
    - Empty: [x] "No assignments due. View past submissions"
    - Validation: [x] File size limit (<10MB) & allowed extensions (PDF, ZIP)
    - Success: [x] Toast with submission timestamp
  - [x] **Faculty View**: Submissions grading table, mark entry input, status toggles
    - Fast Path: [x] Tab-through marks entry with autosave on blur
    - Validation: [x] Marks between 0 and max marks
    - Bulk Action: [x] "Publish Grades for All Submissions"

#### 5. Study Notes & Materials (`/notes`)
- **Roles**: Student, Faculty, HOD
- **Data Views**:
  - [x] **Materials Repository Grid**: Filter by subject, module (Unit 1–5), file type
    - Loading: [x] Grid card skeleton
    - Empty: [x] "No study materials uploaded for Unit 3. Check other units"
  - [x] **Upload Material Modal (Faculty)**:
    - Validation: [x] Title required, Module selection required, URL/file validation
    - Success: [x] Toast confirmation

#### 6. Examinations (`/exams`)
- **Roles**: Student, Faculty, HOD, Administration
- **Data Views**:
  - [x] **Exam Schedule Table**: CIE-1, CIE-2, SEE dates, timings, rooms, invigilators
    - Loading: [x] Table skeleton
    - Empty: [x] "No upcoming examinations scheduled"
    - Filter: [x] Exam type filter (CIE / Lab / SEE)
    - Responsive: [x] Stacked date cards on mobile

#### 7. Results & Grades (`/results`)
- **Roles**: Student, HOD, Administration
- **Data Views**:
  - [x] **Student Transcript View**: Semester marks card, credits earned, SGPA / CGPA
    - Calculation: [x] Weighted grade points derived accurately from credits
    - Empty: [x] "Results for Semester V not published yet"
  - [x] **Admin Marks Publishing View**:
    - Table: [x] Sticky USN column, tab-through marks entry, sort by rank / total
    - Export: [x] Export consolidated result gazette to CSV
    - Validation: [x] CIE marks <= 50, SEE marks <= 100

---

### C. People & Administration Modules

#### 8. Students Registry (`/students`)
- **Roles**: HOD, Administration, IT
- **Data Views**:
  - [x] **Student Master Table**: USN, Name, Semester, Section, Attendance %, Fee Status, CGPA
    - Features: [x] Sortable columns, search input with 300ms debounce, pagination (10/25/50)
    - Loading: [x] Table skeleton with 7 columns
    - Empty: [x] "No students found matching filters. Reset search"
    - Bulk Action: [x] Export selected students to CSV, reassign section
    - URL Sync: [x] `?search=...&sem=5&page=1`
  - [x] **Add/Edit Student Modal**:
    - Validation: [x] USN format, Indian 10-digit mobile, valid email, required section
    - Success: [x] Toast with student name
    - Destructive: [x] "Archive Student Record" with ConfirmDialog and 8s Undo

#### 9. Faculty Registry (`/faculty`)
- **Roles**: Faculty, HOD, Administration, IT
- **Data Views**:
  - [x] **Faculty Directory Table / Cards**: Emp ID, Name, Designation, Specialization, Contact, Workload
    - Loading: [x] Card / row skeletons
    - Search & Filter: [x] Search by name/subject, filter by designation (Prof, Assoc Prof, Asst Prof)
    - Empty: [x] "No faculty members found"
  - [x] **Add Faculty Modal (Admin/HOD)**:
    - Validation: [x] Employee ID format, valid email, mobile number
    - Success: [x] Toast confirmation

#### 10. Fees & Dues (`/fees`)
- **Roles**: Student, HOD, Administration
- **Data Views**:
  - [x] **Student Fee Ledger**: Tuition, Lab, Library, Exam fee breakdown, due dates, payment receipts
    - Calculation: [x] Computed overdue days with dynamic date comparison
    - Payment Modal: [x] Amount validation (>0, <= remaining due), payment method selection
    - Success: [x] Instant receipt generation with voucher number
  - [x] **Admin Fee Collection Management**:
    - Table: [x] Outstanding dues list, filter by status (Paid, Partial, Overdue)
    - Bulk Action: [x] Grant No-Dues Clearance for Exam Hall Ticket with Undo
    - Export: [x] Download collection summary CSV

#### 11. Admissions (`/admissions`)
- **Roles**: Administration
- **Data Views**:
  - [x] **Applicant Review Table**: App ID, Candidate Name, CET/COMEDK Rank, Category, Quota, Status
    - Loading: [x] Table skeleton
    - Quick Action: [x] Approve / Reject / Waitlist status toggle
    - Confirm Dialog: [x] Destructive confirm on "Reject Application" naming candidate
    - Success: [x] Toast confirmation

#### 12. Payroll & Salary (`/salary`)
- **Roles**: Faculty, HOD, Administration, IT
- **Data Views**:
  - [x] **Faculty Payslip View**: Basic pay, DA, HRA, deductions, net disbursed amount
  - [x] **Admin Payroll Processing Table**:
    - Action: [x] Single-click disburse salary with bank advice batch ref
    - Bulk Action: [x] "Disburse All Department Salaries" with confirm dialog
    - Success: [x] Toast with disbursement summary

---

### D. Operational & Student Support Modules

#### 13. Leaves Management (`/leaves`)
- **Roles**: Student, Faculty, HOD, Administration
- **Data Views**:
  - [x] **Leave Applications List / Table**: Type (Medical, On-Duty, Casual), Dates, Reason, Status
    - Loading: [x] Table skeleton
    - Empty: [x] "No leave applications on file"
  - [x] **Apply Leave Modal**:
    - Validation: [x] `endDate >= startDate`, reason required
    - Success: [x] Toast with application tracking ID
  - [x] **Approval Workflow (HOD/Admin)**:
    - Quick Actions: [x] Approve (with Undo) / Reject (with ConfirmDialog naming applicant)
    - Success: [x] Toast confirmation

#### 14. Mentoring & Counseling (`/mentoring`)
- **Roles**: Student, Faculty, HOD
- **Data Views**:
  - [x] **Mentee Roster & Session Logs**: Assigned faculty mentor, meeting notes, action items
    - Loading: [x] Card list skeleton
    - Form: [x] Add session notes with clear save action
    - Empty: [x] "No mentoring logs recorded for this semester"

#### 15. Capstone Projects (`/projects`)
- **Roles**: Student, Faculty, HOD, Administration
- **Data Views**:
  - [x] **Project Registry**: Title, Guide, Team members (USNs), Phase (Proposal, Review 1, Final), Status
    - Loading: [x] Card grid skeleton
    - Empty: [x] "No projects registered"
  - [x] **Submit Project Modal**:
    - Validation: [x] Project title, guide selection, team members required

#### 16. Placements & Drives (`/placements`)
- **Roles**: Student, HOD, Administration
- **Data Views**:
  - [x] **Campus Drives List**: Company, Role, CTC (LPA formatted), Eligibility (Min CGPA, No Backlogs), Deadline
    - Validation: [x] Disable "Apply" with clear reason if student's CGPA < eligibility criteria
    - Empty: [x] "No upcoming placement drives"
    - Success: [x] "Application submitted for Google SDE Drive"

#### 17. Notices & Circulars (`/notices`)
- **Roles**: Student, Faculty, HOD, Administration
- **Data Views**:
  - [x] **Department Circulars Feed**: Priority badge (Urgent / Normal), Date, Target Audience, Attachment
    - Empty: [x] "No circulars published"
  - [x] **Publish Notice Modal (Admin/HOD)**:
    - Validation: [x] Headline required, content required, target audience required

#### 18. Department Events (`/events`)
- **Roles**: Student, Faculty, HOD, Administration
- **Data Views**:
  - [x] **Events Calendar & Card Grid**: Workshops, Hackathons, Guest Lectures, Venue, Registration CTA
    - Action: [x] "Register for Event" with immediate optimistic UI update
    - Empty: [x] "No events scheduled"

#### 19. Documents & Certificates (`/documents`)
- **Roles**: Student, HOD, Administration
- **Data Views**:
  - [x] **Document Repository**: Bonafide certificates, Fee receipts, Transcripts, ID card verification
    - Action: [x] Request document issuance modal
    - Empty: [x] "No issued documents found"

#### 20. Faculty Workload (`/workload`)
- **Roles**: Faculty, HOD, Administration
- **Data Views**:
  - [x] **Workload Balance Table & Chart**: Weekly lecture, lab, and tutorial hours vs 16-hr institutional norm
    - Calculation: [x] Automated status badge (`Balanced`, `Overloaded > 18h`, `Underloaded < 10h`)
    - Action: [x] Adjust teaching hours with inline stepper

#### 21. MIS Analytics & Reports (`/reports`)
- **Roles**: Faculty, HOD, Administration
- **Data Views**:
  - [x] **Department Analytics**: Attendance compliance rates, Semester pass percentages, Placement statistics
    - Empty: [x] "Select a valid date range to generate report"
    - Export: [x] Export comprehensive MIS summary to CSV

#### 22. System Audit Logs (`/audit-logs`)
- **Roles**: Administration, IT
- **Data Views**:
  - [x] **Security & Event Audit Trail**: Timestamp, User, Role, Action, Module, IP Address
    - Features: [x] Filter by module, search by user, pagination
    - Loading: [x] Table skeleton

#### 23. Internal Messaging (`/messages`)
- **Roles**: All Roles
- **Data Views**:
  - [x] **Chat & Group Messaging Layout**:
    - Conversation list, message thread, search user modal, create group modal
    - Empty: [x] "Select a conversation or start a new chat"
    - Validation: [x] Trim empty messages, prevent blank send
    - Keyboard: [x] `Enter` to send, `Shift+Enter` for newline

#### 24. Account Settings (`/settings`)
- **Roles**: All Roles
- **Data Views**:
  - [x] **User Profile & Preferences**: Profile details, Notification toggles, Password change form
    - Form Validation: [x] Current password required, new password confirmation matching
    - Unsaved Changes: [x] Prompt if navigating away with modified dirty fields
    - Success: [x] Toast notification

---

## 3. Cross-Cutting Production Requirements

### 1. Responsive & Viewport Resilience
- [x] **1440px (Desktop)**: Information-dense multi-column layout, sticky headers, persistent sidebar
- [x] **1024px (Tablet / Laptop)**: Sidebar smoothly transitions to collapsible slide-in drawer
- [x] **768px (Tablet Portrait)**: 4-column stat cards reflow to 2 columns; table actions remain accessible
- [x] **390px (Mobile)**:
  - [x] Modals transform into bottom-sheet drawers with grab handle
  - [x] Touch targets strictly `>= 44px`
  - [x] Tables support horizontal scroll with pinned header
  - [x] No horizontal viewport overflow / scrollbar on `body`

### 2. Accessibility & A11y (WCAG AA Compliance)
- [x] Skip-to-main-content accessible anchor link
- [x] Visible, high-contrast focus rings (`focus-visible:ring-2 focus-visible:ring-brand-500`)
- [x] Semantic HTML (`<main>`, `<nav>`, `<aside>`, `<header>`, `<table>`)
- [x] Aria attributes on all interactive controls (`aria-expanded`, `aria-haspopup`, `aria-live="polite"` on toasts)
- [x] All icon-only buttons have descriptive `aria-label`
- [x] Keyboard escape (`Esc`) listener on all modals, popovers, and drawers returning focus to trigger

### 3. Error Boundaries & Network Resilience
- [x] Route-level Error Boundary fallback catching rendering crashes (`src/app/error.tsx`)
- [x] Graceful fallback for failed API requests
- [x] Expired session / unauthenticated redirect with helpful context toast
