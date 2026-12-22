"use client";

import React, { useEffect, useState } from "react";
import {
  User,
  Shield,
  Building,
  Save,
  Sun,
  Moon,
  Keyboard,
  KeyRound,
  Lock,
  SlidersHorizontal,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { FormField } from "@/components/ui/FormField";
import { Avatar } from "@/components/ui/Avatar";
import { InlineCallout } from "@/components/ui/InlineCallout";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function SettingsPage() {
  const {
    authUser,
    department,
    currentUser,
    currentRole,
    setRequireAuth,
    refreshWorkspace,
    showToast,
  } = useDepartment();

  const [activeTab, setActiveTab] = useState("profile");
  const [isDark, setIsDark] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: currentUser.name,
    email: currentUser.email,
    phone: currentUser.phone || "",
    officeRoom: currentUser.officeRoom || "",
    bio: currentUser.bio || "",
  });

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    setProfileForm({
      name: currentUser.name,
      email: currentUser.email,
      phone: currentUser.phone || "",
      officeRoom: currentUser.officeRoom || "",
      bio: currentUser.bio || "",
    });
  }, [currentUser.name, currentUser.email, currentUser.phone, currentUser.officeRoom, currentUser.bio]);

  // Password Change state
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPw, setSavingPw] = useState(false);

  // Institutional ID Formats & Security Policy (Admin Editable)
  const [sysForm, setSysForm] = useState({
    institutionName: "Navodaya Institute of Technology",
    shortName: "NIT",
    portalName: "CSE Nexus",
    collegeCode: "1NT",
    studentIdFormat: "{COLLEGE}{YY}{DEPT}{SEQ:3}",
    facultyIdFormat: "NIT-{DEPT}-F-{SEQ:3}",
    hodIdFormat: "NIT-{DEPT}-H-{SEQ:3}",
    minPasswordLength: 10,
    maxLoginAttempts: 5,
    lockoutMinutes: 15,
    emailEnabled: false,
    smtpConfigured: false,
    requireAuth: false,
    authSecretConfigured: true,
  });
  const [savingSys, setSavingSys] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setSysForm((prev) => ({
            ...prev,
            institutionName: res.data.institutionName || prev.institutionName,
            shortName: res.data.shortName || prev.shortName,
            portalName: res.data.portalName || prev.portalName,
            collegeCode: res.data.collegeCode || prev.collegeCode,
            studentIdFormat: res.data.studentIdFormat || prev.studentIdFormat,
            facultyIdFormat: res.data.facultyIdFormat || prev.facultyIdFormat,
            hodIdFormat: res.data.hodIdFormat || prev.hodIdFormat,
            minPasswordLength: res.data.minPasswordLength ?? 10,
            maxLoginAttempts: res.data.maxLoginAttempts ?? 5,
            lockoutMinutes: res.data.lockoutMinutes ?? 15,
            emailEnabled: Boolean(res.data.emailEnabled),
            smtpConfigured: Boolean(res.data.smtpConfigured),
            requireAuth: Boolean(res.data.requireAuth),
            authSecretConfigured: res.data.authSecretConfigured !== false,
          }));
        }
      })
      .catch(() => { });
  }, []);

  const toggleTheme = (nextDark: boolean) => {
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("csex-theme", nextDark ? "dark" : "light");
    } catch { }
    showToast("Appearance Updated", nextDark ? "Dark mode enabled." : "Light mode enabled.");
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pwForm),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Password Error", json?.error || "Could not update password.", "error");
        return;
      }
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showToast("Password Changed", "Password updated and all other sessions signed out.");
    } catch {
      showToast("Network Error", "Failed to update password.", "error");
    } finally {
      setSavingPw(false);
    }
  };

  const handleSaveSystemSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSys(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sysForm),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Update Failed", json?.error || "Could not save configuration.", "error");
        return;
      }
      setRequireAuth(Boolean(sysForm.requireAuth));
      await refreshWorkspace();
      showToast("Settings Saved", "Institutional ID formats and security policy updated.");
    } catch {
      showToast("Network Error", "Could not save institutional configuration.", "error");
    } finally {
      setSavingSys(false);
    }
  };

  const formatPreview = (tpl: string) =>
    tpl
      .replace(/\{COLLEGE\}/g, sysForm.collegeCode.toUpperCase() || "1NT")
      .replace(/\{YY\}/g, "26")
      .replace(/\{YYYY\}/g, "2026")
      .replace(/\{DEPT\}/g, "CSE")
      .replace(/\{SEQ(?::(\d+))?\}/g, (_m, w) => "1".padStart(w ? parseInt(w, 10) : 3, "0"));

  const tabItems = [
    { id: "profile", label: "My Profile", icon: User },
    { id: "security", label: "Password & Security", icon: KeyRound },
    { id: "appearance", label: "Theme & Shortcuts", icon: Keyboard },
    ...(authUser?.activeRole === "ADMIN"
      ? [{ id: "id-formats", label: "ID Formats & Policy", icon: SlidersHorizontal }]
      : []),
    { id: "department", label: "Institution & Scope", icon: Building },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "System" }, { label: "Settings & Profile" }]}
          title="System Settings & Account"
          subtitle="Manage your institutional identity, password security, theme preferences, and ID format policies."
          meta={<Badge variant="brand">{currentRole}</Badge>}
        />
      </StaggerItem>

      <StaggerItem>
        <Tabs
          items={tabItems}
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
                <p className="text-xs font-mono text-neutral-500">{currentUser.loginId}</p>
                <span className="inline-block mt-1 text-[11px] font-semibold text-brand-700">
                  {currentUser.role}
                </span>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <FormField label="Full Name">
                  <input
                    type="text"
                    disabled
                    value={profileForm.name}
                    className="w-full h-9 px-3 border border-neutral-200 rounded-[8px] text-xs bg-surface-subtle text-neutral-700 cursor-not-allowed"
                  />
                </FormField>

                <FormField label="Registered Email">
                  <input
                    type="email"
                    disabled
                    value={profileForm.email}
                    className="w-full h-9 px-3 border border-neutral-200 rounded-[8px] text-xs bg-surface-subtle text-neutral-700 cursor-not-allowed"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <FormField label="Contact Phone">
                  <input
                    type="text"
                    disabled
                    value={profileForm.phone || "Not recorded"}
                    className="w-full h-9 px-3 border border-neutral-200 rounded-[8px] text-xs bg-surface-subtle text-neutral-700 tabular-nums cursor-not-allowed"
                  />
                </FormField>

                <FormField label="Office / Room">
                  <input
                    type="text"
                    disabled
                    value={profileForm.officeRoom || "Unassigned"}
                    className="w-full h-9 px-3 border border-neutral-200 rounded-[8px] text-xs bg-surface-subtle text-neutral-700 cursor-not-allowed"
                  />
                </FormField>
              </div>

              <InlineCallout
                severity="info"
                title="Directory records are managed hierarchically"
                description="Official details such as name, email, phone, and department assignment are updated by your onboarding authority to keep institutional records consistent."
              />
            </div>
          </div>
        </StaggerItem>
      )}

      {activeTab === "security" && (
        <StaggerItem>
          <div className="bento-card p-6 bg-surface max-w-xl space-y-4 text-xs">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">Change Account Password</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Rotating your password immediately terminates active sessions on all other devices.
              </p>
            </div>

            <form onSubmit={handleSavePassword} className="space-y-3.5">
              <FormField label="Current Password" required>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
                />
              </FormField>
              <FormField label="New Password" required hint={`Minimum ${sysForm.minPasswordLength} chars with upper, lower, digit, and symbol`}>
                <input
                  type="password"
                  required
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
                />
              </FormField>
              <FormField label="Confirm New Password" required>
                <input
                  type="password"
                  required
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
                />
              </FormField>
              <div className="pt-2 flex justify-end">
                <Button type="submit" variant="primary" size="sm" loading={savingPw} icon={Lock}>
                  {savingPw ? "Updating..." : "Update Password"}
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
                  Switch between light and dark color schemes.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => toggleTheme(false)}
                  className={`p-4 rounded-[12px] border text-left space-y-2 transition-all duration-150 ${!isDark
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
                  className={`p-4 rounded-[12px] border text-left space-y-2 transition-all duration-150 ${isDark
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
                  Press <kbd className="font-mono px-1.5 py-0.5 rounded bg-surface-subtle border border-border-subtle">?</kbd> anywhere to inspect shortcuts.
                </p>
              </div>
              <div className="divide-y divide-border-subtle text-xs">
                {[
                  ["Cmd/Ctrl + K", "Global Command Palette"],
                  ["g then d", "Dashboard"],
                  ["g then a", "Attendance"],
                  ["g then t", "Timetable"],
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

      {activeTab === "id-formats" && authUser?.activeRole === "ADMIN" && (
        <StaggerItem>
          <form onSubmit={handleSaveSystemSettings} className="bento-card p-6 bg-surface max-w-3xl space-y-5 text-xs">
            <div className="flex items-start justify-between border-b border-border-subtle pb-4">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900">
                  Institutional ID Generation &amp; Security Policy
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Tokens: <code className="font-mono">{"{COLLEGE}"}</code>,{" "}
                  <code className="font-mono">{"{YY}"}</code>,{" "}
                  <code className="font-mono">{"{DEPT}"}</code>,{" "}
                  <code className="font-mono">{"{SEQ:3}"}</code>
                </p>
              </div>
              <Shield className="w-4 h-4 text-brand-700" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label="Institution Name">
                <input
                  type="text"
                  value={sysForm.institutionName}
                  onChange={(e) => setSysForm({ ...sysForm, institutionName: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
                />
              </FormField>
              <FormField label="College Code" hint="Used in USN generation">
                <input
                  type="text"
                  value={sysForm.collegeCode}
                  onChange={(e) => setSysForm({ ...sysForm, collegeCode: e.target.value.toUpperCase() })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
                />
              </FormField>
              <FormField label="Short Name">
                <input
                  type="text"
                  value={sysForm.shortName}
                  onChange={(e) => setSysForm({ ...sysForm, shortName: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label="Student ID Template" hint={`Preview: ${formatPreview(sysForm.studentIdFormat)}`}>
                <input
                  type="text"
                  value={sysForm.studentIdFormat}
                  onChange={(e) => setSysForm({ ...sysForm, studentIdFormat: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
                />
              </FormField>
              <FormField label="Faculty ID Template" hint={`Preview: ${formatPreview(sysForm.facultyIdFormat)}`}>
                <input
                  type="text"
                  value={sysForm.facultyIdFormat}
                  onChange={(e) => setSysForm({ ...sysForm, facultyIdFormat: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
                />
              </FormField>
              <FormField label="HOD ID Template" hint={`Preview: ${formatPreview(sysForm.hodIdFormat)}`}>
                <input
                  type="text"
                  value={sysForm.hodIdFormat}
                  onChange={(e) => setSysForm({ ...sysForm, hodIdFormat: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label="Min Password Length">
                <input
                  type="number"
                  min={8}
                  max={32}
                  value={sysForm.minPasswordLength}
                  onChange={(e) => setSysForm({ ...sysForm, minPasswordLength: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
                />
              </FormField>
              <FormField label="Lockout After Failures">
                <input
                  type="number"
                  min={3}
                  max={15}
                  value={sysForm.maxLoginAttempts}
                  onChange={(e) => setSysForm({ ...sysForm, maxLoginAttempts: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
                />
              </FormField>
              <FormField label="Lockout Duration (Mins)">
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={sysForm.lockoutMinutes}
                  onChange={(e) => setSysForm({ ...sysForm, lockoutMinutes: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
                />
              </FormField>
            </div>

            <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-neutral-900">Enforce Regular Login Authentication</p>
                <p className="text-[11px] text-neutral-500">
                  {sysForm.requireAuth
                    ? "Enabled — selecting any portal requires Login ID and password."
                    : sysForm.authSecretConfigured
                      ? "Disabled (Setup Mode) — Direct Entry allowed for initial onboarding. Turn on once credentials are issued."
                      : "Set a 32+ char AUTH_SECRET env variable in Vercel before enabling regular login enforcement."}
                </p>
              </div>
              <input
                type="checkbox"
                checked={sysForm.requireAuth}
                disabled={!sysForm.authSecretConfigured && !sysForm.requireAuth}
                onChange={(e) => setSysForm({ ...sysForm, requireAuth: e.target.checked })}
                className="w-4 h-4 accent-brand-700"
              />
            </div>

            <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-neutral-900">Credential Email Delivery</p>
                <p className="text-[11px] text-neutral-500">
                  {sysForm.smtpConfigured
                    ? "Email provider env configured — opt-in email dispatch available."
                    : "Email provider env not configured — onboarding uses printable credential slips."}
                </p>
              </div>
              <input
                type="checkbox"
                checked={sysForm.emailEnabled}
                disabled={!sysForm.smtpConfigured}
                onChange={(e) => setSysForm({ ...sysForm, emailEnabled: e.target.checked })}
                className="w-4 h-4 accent-brand-700"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="sm" loading={savingSys} icon={Save}>
                {savingSys ? "Saving..." : "Save ID Format & Policy"}
              </Button>
            </div>
          </form>
        </StaggerItem>
      )}

      {activeTab === "department" && (
        <StaggerItem>
          <div className="bento-card p-6 bg-surface max-w-2xl space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-neutral-900">
              Institution &amp; Academic Scope
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <span className="overline-label text-neutral-500">Department</span>
                <p className="font-semibold text-neutral-900 text-xs mt-1">{department.name}</p>
              </div>
              <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <span className="overline-label text-neutral-500">Academic Session</span>
                <p className="font-semibold text-neutral-900 text-xs mt-1">
                  {department.academicYear} ({department.currentSemester})
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle">
              <span className="overline-label text-neutral-500">Location</span>
              <p className="font-semibold text-neutral-900 text-xs mt-1">{department.building}</p>
            </div>
          </div>
        </StaggerItem>
      )}
    </StaggerGroup>
  );
}
