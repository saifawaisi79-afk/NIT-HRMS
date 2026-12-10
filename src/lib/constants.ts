/**
 * Single Source of Truth for Institutional Business Logic:
 * CSE Department Management System (NIT Raichur / VTU Scheme)
 */

export const BUSINESS_RULES = {
  attendance: {
    cutoff: 75.0, // AICTE / University mandatory attendance percentage
    healthy: 85.0, // Distinction threshold
    isEligibleForCIE: (rate: number): boolean => rate >= 75.0,
    getBand: (rate: number): "HEALTHY" | "WATCH" | "AT_RISK" => {
      if (rate >= 85.0) return "HEALTHY";
      if (rate >= 75.0) return "WATCH";
      return "AT_RISK";
    },
    getBandLabel: (rate: number): string => {
      if (rate >= 85.0) return "On Track (≥85%)";
      if (rate >= 75.0) return "Watch (75–84.9%)";
      return "Shortage Alert (<75%)";
    },
    getSemanticVariant: (rate: number): "success" | "warning" | "danger" => {
      if (rate >= 85.0) return "success";
      if (rate >= 75.0) return "warning";
      return "danger";
    },
  },

  grades: {
    // VTU 10-point scale grading rules
    scale: [
      { grade: "O", minMarks: 90, points: 10, label: "Outstanding" },
      { grade: "A+", minMarks: 80, points: 9, label: "Excellent" },
      { grade: "A", minMarks: 70, points: 8, label: "Very Good" },
      { grade: "B+", minMarks: 60, points: 7, label: "Good" },
      { grade: "B", minMarks: 55, points: 6, label: "Above Average" },
      { grade: "C", minMarks: 50, points: 5, label: "Average" },
      { grade: "P", minMarks: 40, points: 4, label: "Pass" },
      { grade: "F", minMarks: 0, points: 0, label: "Fail" },
    ],
    getGradeForMarks: (marks: number) => {
      for (const item of BUSINESS_RULES.grades.scale) {
        if (marks >= item.minMarks) return item;
      }
      return BUSINESS_RULES.grades.scale[BUSINESS_RULES.grades.scale.length - 1];
    },
    /**
     * Weighted SGPA Calculation:
     * SGPA = Σ(Credit × GradePoints) / Σ(Credits)
     */
    calculateSGPA: (courses: { credits: number; marks: number }[]): number => {
      if (!courses || courses.length === 0) return 0.0;
      let totalPoints = 0;
      let totalCredits = 0;
      for (const c of courses) {
        const grade = BUSINESS_RULES.grades.getGradeForMarks(c.marks);
        totalPoints += c.credits * grade.points;
        totalCredits += c.credits;
      }
      return totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0.0;
    },
    /**
     * Cumulative CGPA Calculation across semesters
     */
    calculateCGPA: (semesters: { credits: number; sgpa: number }[]): number => {
      if (!semesters || semesters.length === 0) return 0.0;
      let totalPoints = 0;
      let totalCredits = 0;
      for (const s of semesters) {
        totalPoints += s.credits * s.sgpa;
        totalCredits += s.credits;
      }
      return totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0.0;
    },
  },

  fees: {
    calculateOverdue: (dueDateString: string, pendingAmount: number) => {
      if (pendingAmount <= 0) {
        return { isOverdue: false, overdueDays: 0, label: "Cleared" };
      }
      const dueDate = new Date(dueDateString);
      const today = new Date();
      if (isNaN(dueDate.getTime())) {
        return { isOverdue: false, overdueDays: 0, label: "Pending" };
      }
      const isOverdue = today > dueDate;
      const overdueDays = isOverdue
        ? Math.max(1, Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)))
        : 0;
      return {
        isOverdue,
        overdueDays,
        label: isOverdue ? `Overdue by ${overdueDays} days` : `Due ${dueDateString}`,
      };
    },
  },

  academicCalendar: {
    getCurrentSession: (): string => {
      const today = new Date();
      const year = today.getFullYear();
      const month = today.getMonth() + 1; // 1-12
      // Academic year starts around July/August in Indian universities
      if (month >= 7) {
        return `${year}–${(year + 1).toString().slice(-2)}`;
      } else {
        return `${year - 1}–${year.toString().slice(-2)}`;
      }
    },
    getCurrentSemesterType: (): "Odd Semester" | "Even Semester" => {
      const month = new Date().getMonth() + 1;
      return month >= 7 ? "Odd Semester" : "Even Semester";
    },
    getCurrentWeekdayName: (): string => {
      const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      return days[new Date().getDay()] || "Monday";
    },
  },
};

export const {
  attendance: ATTENDANCE_RULES,
  grades: GRADE_RULES,
  fees: FEE_RULES,
  academicCalendar: CALENDAR_RULES,
} = BUSINESS_RULES;
