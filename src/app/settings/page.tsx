"use client";

import React, { useEffect, useState } from "react";
import { User, Shield, Bell, Building, Save, Check, Minus, Sun, Moon, Keyboard } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { FormField } from "@/components/ui/FormField";
import { Avatar } from "@/components/ui/Avatar";
import { Switch } from "@/components/ui/Input";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function SettingsPage() {
  const { department, currentUser, currentRole, showToast } = useDepartment();

  const [activeTab, setActiveTab] = useState("profile");
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = (nextDark: boolean) => {
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("csex-theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage failures
    }
    showToast("Appearance Updated", nextDark ? "Dark mode enabled." : "Light mode enabled.");
  };

  const [profileForm, setProfileForm] = useState({
    name: currentUser.name,
    email: currentUser.email,
    phone: "+91 98450 12345",
    officeRoom: "CS-301 (Visvesvaraya Block)",
    bio: "Navodaya Institute of Technology CSE Portal account for academic workflows, attendance tracking, and departmental coordination.",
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
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "System" }, { label: "Settings & Profile" }]}
          title="System Settings & My Profile"
          subtitle="Manage academic profile details, theme appearance, notification alerts, and role permissions."
          meta={<Badge variant="brand">{currentRole} Portal</Badge>}
        />
      </StaggerItem>

      <StaggerItem>
        <Tabs
          items={[
            { id: "profile", label: "My Profile", icon: User },
            { id: "appearance", label: "Theme & Shortcuts", icon: Keyboard },
            { id: "notifications", label: "Notifications", icon: Bell },
            { id: "permissions", label: "Permissions Matrix", icon: Shield },
            { id: "department", label: "Department", icon: Building },
          ]}
          activeId={activeTab}
          onChange={setActiveTab}
          variant="underline"
          layoutId="settings-tabs"
        />
      </StaggerItem>

      {activeTab === "profile" && (
        <StaggerItem>
          <div className="bento-card p-6 bg-surface max-w-2xl space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-border-subtle">
              <Avatar
                src={currentUser.avatar}
                name={profileForm.name}
                size="xl"
                shape="circle"
                tone="brand"
              />
              <div>
                <h3 className="text-base font-serif font-medium text-neutral-900">
                  {profileForm.name}
                </h3>
                <p className="text-xs text-neutral-500">{currentUser.designation}</p>
                <span className="inline-block mt-1 text-[11px] font-semibold text-brand-700">
                  Portal Role: {currentRole}
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <FormField label="Full Name">
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                  />
                </FormField>

                <FormField label="Email Address" hint="Managed by NIT Identity Directory">
                  <input
                    type="email"
                    disabled
                    value={profileForm.email}
                    className="w-full h-9 px-3 border border-neutral-200 rounded-[8px] text-xs bg-surface-subtle text-neutral-500 cursor-not-allowed"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <FormField label="Contact Phone">
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface tabular-nums outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                  />
                </FormField>

                <FormField label="Office / Classroom Wing">
                  <input
                    type="text"
                    value={profileForm.officeRoom}
                    onChange={(e) => setProfileForm({ ...profileForm, officeRoom: e.target.value })}
                    className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                  />
                </FormField>
              </div>

              <FormField label="Academic Profile & Biography">
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] leading-relaxed"
                />
              </FormField>

              <div className="pt-2 flex items-center justify-end">
                <Button variant="primary" size="sm" type="submit" icon={Save}>
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </div>
        </StaggerItem>
      )}

      {activeTab === "appearance" && (
        <StaggerItem>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 max-w-4xl">
            <div className="bento-card p-6 bg-surface space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900">Theme Mode</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Switch between warm alabaster editorial light and deep pine charcoal dark mode.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => toggleTheme(false)}
                  className={`p-4 rounded-[12px] border text-left space-y-2 transition-all duration-150 active:scale-[0.98] hover:shadow-card ${!isDark
                    ? "border-brand-600 bg-brand-50/70 text-brand-800"
                    : "border-border-subtle bg-surface-subtle text-neutral-700 hover:bg-row-hover"
                    }`}
                >
                  <Sun className="w-4 h-4" />
                  <p className="text-xs font-semibold">Editorial Light</p>
                </button>
                <button
                  type="button"
                  onClick={() => toggleTheme(true)}
                  className={`p-4 rounded-[12px] border text-left space-y-2 transition-all duration-150 active:scale-[0.98] hover:shadow-card ${isDark
                    ? "border-brand-600 bg-brand-50/70 text-brand-800"
                    : "border-border-subtle bg-surface-subtle text-neutral-700 hover:bg-row-hover"
                    }`}
                >
                  <Moon className="w-4 h-4" />
                  <p className="text-xs font-semibold">Deep Pine Dark</p>
                </button>
              </div>
            </div>

            <div className="bento-card p-6 bg-surface space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900">Keyboard Chords</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Press <kbd className="font-mono px-1.5 py-0.5 rounded bg-surface-subtle border border-border-subtle">?</kbd> anywhere to open the shortcuts guide.
                </p>
              </div>
              <div className="divide-y divide-border-subtle text-xs">
                {[
                  ["⌘K / Ctrl+K", "Global Command Palette"],
                  ["g then d", "Dashboard"],
                  ["g then a", "Attendance"],
                  ["g then t", "Timetable"],
                  ["g then s", "Curriculum & Subjects"],
                ].map(([keys, desc]) => (
                  <div key={keys} className="py-2 flex items-center justify-between">
                    <span className="text-neutral-600">{desc}</span>
                    <kbd className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-subtle border border-border-subtle text-neutral-800">
                      {keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </StaggerItem>
      )}

      {activeTab === "notifications" && (
        <StaggerItem>
          <div className="bento-card p-6 bg-surface max-w-2xl space-y-4 text-xs">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Notification Alerts &amp; Subscriptions
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Control which broadcasts reach your institutional inbox
              </p>
            </div>

            <div className="divide-y divide-border-subtle">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-neutral-900">Email Notification Digests</p>
                  <p className="text-[11px] text-neutral-500">
                    Daily summary of department circulars and announcements
                  </p>
                </div>
                <Switch
                  checked={notifications.emailAlerts}
                  onChange={(checked) => setNotifications({ ...notifications, emailAlerts: checked })}
                  ariaLabel="Toggle email notification digests"
                />
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-neutral-900">
                    SMS / WhatsApp Emergency Broadcasts
                  </p>
                  <p className="text-[11px] text-neutral-500">
                    Urgent notifications regarding campus closures or exam changes
                  </p>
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
                  <p className="text-[11px] text-neutral-500">
                    Automated warning when student attendance drops below 75%
                  </p>
                </div>
                <Switch
                  checked={notifications.attendanceShortage}
                  onChange={(checked) =>
                    setNotifications({ ...notifications, attendanceShortage: checked })
                  }
                  ariaLabel="Toggle attendance shortage alerts"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  showToast("Preferences Saved", "Notification subscriptions updated.")
                }
              >
                Save Notification Preferences
              </Button>
            </div>
          </div>
        </StaggerItem>
      )}

      {activeTab === "permissions" && (
        <StaggerItem>
          <div className="rounded-[14px] bg-surface shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border-subtle bg-surface-subtle">
              <h3 className="text-sm font-semibold text-neutral-900">
                Role-Based Access Control (RBAC)
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Privilege matrix determining module permissions by active role
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-subtle border-b border-border-subtle text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                  <tr>
                    <th className="py-2.5 px-4">Module / Feature</th>
                    <th className="py-2.5 px-4 text-center">Super Admin</th>
                    <th className="py-2.5 px-4 text-center">HOD</th>
                    <th className="py-2.5 px-4 text-center">Faculty</th>
                    <th className="py-2.5 px-4 text-center">Student</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {permissionsMatrix.map((item, idx) => (
                    <tr key={idx} className="hover:bg-row-hover transition-colors">
                      <td className="py-2.5 px-4 font-medium text-neutral-800">{item.module}</td>
                      <td className="py-2.5 px-4 text-center">
                        <Check className="w-4 h-4 text-success mx-auto" aria-label="Permitted" />
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <Check className="w-4 h-4 text-success mx-auto" aria-label="Permitted" />
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {item.faculty ? (
                          <Check className="w-4 h-4 text-success mx-auto" aria-label="Permitted" />
                        ) : (
                          <Minus
                            className="w-3.5 h-3.5 text-neutral-300 mx-auto"
                            aria-label="Not permitted"
                          />
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {item.student ? (
                          <Check className="w-4 h-4 text-success mx-auto" aria-label="Permitted" />
                        ) : (
                          <Minus
                            className="w-3.5 h-3.5 text-neutral-300 mx-auto"
                            aria-label="Not permitted"
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </StaggerItem>
      )}

      {activeTab === "department" && (
        <StaggerItem>
          <div className="bento-card p-6 bg-surface max-w-2xl space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-neutral-900">
              Institution &amp; Academic Setup
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <span className="overline-label text-neutral-500">Department</span>
                <p className="font-semibold text-neutral-900 text-xs mt-1">{department.name}</p>
              </div>
              <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <span className="overline-label text-neutral-500">Academic Session</span>
                <p className="font-semibold text-neutral-900 text-xs mt-1">
                  {department.academicYear} (Odd Term)
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle">
              <span className="overline-label text-neutral-500">Premises</span>
              <p className="font-semibold text-neutral-900 text-xs mt-1">{department.building}</p>
            </div>
          </div>
        </StaggerItem>
      )}
    </StaggerGroup>
  );
}
