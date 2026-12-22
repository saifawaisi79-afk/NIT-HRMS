"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDepartment } from "@/context/DepartmentContext";
import PortalSelector from "@/components/portal/PortalSelector";
import StudentDashboard from "@/components/dashboards/StudentDashboard";
import FacultyDashboard from "@/components/dashboards/FacultyDashboard";
import HODDashboard from "@/components/dashboards/HODDashboard";
import AdminDashboard from "@/components/dashboards/AdminDashboard";
import ITDashboard from "@/components/dashboards/ITDashboard";

export default function DashboardPage() {
  const router = useRouter();
  const { authUser, activePortal } = useDepartment();

  useEffect(() => {
    if (authUser?.mustChangePassword) {
      router.replace("/change-password");
    }
  }, [authUser?.mustChangePassword, router]);

  if (!authUser || !activePortal) {
    return <PortalSelector />;
  }

  if (authUser.mustChangePassword) {
    return null;
  }

  switch (activePortal) {
    case "Student":
      return <StudentDashboard />;
    case "Faculty":
      return <FacultyDashboard />;
    case "HOD":
      return <HODDashboard />;
    case "Administration":
      return <AdminDashboard />;
    case "IT":
      return <ITDashboard />;
    default:
      return <PortalSelector />;
  }
}
