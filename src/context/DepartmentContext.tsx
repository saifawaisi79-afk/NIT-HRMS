"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EMPTY_DEPARTMENT_INFO,
  DepartmentInfo,
  FacultyMember,
  StudentRecord,
  SubjectCourse,
  TimetableEntry,
  LeaveItem,
  NoticeItem,
  EventItem,
  ProjectItem,
  PlacementItem,
  AssignmentItem,
  StudyMaterialItem,
  NotificationItem,
  FeeRecord,
  SalaryRecord,
  AdmissionApplicant,
  StudentResult,
  FacultyWorkloadItem,
  MentoringRecord,
  DocumentItem,
  AuditLogItem,
} from "@/lib/data/cse-demo-data";
import { DbRole, PortalType, roleDisplayLabel, roleToPortal } from "@/lib/roles";

export type UserRole = "HOD" | "Faculty" | "Student" | "Super Admin";
export type { PortalType };

export interface AuthSessionUser {
  id: string;
  loginId: string;
  name: string;
  email: string;
  phone: string;
  role: DbRole;
  roles: DbRole[];
  activeRole: DbRole;
  portal: PortalType;
  mustChangePassword: boolean;
  avatarUrl: string;
  officeRoom: string;
  bio: string;
}

export interface AuthSessionScope {
  departmentId: string | null;
  departmentCode: string | null;
  departmentName: string | null;
  hodProfileId: string | null;
  facultyProfileId: string | null;
  facultyEmpId: string | null;
  assignedSectionIds: string[];
  studentProfileId: string | null;
  studentUsn: string | null;
  studentSectionId: string | null;
  studentSemester: number | null;
}

export interface InitialSessionData {
  user: AuthSessionUser;
  scope: AuthSessionScope;
  isSetupSession?: boolean;
}

export interface StudentAttendanceEntry {
  id: string;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  date: string;
  status: string;
}

interface DepartmentContextType {
  // Authenticated Session & Navigation
  authUser: AuthSessionUser | null;
  authScope: AuthSessionScope | null;
  requireAuth: boolean;
  setRequireAuth: (value: boolean) => void;
  isSetupSession: boolean;
  refreshAuthMode: () => Promise<void>;
  setSessionFromLogin: (
    user: AuthSessionUser,
    scope?: AuthSessionScope | null,
    isSetup?: boolean
  ) => void;
  signOut: () => Promise<void>;
  signOutAll: () => Promise<void>;
  switchActiveRole: (role: DbRole) => Promise<void>;

  activePortal: PortalType | null;
  selectPortal: (portal: PortalType) => void;
  exitPortal: () => void;

  // Loading & Error States
  workspaceLoading: boolean;
  workspaceError: string | null;
  refreshWorkspace: () => Promise<void>;

  // Department Meta
  department: DepartmentInfo;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentUser: {
    id: string;
    loginId: string;
    name: string;
    role: string;
    designation: string;
    email: string;
    phone: string;
    avatar: string;
    officeRoom: string;
    bio: string;
  };

  // Faculty State & Actions
  facultyList: FacultyMember[];
  addFaculty: (faculty: Omit<FacultyMember, "id" | "empId">) => void;
  updateFaculty: (id: string, faculty: Partial<FacultyMember>) => void;
  deleteFaculty: (id: string) => void;

  // Student State & Actions
  studentList: StudentRecord[];
  addStudent: (student: Omit<StudentRecord, "id">) => void;
  updateStudent: (id: string, student: Partial<StudentRecord>) => void;
  deleteStudent: (id: string) => void;

  // Attendance State & Actions
  attendanceRecords: Record<string, "Present" | "Absent" | "Late" | "On Duty">;
  studentAttendance: StudentAttendanceEntry[];
  markAttendance: (studentId: string, status: "Present" | "Absent" | "Late" | "On Duty") => void;
  markAllAttendance: (status: "Present" | "Absent" | "Late" | "On Duty") => void;

