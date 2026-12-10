"use client";

import React, { useState } from "react";
import {
  Settings as SettingsIcon,
  User,
  Shield,
  Bell,
  Building,
  Key,
  CheckCircle,
  Save,
  Lock,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function SettingsPage() {
  const { department, currentUser, currentRole, showToast } = useDepartment();

  const [activeTab, setActiveTab] = useState("profile");
  const [profileForm, setProfileForm] = useState({
    name: currentUser.name,
    email: currentUser.email,
    phone: "+91 98450 12345",
    officeRoom: "CS-301 (Visvesvaraya Block)",
    bio: "Head of Computer Science & Engineering Department. Research focusing on Artificial Intelligence, Distributed Cloud Architectures, and Autonomous Systems.",
  });

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: false,
    academicNotices: true,
    attendanceShortage: true,
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Settings Saved", "Profile information updated successfully.");
  };

  const permissionsMatrix = [
    { module: "Department Dashboard & Analytics", hod: true, admin: true, faculty: true, student: true },
    { module: "Faculty Registry & Profiles", hod: true, admin: true, faculty: false, student: false },
    { module: "Student Admissions & Records", hod: true, admin: true, faculty: true, student: false },
    { module: "Lecture Attendance Marking", hod: true, admin: true, faculty: true, student: false },
    { module: "Timetable & Room Scheduling", hod: true, admin: true, faculty: false, student: false },
    { module: "Curriculum & Course Management", hod: true, admin: true, faculty: true, student: false },
    { module: "Examinations & Marks Entry", hod: true, admin: true, faculty: true, student: false },
    { module: "Leave Approval & Sanctioning", hod: true, admin: true, faculty: false, student: false },
    { module: "Publishing Circulars & Notices", hod: true, admin: true, faculty: true, student: false },
    { module: "Placement Drives & Applications", hod: true, admin: true, faculty: true, student: true },
  ];

  return (
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "System" }, { label: "Settings & Profile", href: "/settings" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              System Settings &amp; Profile
            </h1>
            <Badge variant="brand">{currentRole} Portal</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage personal credentials, notification preferences, role permissions matrix, and department configuration
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 pb-1 overflow-x-auto text-xs">
        {[
          { id: "profile", label: "My Profile", icon: User },
          { id: "notifications", label: "Notification Preferences", icon: Bell },
          { id: "permissions", label: "Role Permissions Matrix", icon: Shield },
          { id: "department", label: "Department Configuration", icon: Building },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-md transition ${
                activeTab === tab.id
                  ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Profile */}
      {activeTab === "profile" && (
        <div className="p-5 rounded-lg bg-white border border-slate-200 max-w-2xl space-y-4">
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-200">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-12 h-12 rounded-full object-cover ring-1 ring-slate-200"
            />
            <div>
              <h3 className="text-sm font-bold text-slate-900">{profileForm.name}</h3>
              <p className="text-xs text-slate-500">{currentUser.designation}</p>
              <span className="inline-block mt-0.5 text-[10px] font-semibold text-brand">
                Portal Role: {currentRole}
              </span>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={profileForm.email}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-slate-50 text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Office Room</label>
                <input
                  type="text"
                  value={profileForm.officeRoom}
                  onChange={(e) => setProfileForm({ ...profileForm, officeRoom: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Academic Profile &amp; Biography</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500 leading-relaxed"
              />
            </div>

            <div className="pt-2 flex items-center justify-end">
              <Button variant="primary" size="sm" type="submit" leftIcon={<Save className="w-3.5 h-3.5" />}>
                Save Profile Changes
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Notification Preferences */}
      {activeTab === "notifications" && (
        <div className="p-5 rounded-lg bg-white border border-slate-200 max-w-2xl space-y-4 text-xs">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Notification Alerts &amp; Subscriptions</h3>
            <p className="text-xs text-slate-500 mt-0.5">Control which notification broadcasts reach your institutional inbox</p>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="py-2.5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">Email Notification Digests</p>
                <p className="text-[11px] text-slate-500">Daily summary of department circulars and announcements</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.emailAlerts}
                onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                className="w-4 h-4 text-brand rounded"
              />
            </div>

            <div className="py-2.5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">SMS / WhatsApp Emergency Broadcasts</p>
                <p className="text-[11px] text-slate-500">Urgent notifications regarding campus closures or exam changes</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.smsAlerts}
                onChange={(e) => setNotifications({ ...notifications, smsAlerts: e.target.checked })}
                className="w-4 h-4 text-brand rounded"
              />
            </div>

            <div className="py-2.5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">Attendance Shortage Alerts</p>
                <p className="text-[11px] text-slate-500">Automated notification when student attendance drops below 75%</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.attendanceShortage}
                onChange={(e) => setNotifications({ ...notifications, attendanceShortage: e.target.checked })}
                className="w-4 h-4 text-brand rounded"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={() => showToast("Preferences Saved", "Notification subscriptions updated.")}
            >
              Save Notification Preferences
            </Button>
          </div>
        </div>
      )}

      {/* Tab 3: Permissions Matrix */}
      {activeTab === "permissions" && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-3 border-b border-slate-200 bg-slate-50">
            <h3 className="font-bold text-xs text-slate-900">Role-Based Access Control (RBAC)</h3>
            <p className="text-[11px] text-slate-500">Privilege matrix determining actions by role type</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Module / Feature</th>
                  <th className="py-2.5 px-3 text-center">Super Admin</th>
                  <th className="py-2.5 px-3 text-center">HOD</th>
                  <th className="py-2.5 px-3 text-center">Faculty</th>
                  <th className="py-2.5 px-3 text-center">Student</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {permissionsMatrix.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-medium text-slate-800">{item.module}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {item.faculty ? (
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
                      ) : (
                        <span className="inline-block w-2 h-2 rounded-full bg-slate-200" />
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {item.student ? (
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
                      ) : (
                        <span className="inline-block w-2 h-2 rounded-full bg-slate-200" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Department Configuration */}
      {activeTab === "department" && (
        <div className="p-5 rounded-lg bg-white border border-slate-200 max-w-2xl space-y-3 text-xs">
          <h3 className="font-bold text-sm text-slate-900">Institution &amp; Academic Setup</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
              <span className="text-slate-500 text-[10px] uppercase font-semibold">Department</span>
              <p className="font-bold text-slate-800 text-xs mt-0.5">{department.name}</p>
            </div>
            <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
              <span className="text-slate-500 text-[10px] uppercase font-semibold">Academic Session</span>
              <p className="font-bold text-slate-800 text-xs mt-0.5">{department.academicYear} (Odd Term)</p>
            </div>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="text-slate-500 text-[10px] uppercase font-semibold">Premises</span>
            <p className="font-semibold text-slate-800 mt-0.5">{department.building}</p>
          </div>
        </div>
      )}
    </div>
  );
}
