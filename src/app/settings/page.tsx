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
  Check,
  Minus,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Switch } from "@/components/ui/Input";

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
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "System" }, { label: "Settings & Profile", href: "/settings" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="page-title text-neutral-900">
              System Settings &amp; Profile
            </h1>
            <Badge variant="brand">{currentRole} Portal</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Manage personal credentials, notification preferences, role permissions matrix, and department configuration
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-neutral-200 pb-2 overflow-x-auto text-xs">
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
              className={`flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-[6px] border whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "bg-brand-50 text-brand-700 border-brand-200"
                  : "border-transparent text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Profile */}
      {activeTab === "profile" && (
        <div className="p-5 rounded-[10px] bg-surface border border-neutral-200 max-w-2xl space-y-4">
          <div className="flex items-center gap-3.5 pb-4 border-b border-neutral-200">
            <Avatar
              src={currentUser.avatar}
              name={profileForm.name}
              size="xl"
              shape="circle"
              tone="brand"
            />
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">{profileForm.name}</h3>
              <p className="text-xs text-neutral-500">{currentUser.designation}</p>
              <span className="inline-block mt-1 text-[11px] font-semibold text-brand-700">
                Portal Role: {currentRole}
              </span>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 transition-colors"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={profileForm.email}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs bg-surface-subtle text-neutral-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface tabular-nums outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 transition-colors"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Office Room</label>
                <input
                  type="text"
                  value={profileForm.officeRoom}
                  onChange={(e) => setProfileForm({ ...profileForm, officeRoom: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">Academic Profile &amp; Biography</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 leading-relaxed transition-colors"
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
        <div className="p-5 rounded-[10px] bg-surface border border-neutral-200 max-w-2xl space-y-4 text-xs">
          <div>
            <h3 className="card-title text-neutral-900">Notification Alerts &amp; Subscriptions</h3>
            <p className="text-xs text-neutral-500 mt-0.5">Control which notification broadcasts reach your institutional inbox</p>
          </div>

          <div className="divide-y divide-neutral-100">
            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-neutral-900">Email Notification Digests</p>
                <p className="text-[11px] text-neutral-500">Daily summary of department circulars and announcements</p>
              </div>
              <Switch
                checked={notifications.emailAlerts}
                onChange={(checked) => setNotifications({ ...notifications, emailAlerts: checked })}
                ariaLabel="Toggle email notification digests"
              />
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-neutral-900">SMS / WhatsApp Emergency Broadcasts</p>
                <p className="text-[11px] text-neutral-500">Urgent notifications regarding campus closures or exam changes</p>
              </div>
              <Switch
                checked={notifications.smsAlerts}
                onChange={(checked) => setNotifications({ ...notifications, smsAlerts: checked })}
                ariaLabel="Toggle SMS and WhatsApp emergency broadcasts"
              />
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-neutral-900">Attendance Shortage Alerts</p>
                <p className="text-[11px] text-neutral-500">Automated notification when student attendance drops below 75%</p>
              </div>
              <Switch
                checked={notifications.attendanceShortage}
                onChange={(checked) => setNotifications({ ...notifications, attendanceShortage: checked })}
                ariaLabel="Toggle attendance shortage alerts"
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
        <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">
          <div className="p-3.5 border-b border-neutral-200 bg-surface-subtle">
            <h3 className="card-title text-neutral-900">Role-Based Access Control (RBAC)</h3>
            <p className="text-[11px] text-neutral-500">Privilege matrix determining actions by role type</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">Module / Feature</th>
                  <th className="py-2.5 px-3 text-center">Super Admin</th>
                  <th className="py-2.5 px-3 text-center">HOD</th>
                  <th className="py-2.5 px-3 text-center">Faculty</th>
                  <th className="py-2.5 px-3 text-center">Student</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {permissionsMatrix.map((item, idx) => (
                  <tr key={idx} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-2.5 px-3 font-medium text-neutral-800">{item.module}</td>
                    <td className="py-2.5 px-3 text-center">
                      <Check className="w-4 h-4 text-success mx-auto" aria-label="Permitted" />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <Check className="w-4 h-4 text-success mx-auto" aria-label="Permitted" />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {item.faculty ? (
                        <Check className="w-4 h-4 text-success mx-auto" aria-label="Permitted" />
                      ) : (
                        <Minus className="w-3.5 h-3.5 text-neutral-300 mx-auto" aria-label="Not permitted" />
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {item.student ? (
                        <Check className="w-4 h-4 text-success mx-auto" aria-label="Permitted" />
                      ) : (
                        <Minus className="w-3.5 h-3.5 text-neutral-300 mx-auto" aria-label="Not permitted" />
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
        <div className="p-5 rounded-[10px] bg-surface border border-neutral-200 max-w-2xl space-y-3 text-xs">
          <h3 className="card-title text-neutral-900">Institution &amp; Academic Setup</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-[6px] bg-surface-subtle border border-neutral-200">
              <span className="overline-label text-neutral-500">Department</span>
              <p className="font-semibold text-neutral-900 text-xs mt-1">{department.name}</p>
            </div>
            <div className="p-3 rounded-[6px] bg-surface-subtle border border-neutral-200">
              <span className="overline-label text-neutral-500">Academic Session</span>
              <p className="font-semibold text-neutral-900 text-xs mt-1">{department.academicYear} (Odd Term)</p>
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-surface-subtle border border-neutral-200">
            <span className="overline-label text-neutral-500">Premises</span>
            <p className="font-semibold text-neutral-900 text-xs mt-1">{department.building}</p>
          </div>
        </div>
      )}
    </div>
  );
}