  // Timetable
  timetable: TimetableEntry[];
  addTimetableSlot: (slot: Omit<TimetableEntry, "id">) => { success: boolean; conflict?: string };
  deleteTimetableSlot: (id: string) => void;

  // Subjects
  subjects: SubjectCourse[];
  addSubject: (subject: Omit<SubjectCourse, "id">) => void;

  // Leaves
  leaves: LeaveItem[];
  applyLeave: (leave: Omit<LeaveItem, "id" | "appliedDate" | "status">) => Promise<void>;
  updateLeaveStatus: (
    id: string,
    status: "Approved" | "Rejected" | "Pending",
    remarks?: string
  ) => Promise<void>;

  // Notices
  notices: NoticeItem[];
  addNotice: (notice: Omit<NoticeItem, "id" | "publishedDate">) => void;

  // Events
  events: EventItem[];
  registerForEvent: (eventId: string) => void;

  // Projects
  projects: ProjectItem[];
  addProject: (project: Omit<ProjectItem, "id">) => void;

  // Placements
  placements: PlacementItem[];
  applyPlacement: (companyId: string) => void;

  // Assignments & Notes
  assignments: AssignmentItem[];
  materials: StudyMaterialItem[];
  addStudyMaterial: (material: Omit<StudyMaterialItem, "id" | "uploadDate">) => void;

  // Extended Modules
  fees: FeeRecord[];
  markFeePaid: (id: string) => void;
  payStudentFee: (id: string, amount: number, paymentMethod: string) => void;
  grantFeeClearance: (id: string) => void;
  salaries: SalaryRecord[];
  disburseSalary: (id: string) => void;
  disburseAllDepartmentSalaries: () => void;
  admissions: AdmissionApplicant[];
  updateAdmissionStatus: (id: string, status: AdmissionApplicant["status"]) => void;
  results: StudentResult[];
  workload: FacultyWorkloadItem[];
  updateWorkload: (id: string, deltaHours: number) => void;
  mentoring: MentoringRecord[];
  addMentoringNote: (id: string, note: string) => void;
  documents: DocumentItem[];
  addDocument: (doc: Omit<DocumentItem, "id" | "date">) => void;
  auditLogs: AuditLogItem[];
  addAuditLog: (action: string, module: string) => void;

  // Global Search Modal
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationsAsRead: () => void;

  // Toast System
  toasts: {
    id: string;
    title: string;
    message: string;
    type: "success" | "info" | "warning" | "error";
    undo?: { label?: string; onUndo: () => void };
  }[];
  showToast: (
    title: string,
    message: string,
    type?: "success" | "info" | "warning" | "error",
    undo?: { label?: string; onUndo: () => void }
  ) => void;
  dismissToast: (id: string) => void;
}

const DepartmentContext = createContext<DepartmentContextType | undefined>(undefined);

function mapDbRoleToUserRole(role: DbRole): UserRole {
  if (role === "STUDENT") return "Student";
  if (role === "FACULTY") return "Faculty";
  if (role === "HOD") return "HOD";
  return "Super Admin";
}

