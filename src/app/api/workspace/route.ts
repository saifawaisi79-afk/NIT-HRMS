import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-server";
import { BUSINESS_RULES } from "@/lib/constants";

export const GET = withAuth(async (_req: NextRequest, auth) => {
  const role = auth.user.activeRole;
  const deptId = auth.scope.departmentId;

  const settings = await prisma.systemSettings.findUnique({
    where: { key: "default" },
  });

  const activeYear = await prisma.academicYear.findFirst({
    where: { isCurrent: true },
    orderBy: { label: "desc" },
  });

  const activeDept = deptId
    ? await prisma.department.findUnique({
        where: { id: deptId },
        include: {
          hodProfiles: {
            where: { user: { status: "ACTIVE" } },
            take: 1,
            include: { user: { select: { name: true, email: true, phone: true } } },
          },
        },
      })
    : null;

  const facultyWhere =
    role === "ADMIN" || role === "IT"
      ? {}
      : deptId
        ? { departmentId: deptId }
        : { id: "__none__" };

  const studentWhere =
    role === "ADMIN" || role === "IT"
      ? {}
      : role === "HOD"
        ? { departmentId: deptId || "__none__" }
        : role === "FACULTY"
          ? { sectionId: { in: auth.scope.assignedSectionIds } }
          : { id: auth.scope.studentProfileId || "__none__" };

  const leaveWhere =
    role === "ADMIN"
      ? {}
      : role === "HOD"
        ? { departmentId: deptId || "__none__" }
        : { applicantUserId: auth.user.id };

  const feeWhere =
    role === "STUDENT"
      ? { studentId: auth.scope.studentProfileId || "__none__" }
      : role === "HOD"
        ? { student: { departmentId: deptId || "__none__" } }
        : role === "ADMIN"
          ? {}
          : { id: "__none__" };

  const salaryWhere =
    role === "ADMIN" || role === "IT"
      ? {}
      : role === "HOD"
        ? { faculty: { departmentId: deptId || "__none__" } }
        : role === "FACULTY"
          ? { facultyId: auth.scope.facultyProfileId || "__none__" }
          : { id: "__none__" };

  const [
    facultyRows,
    studentRows,
    subjectRows,
    timetableRows,
    leaveRows,
    noticeRows,
    eventRows,
    projectRows,
    placementRows,
    assignmentRows,
    materialRows,
    feeRows,
    salaryRows,
    admissionRows,
    mentoringRows,
    documentRows,
    notificationRows,
    auditRows,
    attendanceRows,
    examResultsRows,
  ] = await Promise.all([
    prisma.faculty.findMany({
      where: facultyWhere,
      include: { subjectsTaught: true, sectionAssignments: { include: { section: true } } },
      orderBy: { employeeId: "asc" },
    }),
    prisma.student.findMany({ where: studentWhere, orderBy: { usn: "asc" } }),
    prisma.subject.findMany({
      where: deptId && role !== "ADMIN" ? { departmentId: deptId } : {},
      include: { faculty: { select: { name: true } } },
      orderBy: { code: "asc" },
    }),
    prisma.timetableSlot.findMany({
      where: deptId && role !== "ADMIN" ? { departmentId: deptId } : {},
      include: { subject: true, faculty: true },
    }),
    prisma.leaveRequest.findMany({ where: leaveWhere, orderBy: { appliedAt: "desc" } }),
    prisma.notice.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.event.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.project.findMany({ include: { guide: { select: { name: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.placementCompany.findMany({ include: { _count: { select: { applications: true } } } }),
    prisma.assignment.findMany({ include: { subject: true, faculty: true }, orderBy: { createdAt: "desc" } }),
    prisma.studyMaterial.findMany({ include: { subject: true, faculty: true }, orderBy: { uploadedAt: "desc" } }),
    prisma.feeRecord.findMany({ where: feeWhere, orderBy: { updatedAt: "desc" } }),
    prisma.salaryRecord.findMany({ where: salaryWhere, orderBy: { createdAt: "desc" } }),
    role === "ADMIN" ? prisma.admissionApplication.findMany({ orderBy: { createdAt: "desc" } }) : Promise.resolve([]),
    role === "FACULTY" || role === "HOD" || role === "STUDENT"
      ? prisma.mentoringRecord.findMany({
          where:
            role === "FACULTY"
              ? { facultyUserId: auth.user.id }
              : role === "STUDENT"
                ? { studentUserId: auth.user.id }
                : {},
          orderBy: { updatedAt: "desc" },
        })
      : Promise.resolve([]),
    prisma.departmentDocument.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.notification.findMany({
      where: { OR: [{ userId: auth.user.id }, { userId: null }] },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    role === "ADMIN" || role === "IT" || role === "HOD"
      ? prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 40 })
      : Promise.resolve([]),
    role === "STUDENT" && auth.scope.studentProfileId
      ? prisma.attendance.findMany({
          where: { studentId: auth.scope.studentProfileId },
          include: { subject: { include: { faculty: { select: { name: true } } } } },
        })
      : Promise.resolve([]),
    role === "STUDENT" && auth.scope.studentProfileId
      ? prisma.examResult.findMany({
          where: { studentId: auth.scope.studentProfileId },
          include: { exam: { include: { subject: true } } },
        })
      : Promise.resolve([]),
  ]);

  const currentHod = activeDept?.hodProfiles[0];
  const avgAtt =
    studentRows.length > 0
      ? parseFloat(
          (studentRows.reduce((s, st) => s + st.attendanceRate, 0) / studentRows.length).toFixed(1)
        )
      : 0;

  return NextResponse.json({
    success: true,
    data: {
      department: {
        code: activeDept?.code || settings?.shortName || "INST",
        name: activeDept?.name || settings?.institutionName || "Institutional Workspace",
        shortName: activeDept?.code || settings?.shortName || "NIT",
        college: settings?.institutionName || "Navodaya Institute of Technology",
        campus: activeDept?.building || "",
        hod: {
          name: currentHod?.user.name || "Unassigned",
          designation: currentHod?.designation || "Head of Department",
          qualification: "",
          email: currentHod?.user.email || "",
          phone: currentHod?.user.phone || activeDept?.phone || "",
          avatar: "",
        },
        building: activeDept?.building || "-",
        academicYear: activeYear?.label || "Unconfigured",
        currentSemester: activeYear
          ? `${activeYear.activeSemesterType === "ODD" ? "Odd" : "Even"} Semester (${activeYear.label})`
          : "Not Configured",
        established: new Date().getFullYear(),
        totalStudents: studentRows.length,
        totalFaculty: facultyRows.length,
        avgAttendance: avgAtt,
        placementRate: 0,
      },
      facultyList: facultyRows.map((f) => ({
        id: f.id,
        empId: f.employeeId,
        name: f.name,
        designation: f.designation,
        qualification: f.qualification,
        department: f.department,
        email: f.email,
        phone: role === "FACULTY" && f.userId !== auth.user.id ? "" : f.phone,
        subjects: f.subjectsTaught.map((s) => s.name),
        experienceYears: f.experienceYears,
        attendanceRate: f.attendanceRate,
        status: f.status,
        avatar: f.avatarUrl || "",
        officeRoom: f.officeRoom || "",
        specialization: f.specialization,
        joiningDate: f.joiningDate,
        publicationsCount: f.publicationsCount,
      })),
      studentList: studentRows.map((s) => ({
        id: s.id,
        usn: s.usn,
        name: s.name,
        email: s.email,
        phone: s.phone,
        gender: s.gender === "Female" ? "Female" : "Male",
        year: ([1, 2, 3, 4].includes(s.year) ? s.year : 1) as 1 | 2 | 3 | 4,
        semester: s.semester,
        section: (["A", "B", "C"].includes(s.section) ? s.section : "A") as "A" | "B" | "C",
        cgpa: s.cgpa,
        backlogs: s.backlogs,
        attendanceRate: s.attendanceRate,
        status: s.status === "At Risk" ? "At Risk" : s.status === "Suspended" ? "Suspended" : "Active",
        avatar: s.avatarUrl || "",
        dob: s.dateOfBirth || "",
        parentName: s.parentName || "",
        parentPhone: s.parentPhone || "",
        address: s.address || "",
      })),
      subjects: subjectRows.map((s) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        semester: s.semester,
        credits: s.credits,
        type: s.type,
        facultyName: s.faculty?.name || "Unassigned",
        facultyId: s.facultyId || "",
        syllabusCompletion: 0,
        enrolledStudentsCount: 0,
        description: s.description || "",
      })),
      timetable: timetableRows.map((t) => ({
        id: t.id,
        day: t.dayOfWeek,
        period: t.periodIndex,
        timeSlot: `${t.startTime} - ${t.endTime}`,
        subjectCode: t.subject.code,
        subjectName: t.subject.name,
        facultyName: t.faculty.name,
        room: t.room,
        semester: t.semester,
        section: t.section,
        type: t.subject.type === "Lab" ? "Lab" : "Lecture",
      })),
      leaves: leaveRows.map((l) => ({
        id: l.id,
        applicantType: l.applicantType === "STUDENT" ? "Student" : "Faculty",
        applicantName: l.applicantName,
        applicantId: l.applicantId,
        applicantRoleOrUsn: l.applicantId,
        avatar: "",
        leaveType: l.leaveType,
        startDate: l.startDate,
        endDate: l.endDate,
        days: l.daysCount,
        reason: l.reason,
        status: l.status,
        appliedDate: l.appliedAt.toISOString().split("T")[0],
        approverRemarks: l.adminRemarks || undefined,
      })),
      notices: noticeRows.map((n) => ({
        id: n.id,
        title: n.title,
        category: n.category,
        priority: n.priority,
        targetAudience: n.targetRole,
        publishedBy: n.publishedBy,
        publishedDate: n.publishDate,
        description: n.content,
      })),
      events: eventRows.map((e) => ({
        id: e.id,
        title: e.title,
        type: e.type,
        date: e.eventDate,
        time: e.eventTime,
        venue: e.venue,
        organizer: e.organizer,
        registrations: e.registeredCount,
        maxCapacity: e.maxCapacity,
        status: e.status,
        description: e.description,
        badgeColor: "",
      })),
      projects: projectRows.map((p) => ({
        id: p.id,
        title: p.title,
        domain: p.domain,
        guide: p.guide.name,
        team: p.teamMembers.split(",").map((m) => m.trim()).filter(Boolean),
        teamUsns: [],
        techStack: p.techStack,
        abstract: p.abstract,
        status: p.status,
        githubUrl: p.githubUrl || "",
        demoUrl: p.demoUrl || undefined,
        progressPercent: 0,
      })),
      placements: placementRows.map((p) => ({
        id: p.id,
        companyName: p.name,
        logo: "",
        role: p.role,
        packageLPA: p.packageLPA,
        location: p.location,
        eligibilityCgpa: p.minCgpa,
        maxBacklogs: p.maxBacklogs,
        deadline: p.deadline,
        driveDate: p.driveDate,
        status: p.status === "Closed" ? "Completed" : "Open",
        appliedCount: p._count.applications,
        selectedCount: 0,
      })),
      assignments: assignmentRows.map((a) => ({
        id: a.id,
        title: a.title,
        subjectCode: a.subject.code,
        subjectName: a.subject.name,
        facultyName: a.faculty.name,
        dueDate: a.dueDate,
        maxMarks: a.totalMarks,
        submittedCount: 0,
        totalStudents: 0,
        status: "Active",
        description: a.description,
      })),
      materials: materialRows.map((m) => ({
        id: m.id,
        title: m.title,
        subjectCode: m.subject.code,
        subjectName: m.subject.name,
        semester: m.semester,
        module: m.moduleNumber,
        fileType: m.fileType,
        fileSize: m.fileSize || "1.0 MB",
        facultyName: m.faculty.name,
        uploadDate: m.uploadedAt.toISOString().split("T")[0],
        downloadUrl: m.fileUrl,
      })),
      fees: feeRows.map((f) => ({
        id: f.id,
        studentName: f.studentName,
        usn: f.usn,
        semester: f.semester,
        academicYear: f.academicYear,
        totalFee: f.totalFee,
        paidAmount: f.paidAmount,
        pendingAmount: f.pendingAmount,
        dueDate: f.dueDate,
        status: f.status,
        receiptNo: f.receiptNo || undefined,
        paymentDate: f.paymentDate || undefined,
      })),
      salaries: salaryRows.map((s) => ({
        id: s.id,
        facultyId: s.facultyId,
        empId: s.empId,
        facultyName: s.facultyName,
        designation: s.designation,
        department: activeDept?.name || "Department",
        month: s.month,
        year: new Date().getFullYear(),
        payLevel: s.payLevel,
        basicPay: s.basicPay,
        da: s.da,
        hra: s.hra,
        specialAllowance: s.allowances,
        researchAllowance: 0,
        grossSalary: s.basicPay + s.da + s.hra + s.allowances,
        pfDeduction: s.deductions,
        professionalTax: 0,
        tdsDeduction: 0,
        totalDeductions: s.deductions,
        netSalary: s.netSalary,
        status: s.status === "Disbursed" ? "Disbursed" : "Processing",
        disbursementDate: s.disbursementDate || "",
        bankName: "",
        accountMasked: "",
        ifsc: "",
        panNumber: "",
        payslipNo: s.id.slice(0, 10).toUpperCase(),
      })),
      admissions: admissionRows.map((a) => ({
        id: a.id,
        appNumber: a.appNumber,
        fullName: a.fullName,
        email: a.email,
        phone: a.phone,
        program: a.program,
        entranceExam: a.quota,
        rank: a.entranceRank || 0,
        category: "General",
        status: a.status === "Pending" ? "Applied" : a.status,
        admissionYear: activeYear?.label || "2026-27",
        applicationDate: a.appliedDate,
      })),
      results: examResultsRows.map((r) => ({
        id: r.id,
        semester: r.exam.semester,
        subjectCode: r.exam.subject.code,
        subjectName: r.exam.subject.name,
        credits: r.exam.subject.credits,
        cieMarks: Math.round(r.marksObtained / 2),
        seeMarks: Math.round(r.marksObtained / 2),
        totalMarks: r.marksObtained,
        grade: r.grade,
        gradePoints: BUSINESS_RULES.grades.getGradeForMarks(r.marksObtained).points,
      })),
      workload: facultyRows.map((f) => ({
        id: f.id,
        facultyName: f.name,
        empId: f.employeeId,
        designation: f.designation,
        subjects: f.subjectsTaught.map((s) => s.code),
        sections: f.sectionAssignments.map((sa) => sa.section.name),
        weeklyHours: f.weeklyHours,
        assignedClasses: f.subjectsTaught.length,
        availableHours: Math.max(0, 18 - f.weeklyHours),
        status:
          f.weeklyHours > 18
            ? "Overloaded"
            : f.weeklyHours < 10
              ? "Underloaded"
              : "Balanced",
      })),
      mentoring: mentoringRows.map((m) => ({
        id: m.id,
        studentName: m.studentName,
        usn: m.usn,
        semester: m.semester,
        section: m.section,
        attendance: m.attendanceRate,
        cgpa: m.cgpa,
        backlogs: 0,
        riskLevel: m.riskStatus === "High" ? "High" : m.riskStatus === "Moderate" ? "Moderate" : "Low",
        lastMeetingDate: m.lastMeetingDate,
        notes: m.notes,
        mentorName: "",
      })),
      documents: documentRows.map((d) => ({
        id: d.id,
        title: d.title,
        category: d.category,
        format: d.format === "DOCX" ? "DOCX" : d.format === "ZIP" ? "ZIP" : "PDF",
        size: d.size,
        uploadedBy: d.uploadedBy,
        date: d.date,
        isPublic: true,
        downloadUrl: d.fileUrl || "#",
      })),
      auditLogs: auditRows.map((l) => ({
        id: l.id,
        user: l.actorName || l.actorLoginId || "System",
        role: l.actorRole || "System",
        action: l.summary,
        module: l.module,
        timestamp: l.createdAt.toISOString(),
        ipAddress: l.ipAddress || "-",
      })),
      notifications: notificationRows.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        time: n.createdAt.toISOString().split("T")[0],
        unread: !n.isRead,
        type: n.type,
      })),
      studentAttendance: attendanceRows.map((a) => ({
        id: a.id,
        subjectCode: a.subject.code,
        subjectName: a.subject.name,
        facultyName: a.subject.faculty?.name || "Assigned Faculty",
        date: a.date,
        status: a.status,
      })),
    },
  });
});