export function DepartmentProvider({
  children,
  initialSession = null,
  initialRequireAuth = false,
}: {
  children: React.ReactNode;
  initialSession?: InitialSessionData | null;
  initialRequireAuth?: boolean;
}) {
  const router = useRouter();
  const [authUser, setAuthUser] = useState<AuthSessionUser | null>(initialSession?.user ?? null);
  const [authScope, setAuthScope] = useState<AuthSessionScope | null>(initialSession?.scope ?? null);
  const [requireAuth, setRequireAuth] = useState<boolean>(initialRequireAuth);
  const [isSetupSession, setIsSetupSession] = useState<boolean>(
    Boolean(initialSession?.isSetupSession)
  );
  const [workspaceLoading, setWorkspaceLoading] = useState<boolean>(Boolean(initialSession?.user));
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const [department, setDepartment] = useState<DepartmentInfo>(EMPTY_DEPARTMENT_INFO);
  const [facultyList, setFacultyList] = useState<FacultyMember[]>([]);
  const [studentList, setStudentList] = useState<StudentRecord[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [subjects, setSubjects] = useState<SubjectCourse[]>([]);
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [placements, setPlacements] = useState<PlacementItem[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [materials, setMaterials] = useState<StudyMaterialItem[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionApplicant[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [workload, setWorkload] = useState<FacultyWorkloadItem[]>([]);
  const [mentoring, setMentoring] = useState<MentoringRecord[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [studentAttendance, setStudentAttendance] = useState<StudentAttendanceEntry[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<
    Record<string, "Present" | "Absent" | "Late" | "On Duty">
  >({});

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<DepartmentContextType["toasts"]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      title: string,
      message: string,
      type: "success" | "info" | "warning" | "error" = "success",
      undo?: { label?: string; onUndo: () => void }
    ) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, title, message, type, undo }]);
    },
    []
  );

  const refreshWorkspace = useCallback(async () => {
    setWorkspaceLoading(true);
    setWorkspaceError(null);
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      if (meRes.status === 401) {
        setAuthUser(null);
        setAuthScope(null);
        setWorkspaceLoading(false);
        return;
      }

      let resolvedUser: AuthSessionUser | null = null;
      if (meRes.ok) {
        const meJson = await meRes.json();
        if (meJson.success && meJson.data?.user) {
          resolvedUser = meJson.data.user;
          setAuthUser(meJson.data.user);
          setAuthScope(meJson.data.scope || null);
          if (typeof meJson.data.requireAuth === "boolean") {
            setRequireAuth(meJson.data.requireAuth);
          }
          setIsSetupSession(Boolean(meJson.data.isSetupSession));
        }
      }

      if (!resolvedUser || resolvedUser.mustChangePassword) {
        setWorkspaceLoading(false);
        return;
      }

      const wsRes = await fetch("/api/workspace", { cache: "no-store" });
      if (wsRes.status === 401) {
        setAuthUser(null);
        setAuthScope(null);
        setWorkspaceLoading(false);
        return;
      }

      if (!wsRes.ok) {
        const errJson = await wsRes.json().catch(() => null);
        setWorkspaceError(errJson?.error || "Could not load workspace data.");
        setWorkspaceLoading(false);
        return;
      }

      const wsJson = await wsRes.json();
      if (wsJson.success && wsJson.data) {
        const d = wsJson.data;
        setDepartment(d.department || EMPTY_DEPARTMENT_INFO);
        setFacultyList(d.facultyList || []);
        setStudentList(d.studentList || []);
        setSubjects(d.subjects || []);
        setTimetable(d.timetable || []);
        setLeaves(d.leaves || []);
        setNotices(d.notices || []);
        setEvents(d.events || []);
        setProjects(d.projects || []);
        setPlacements(d.placements || []);
        setAssignments(d.assignments || []);
        setMaterials(d.materials || []);
        setFees(d.fees || []);
        setSalaries(d.salaries || []);
        setAdmissions(d.admissions || []);
        setResults(d.results || []);
        setWorkload(d.workload || []);
        setMentoring(d.mentoring || []);
        setDocuments(d.documents || []);
        setAuditLogs(d.auditLogs || []);
        setNotifications(d.notifications || []);
        setStudentAttendance(d.studentAttendance || []);

        const initialAtt: Record<string, "Present" | "Absent" | "Late" | "On Duty"> = {};
        for (const s of d.studentList || []) {
          initialAtt[s.id] = "Present";
        }
        setAttendanceRecords(initialAtt);
      }
    } catch {
      setWorkspaceError("Network failure loading institutional workspace.");
    } finally {
      setWorkspaceLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authUser && !authUser.mustChangePassword) {
      refreshWorkspace();
    } else {
      setWorkspaceLoading(false);
    }
  }, [authUser?.id, authUser?.activeRole, authUser?.mustChangePassword, refreshWorkspace]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const refreshAuthMode = useCallback(async () => {
    try {
      const res = await fetch("/api/system/auth-mode", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && typeof json.data?.requireAuth === "boolean") {
        setRequireAuth(json.data.requireAuth);
      }
    } catch { }
  }, []);

  const setSessionFromLogin = (
    user: AuthSessionUser,
    scope: AuthSessionScope | null = null,
    isSetup = false
  ) => {
    setAuthUser(user);
    setAuthScope(scope);
    setIsSetupSession(isSetup);
  };

  const clearClientData = () => {
    setAuthUser(null);
    setAuthScope(null);
    setIsSetupSession(false);
    setDepartment(EMPTY_DEPARTMENT_INFO);
    setFacultyList([]);
    setStudentList([]);
    setSubjects([]);
    setTimetable([]);
    setLeaves([]);
    setNotices([]);
    setEvents([]);
    setProjects([]);
    setPlacements([]);
    setAssignments([]);
    setMaterials([]);
    setFees([]);
    setSalaries([]);
    setAdmissions([]);
    setResults([]);
    setWorkload([]);
    setMentoring([]);
    setDocuments([]);
    setAuditLogs([]);
    setNotifications([]);
    setStudentAttendance([]);
  };

  const signOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch { }
    clearClientData();
    showToast("Signed Out", "Your workspace session has ended.", "info");
    router.push("/login");
    router.refresh();
  };

  const signOutAll = async () => {
    try {
      await fetch("/api/auth/logout-all", { method: "POST" });
    } catch { }
    clearClientData();
    showToast("All Sessions Ended", "Signed out from every browser and device.", "info");
    router.push("/login");
    router.refresh();
  };

  const switchActiveRole = async (role: DbRole) => {
    try {
      const res = await fetch("/api/auth/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast("Switch Denied", json.error || "Unable to switch active role.", "error");
        return;
      }
      await refreshWorkspace();
      showToast("Role Switched", `Active workspace set to ${roleDisplayLabel(role)}.`);
      router.push("/");
      router.refresh();
    } catch {
      showToast("Error", "Could not switch role.", "error");
    }
  };

  // Legacy stubs kept non-destructive (no unauthenticated portal switching)
  const selectPortal = (_portal: PortalType) => { };
  const exitPortal = () => {
    void signOut();
  };
  const setCurrentRole = (_role: UserRole) => { };

  const activePortal: PortalType | null = authUser ? roleToPortal(authUser.activeRole) : null;
  const currentRole: UserRole = authUser ? mapDbRoleToUserRole(authUser.activeRole) : "Student";

  const currentUser = authUser
    ? {
      id: authUser.id,
      loginId: authUser.loginId,
      name: authUser.name,
      role: roleDisplayLabel(authUser.activeRole),
      designation: authScope?.departmentCode
        ? `${roleDisplayLabel(authUser.activeRole)} · ${authScope.departmentCode} (${authUser.loginId})`
        : `${roleDisplayLabel(authUser.activeRole)} (${authUser.loginId})`,
      email: authUser.email,
      phone: authUser.phone || "",
      avatar: authUser.avatarUrl || "",
      officeRoom: authUser.officeRoom || "",
      bio: authUser.bio || "",
    }
    : {
      id: "",
      loginId: "",
      name: "Guest",
      role: "Unauthenticated",
      designation: "Sign in required",
      email: "",
      phone: "",
      avatar: "",
      officeRoom: "",
      bio: "",
    };

  // Guided onboarding notice for direct add helpers
  const addFaculty = (_data: Omit<FacultyMember, "id" | "empId">) => {
    showToast("Use Onboarding Flow", "Onboard faculty members through HOD > Onboard Faculty.", "info");
  };
  const updateFaculty = (id: string, data: Partial<FacultyMember>) => {
    setFacultyList((prev) => prev.map((f) => (f.id === id ? { ...f, ...data } : f)));
  };
  const deleteFaculty = (_id: string) => {
    showToast("Soft Deactivate Only", "Use Faculty Onboarding list to deactivate accounts.", "info");
  };
  const addStudent = (_data: Omit<StudentRecord, "id">) => {
    showToast("Use Onboarding Flow", "Onboard students through Faculty > Onboard Students.", "info");
  };
  const updateStudent = (id: string, data: Partial<StudentRecord>) => {
    setStudentList((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)));
  };
  const deleteStudent = (_id: string) => {
    showToast("Soft Deactivate Only", "Use Student Onboarding list to deactivate accounts.", "info");
  };

  const markAttendance = (studentId: string, status: "Present" | "Absent" | "Late" | "On Duty") => {
    setAttendanceRecords((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAllAttendance = (status: "Present" | "Absent" | "Late" | "On Duty") => {
    const updated: Record<string, "Present" | "Absent" | "Late" | "On Duty"> = {};
    studentList.forEach((s) => {
      updated[s.id] = status;
    });
    setAttendanceRecords(updated);
    showToast("Attendance Marked", `Marked all ${studentList.length} students as ${status}.`);
  };

  const addTimetableSlot = (slot: Omit<TimetableEntry, "id">) => {
    const conflict = timetable.find(
      (t) => t.day === slot.day && t.period === slot.period && t.facultyName === slot.facultyName
    );
    if (conflict) {
      return {
        success: false,
        conflict: `Conflict: ${slot.facultyName} is already scheduled in Room ${conflict.room}.`,
      };
    }
    const newSlot: TimetableEntry = { ...slot, id: `tt-${Date.now()}` };
    setTimetable((prev) => [...prev, newSlot]);
    return { success: true };
  };

  const deleteTimetableSlot = (id: string) => {
    setTimetable((prev) => prev.filter((t) => t.id !== id));
  };

  const addSubject = (sub: Omit<SubjectCourse, "id">) => {
    setSubjects((prev) => [...prev, { ...sub, id: `sub-${Date.now()}` }]);
  };

  const applyLeave = async (data: Omit<LeaveItem, "id" | "appliedDate" | "status">) => {
    try {
      const res = await fetch("/api/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leaveType: data.leaveType,
          startDate: data.startDate,
          endDate: data.endDate,
          reason: data.reason,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast("Leave Error", json.error || "Could not submit leave request.", "error");
        return;
      }
      showToast("Leave Submitted", "Your leave application has been queued for review.");
      await refreshWorkspace();
    } catch {
      showToast("Error", "Network error submitting leave request.", "error");
    }
  };

  const updateLeaveStatus = async (
    id: string,
    status: "Approved" | "Rejected" | "Pending",
    remarks?: string
  ) => {
    try {
      const res = await fetch("/api/leaves", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, remarks }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast("Action Blocked", json.error || "Unable to update leave status.", "error");
        return;
      }
      setLeaves((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status, approverRemarks: remarks } : l))
      );
      showToast(`Leave ${status}`, `Leave request marked as ${status}.`, status === "Approved" ? "success" : "warning");
    } catch {
      showToast("Error", "Failed to update leave request.", "error");
    }
  };

  const addNotice = (notice: Omit<NoticeItem, "id" | "publishedDate">) => {
    setNotices((prev) => [
      { ...notice, id: `not-${Date.now()}`, publishedDate: new Date().toISOString().split("T")[0] },
      ...prev,
    ]);
  };

  const registerForEvent = (eventId: string) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, registrations: ev.registrations + 1 } : ev))
    );
  };

  const addProject = (proj: Omit<ProjectItem, "id">) => {
    setProjects((prev) => [{ ...proj, id: `proj-${Date.now()}` }, ...prev]);
  };

  const applyPlacement = (companyId: string) => {
    setPlacements((prev) =>
      prev.map((p) => (p.id === companyId ? { ...p, appliedCount: p.appliedCount + 1 } : p))
    );
  };

  const addStudyMaterial = (mat: Omit<StudyMaterialItem, "id" | "uploadDate">) => {
    setMaterials((prev) => [
      { ...mat, id: `mat-${Date.now()}`, uploadDate: new Date().toISOString().split("T")[0] },
      ...prev,
    ]);
  };

  const markNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const markFeePaid = (id: string) => {
    setFees((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
            ...f,
            status: "Paid",
            paidAmount: f.totalFee,
            pendingAmount: 0,
            paymentDate: new Date().toISOString().split("T")[0],
          }
          : f
      )
    );
  };

  const payStudentFee = (id: string, amount: number, paymentMethod: string) => {
    setFees((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const newPaid = f.paidAmount + amount;
        const newPending = Math.max(0, f.totalFee - newPaid);
        return {
          ...f,
          paidAmount: newPaid,
          pendingAmount: newPending,
          status: newPending === 0 ? "Paid" : "Partial",
          paymentDate: new Date().toISOString().split("T")[0],
        };
      })
    );
    showToast("Payment Recorded", `Recorded INR ${amount.toLocaleString("en-IN")} via ${paymentMethod}.`);
  };

  const grantFeeClearance = (id: string) => {
    setFees((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: "Paid", pendingAmount: 0 } : f))
    );
  };

  const disburseSalary = (id: string) => {
    setSalaries((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: "Disbursed", disbursementDate: new Date().toISOString().split("T")[0] }
          : s
      )
    );
  };

  const disburseAllDepartmentSalaries = () => {
    setSalaries((prev) =>
      prev.map((s) => ({
        ...s,
        status: "Disbursed",
        disbursementDate: new Date().toISOString().split("T")[0],
      }))
    );
  };

  const updateAdmissionStatus = (id: string, status: AdmissionApplicant["status"]) => {
    setAdmissions((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const updateWorkload = (id: string, deltaHours: number) => {
    setWorkload((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const newHours = Math.max(2, w.weeklyHours + deltaHours);
        return {
          ...w,
          weeklyHours: newHours,
          status: newHours > 18 ? "Overloaded" : newHours < 10 ? "Underloaded" : "Balanced",
        };
      })
    );
  };

  const addMentoringNote = (id: string, note: string) => {
    setMentoring((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, notes: note, lastMeetingDate: new Date().toISOString().split("T")[0] }
          : m
      )
    );
  };

  const addDocument = (doc: Omit<DocumentItem, "id" | "date">) => {
    setDocuments((prev) => [
      { ...doc, id: `doc-${Date.now()}`, date: new Date().toISOString().split("T")[0] },
      ...prev,
    ]);
  };

  const addAuditLog = (_action: string, _module: string) => {
    // Audit entries are created strictly server-side
  };

  return (
    <DepartmentContext.Provider
      value={{
        authUser,
        authScope,
        requireAuth,
        setRequireAuth,
        isSetupSession,
        refreshAuthMode,
        setSessionFromLogin,
        signOut,
        signOutAll,
        switchActiveRole,
        activePortal,
        selectPortal,
        exitPortal,
        workspaceLoading,
        workspaceError,
        refreshWorkspace,
        department,
        currentRole,
        setCurrentRole,
        currentUser,
        facultyList,
        addFaculty,
        updateFaculty,
        deleteFaculty,
        studentList,
        addStudent,
        updateStudent,
        deleteStudent,
        attendanceRecords,
        studentAttendance,
        markAttendance,
        markAllAttendance,
        timetable,
        addTimetableSlot,
        deleteTimetableSlot,
        subjects,
        addSubject,
        leaves,
        applyLeave,
        updateLeaveStatus,
        notices,
        addNotice,
        events,
        registerForEvent,
        projects,
        addProject,
        placements,
        applyPlacement,
        assignments,
        materials,
        addStudyMaterial,
        fees,
        markFeePaid,
        payStudentFee,
        grantFeeClearance,
        salaries,
        disburseSalary,
        disburseAllDepartmentSalaries,
        admissions,
        updateAdmissionStatus,
        results,
        workload,
        updateWorkload,
        mentoring,
        addMentoringNote,
        documents,
        addDocument,
        auditLogs,
        addAuditLog,
        isSearchOpen,
        setIsSearchOpen,
        notifications,
        markNotificationsAsRead,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </DepartmentContext.Provider>
  );
}

export function useDepartment() {
  const context = useContext(DepartmentContext);
  if (!context) {
    throw new Error("useDepartment must be used within a DepartmentProvider");
  }
  return context;
}
