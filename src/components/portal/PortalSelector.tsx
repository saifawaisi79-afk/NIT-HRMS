"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  Terminal,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { StatusDot } from "@/components/ui/StatusDot";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { MOTION_TRANSITIONS } from "@/lib/motion";
import { roleToPortal, type PortalType } from "@/lib/roles";

interface PortalDefinition {
  portal: PortalType;
  title: string;
  tag: string;
  description: string;
  icon: LucideIcon;
}

const PORTAL_CARDS: PortalDefinition[] = [
  {
    portal: "Student",
    title: "Student Portal",
    tag: "Self-Service",
    description: "Attendance calculator, timetable, assignments, grades & fee dues",
    icon: GraduationCap,
  },
  {
    portal: "Faculty",
    title: "Faculty Portal",
    tag: "Academic & Teaching",
    description: "Attendance marking, CIE evaluation, mentoring & student onboarding",
    icon: UserCheck,
  },
  {
    portal: "HOD",
    title: "HOD Portal",
    tag: "Department Head",
    description: "Department approvals, faculty onboarding, workload matrix & NAAC reports",
    icon: ShieldCheck,
  },
  {
    portal: "Administration",
    title: "Administration Portal",
    tag: "Dean Office & Registrar",
    description: "Department masters, HOD onboarding, admissions, payroll & fee ledger",
    icon: Building2,
  },
];

const IT_PORTAL_META: PortalDefinition = {
  portal: "IT",
  title: "IT Infrastructure Console",
  tag: "Platform & Security",
  description: "Live database telemetry, active sessions, lockouts & security audit trail",
  icon: Terminal,
};

const pillars = [
  {
    index: "01",
    title: "Live Attendance & Cutoff Math",
    desc: "16-week session tracking with real-time per-subject skip/recovery projections against the 75% AICTE mandate.",
  },
  {
    index: "02",
    title: "Integrated Academic Ledger",
    desc: "Timetables, CIE internal marks, lab evaluations, study repositories, and print-ready transcripts unified per subject.",
  },
  {
    index: "03",
    title: "Institutional Governance",
    desc: "Role-isolated operations for hierarchical onboarding, faculty payroll, B.Tech admissions, fee receipts, and audit trails.",
  },
];

export default function PortalSelector() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { requireAuth, refreshAuthMode, setSessionFromLogin, showToast } = useDepartment();

  const [selectedPortal, setSelectedPortal] = useState<PortalType | null>(null);
  const [credentialModeInSetup, setCredentialModeInSetup] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [enteringPortal, setEnteringPortal] = useState<PortalType | null>(null);
  const [dbWarning, setDbWarning] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeError, setShakeError] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [statusTime, setStatusTime] = useState("10:00");

  useEffect(() => {
    void refreshAuthMode();
    fetch("/api/system/auth-mode", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j?.success && j.data && j.data.dbConnected === false && j.data.dbError) {
          setDbWarning(j.data.dbError);
        }
      })
      .catch(() => {});
    setIsDark(document.documentElement.classList.contains("dark"));
    const updateClock = () => {
      setStatusTime(
        new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      );
    };
    updateClock();
    const tick = setInterval(updateClock, 60000);
    return () => clearInterval(tick);
  }, [refreshAuthMode]);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    setIsDark(next);
    try {
      localStorage.setItem("csex-theme", next ? "dark" : "light");
    } catch {}
  };

  const selectedMeta =
    selectedPortal === "IT"
      ? IT_PORTAL_META
      : PORTAL_CARDS.find((p) => p.portal === selectedPortal) || null;

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setShakeError(true);
    setTimeout(() => setShakeError(false), 350);
  };

  const executeDirectEntry = async (portal: PortalType) => {
    setEnteringPortal(portal);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/direct-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portal }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        if (res.status === 403 && json?.code === "AUTH_REQUIRED") {
          await refreshAuthMode();
          setSelectedPortal(portal);
          triggerError(
            json?.error || "Authentication enforcement is active. Sign in with your Login ID and password."
          );
          return;
        }
        triggerError(
          json?.error || "Could not enter setup workspace. Check database connection settings."
        );
        return;
      }

      const { user, scope } = json.data;
      setSessionFromLogin(
        {
          id: user.id,
          loginId: user.loginId,
          name: user.name,
          email: user.email,
          phone: user.phone || "",
          role: user.role,
          roles: user.roles,
          activeRole: user.activeRole,
          portal: roleToPortal(user.activeRole),
          mustChangePassword: false,
          avatarUrl: user.avatarUrl || "",
          officeRoom: user.officeRoom || "",
          bio: user.bio || "",
        },
        scope || null,
        true
      );

      showToast(
        `${portal} Portal`,
        "Entered in setup mode. Enforce regular authentication in Settings once users are onboarded.",
        "info"
      );
      router.push("/");
      router.refresh();
    } catch {
      triggerError("Network error entering workspace.");
    } finally {
      setEnteringPortal(null);
    }
  };

  const handlePortalClick = (portal: PortalType) => {
    // In Setup Mode (before locking), clicking a portal enters directly in 1 click
    // unless the user toggled "Sign in with credentials" to test issued accounts.
    if (!requireAuth && !credentialModeInSetup) {
      void executeDirectEntry(portal);
      return;
    }

    // Regular Auth Mode (or explicit credential login): open portal-scoped Login Form
    setSelectedPortal(portal);
    setErrorMsg(null);
    setPassword("");
  };

  const handleBackToPortals = () => {
    setSelectedPortal(null);
    setErrorMsg(null);
    setIdentifier("");
    setPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPortal) return;

    if (!identifier.trim() || !password) {
      triggerError("Enter your Login ID (or email) and password.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          portal: selectedPortal,
        }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        triggerError(
          json?.error || "Invalid login credentials or access temporarily locked."
        );
        return;
      }

      const d = json.data;
      setSessionFromLogin(
        {
          id: d.id,
          loginId: d.loginId,
          name: d.name,
          email: d.email,
          phone: "",
          role: d.role,
          roles: d.roles,
          activeRole: d.activeRole,
          portal: roleToPortal(d.activeRole),
          mustChangePassword: d.mustChangePassword,
          avatarUrl: "",
          officeRoom: "",
          bio: "",
        },
        null,
        false
      );

      if (d.mustChangePassword) {
        showToast(
          "Password Update Required",
          "Set a personal password to activate your account.",
          "info"
        );
        router.push("/change-password");
      } else {
        showToast("Signed In", `Welcome, ${d.name}.`, "success");
        const nextParam =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("next")
            : null;
        router.push(nextParam && nextParam.startsWith("/") ? nextParam : "/");
      }
      router.refresh();
    } catch {
      triggerError("Network error connecting to authentication service.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-page text-neutral-900 relative overflow-hidden hero-mesh hero-grain flex flex-col justify-between">
      {/* Top Institutional Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[8px] bg-brand-cta text-white flex items-center justify-center font-serif font-semibold text-base shadow-card">
            N
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900 tracking-tight">CSE Nexus</p>
            <p className="text-[11px] text-neutral-500">
              Institutional Academic &amp; HRMS Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <StatusDot
            label={requireAuth ? "Authentication Enforced" : "Setup Mode · Direct Entry"}
            variant={requireAuth ? "success" : "warning"}
            className="hidden sm:inline-flex"
          />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="w-9 h-9 rounded-[6px] bg-surface shadow-card flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4 text-accent-600" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Subtle Institutional Notice Strip */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 my-2">
        <div className="rounded-[10px] bg-surface/80 backdrop-blur-sm px-3.5 py-2 shadow-card flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-700 shrink-0" strokeWidth={1.75} />
            <span className="font-mono text-[10px] uppercase tracking-wider text-brand-700 font-semibold shrink-0">
              {requireAuth ? "Access Notice" : "Setup Mode"}
            </span>
            <span className="text-neutral-300 shrink-0">|</span>
            <p className="text-neutral-700 truncate">
              {requireAuth
                ? "Select your portal below and sign in with your institutional Login ID or email address."
                : "Direct Entry is enabled for initial onboarding. Click any portal to enter, generate credentials, then enforce login in Settings."}
            </p>
          </div>
          <span className="font-mono text-[11px] text-neutral-400 tabular-nums shrink-0">
            {statusTime} IST
          </span>
        </div>
      </div>

      {/* Main Split Editorial Entrance */}
      <section className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center flex-1">
        {/* Left: Editorial Copy & Typographic Metrics */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.08em] text-accent-700">
            <span className="w-5 h-[1.5px] bg-accent-500" />
            <span>Department of Computer Science &amp; Engineering</span>
          </div>

          <h1 className="hero-title text-neutral-900">
            Academic operations,{" "}
            <span className="italic text-brand-700">calmly structured</span> for campus.
          </h1>

          <p className="text-sm sm:text-[15px] text-neutral-600 leading-relaxed max-w-lg">
            One institutional workspace uniting student attendance projections, faculty schedules,
            internal assessments, leave workflows, and fee governance—crafted for desktop clarity
            and everyday phone access.
          </p>

          {/* Architectural Typographic Rule Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-border-subtle">
            <div>
              <p className="text-2xl font-serif font-medium text-neutral-900 tabular-nums">5</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Role Portals</p>
            </div>
            <div>
              <p className="text-2xl font-serif font-medium text-neutral-900 tabular-nums">26</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Academic Modules</p>
            </div>
            <div>
              <p className="text-2xl font-serif font-medium text-neutral-900 tabular-nums">75.0%</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">AICTE Benchmark</p>
            </div>
            <div>
              <p className="text-2xl font-serif font-medium text-neutral-900 tabular-nums">24/7</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Ledger Access</p>
            </div>
          </div>

          {/* Feature Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {pillars.map((p) => (
              <div key={p.index} className="space-y-1">
                <span className="font-mono text-[10px] font-semibold text-brand-700 tracking-wider">
                  {p.index}
                </span>
                <p className="text-xs font-semibold text-neutral-900">{p.title}</p>
                <p className="text-[11px] text-neutral-500 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Portal Selector (Direct Entry in Setup Mode; Portal Cards -> Login Form when Enforced) */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <motion.div
            animate={
              shakeError && !prefersReduced
                ? { x: [-6, 6, -4, 4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.28 }}
            className="w-full max-w-[480px] rounded-[18px] bg-surface shadow-bento border border-border-subtle p-5 sm:p-7"
          >
            <AnimatePresence mode="wait" initial={false}>
              {!selectedMeta ? (
                <motion.div
                  key="portal-cards"
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={MOTION_TRANSITIONS.fastEnter}
                  className="space-y-4"
                >
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-border-subtle">
                    <div>
                      <span className="overline-label">Workspace Access</span>
                      <h2 className="font-serif text-2xl font-medium text-neutral-900 mt-0.5">
                        Select Portal
                      </h2>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {requireAuth || credentialModeInSetup
                          ? "Click your role portal to sign in with Login ID & password"
                          : "Choose an active role context for immediate workspace entry"}
                      </p>
                    </div>
                    <Badge
                      variant={requireAuth || credentialModeInSetup ? "brand" : "warning"}
                      size="sm"
                    >
                      {requireAuth
                        ? "Login Required"
                        : credentialModeInSetup
                          ? "Credential Test"
                          : "Direct Entry"}
                    </Badge>
                  </div>

                  {dbWarning && !errorMsg && (
                    <div
                      role="status"
                      className="p-3 rounded-[10px] bg-warning-bg border border-warning-border text-warning text-xs font-medium leading-relaxed"
                    >
                      {dbWarning}
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3 rounded-[10px] bg-danger-bg border border-danger-border text-danger text-xs font-medium"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {PORTAL_CARDS.map((card) => {
                      const Icon = card.icon;
                      const isBusy = enteringPortal === card.portal;
                      return (
                        <button
                          key={card.portal}
                          type="button"
                          disabled={enteringPortal !== null}
                          onClick={() => handlePortalClick(card.portal)}
                          data-portal-card={card.portal}
                          className="w-full text-left p-3.5 rounded-[12px] bg-surface-subtle hover:bg-brand-50/45 border border-border-subtle hover:border-brand-300 transition-all duration-150 flex items-center justify-between gap-3 group focus-visible:outline-none focus-ring active:scale-[0.99] disabled:opacity-60"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-[8px] bg-surface border border-border-subtle flex items-center justify-center text-neutral-600 group-hover:text-brand-700 group-hover:border-brand-200 transition-colors shrink-0 mt-0.5">
                              <Icon className="w-4 h-4" strokeWidth={1.65} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[13px] font-semibold text-neutral-900 group-hover:text-brand-800 transition-colors">
                                  {card.title}
                                </span>
                                <span className="text-[11px] font-medium text-neutral-500">
                                  {card.tag}
                                </span>
                              </div>
                              <p className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                                {isBusy ? "Opening workspace..." : card.description}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="w-4 h-4 text-neutral-400 group-hover:text-brand-700 group-hover:translate-x-0.5 transition-all shrink-0"
                            strokeWidth={1.75}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-border-subtle space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={enteringPortal !== null}
                        onClick={() => handlePortalClick("IT")}
                        data-portal-card="IT"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 hover:text-brand-700 transition-colors focus-visible:outline-none focus-ring rounded-[6px] py-1 px-1.5 -ml-1.5 disabled:opacity-60"
                      >
                        <Terminal className="w-3.5 h-3.5 text-neutral-500" />
                        <span>
                          {enteringPortal === "IT"
                            ? "Opening IT Console..."
                            : "IT Infrastructure Console"}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
                        {statusTime} IST
                      </span>
                    </div>

                    {!requireAuth && (
                      <div className="flex items-center justify-between pt-2 border-t border-border-subtle/70 text-[11px]">
                        <span className="text-neutral-500">
                          {credentialModeInSetup
                            ? "Selecting a portal will prompt for Login ID & password"
                            : "Setup Mode: 1-click portal entry active"}
                        </span>
                        <button
                          type="button"
                          data-testid="toggle-credential-mode"
                          onClick={() => {
                            setCredentialModeInSetup((v) => !v);
                            setErrorMsg(null);
                          }}
                          className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline focus-visible:outline-none focus-ring rounded px-1"
                        >
                          <KeyRound className="w-3 h-3" />
                          <span>
                            {credentialModeInSetup ? "Use Direct Entry" : "Test Credential Sign-In"}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`portal-login-${selectedMeta.portal}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={MOTION_TRANSITIONS.fastEnter}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-subtle">
                    <button
                      type="button"
                      onClick={handleBackToPortals}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 transition-colors focus-visible:outline-none focus-ring rounded-[6px] py-1 px-1.5 -ml-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All Portals</span>
                    </button>

                    <span className="font-mono text-[11px] text-brand-700 bg-brand-50 px-2 py-1 rounded-[5px] flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      {selectedMeta.tag}
                    </span>
                  </div>

                  <div>
                    <span className="overline-label">Portal Sign In</span>
                    <h2 className="font-serif text-2xl font-medium text-neutral-900 mt-0.5">
                      {selectedMeta.title}
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Sign in with your institutional Login ID or registered email address
                    </p>
                  </div>

                  {dbWarning && !errorMsg && (
                    <div
                      role="status"
                      className="p-3 rounded-[10px] bg-warning-bg border border-warning-border text-warning text-xs font-medium leading-relaxed"
                    >
                      {dbWarning}
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3 rounded-[10px] bg-danger-bg border border-danger-border text-danger text-xs font-medium"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="login-identifier"
                        className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600"
                      >
                        Login ID or Email
                      </label>
                      <div className="relative">
                        <UserCheck className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="login-identifier"
                          name="identifier"
                          type="text"
                          autoFocus
                          autoComplete="username"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="Login ID or email address"
                          className="w-full h-10 pl-9 pr-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="login-password"
                          className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600"
                        >
                          Password
                        </label>
                        <Link
                          href="/forgot-password"
                          className="text-[11px] text-brand-700 hover:underline font-medium"
                        >
                          Forgot password?
                        </Link>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="login-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full h-10 pl-9 pr-10 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 rounded focus-visible:outline-none focus-ring"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      className="w-full h-10 justify-center text-xs"
                      loading={submitting}
                    >
                      <span>
                        {submitting ? "Signing in..." : `Sign In to ${selectedMeta.title}`}
                      </span>
                      {!submitting && <ArrowRight className="w-3.5 h-3.5 ml-1" />}
                    </Button>
                  </form>

                  <div className="pt-3 border-t border-border-subtle text-[11px] text-neutral-500">
                    First-time accounts are prompted to set a personal password before workspace entry.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Bottom Institutional Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3 text-[11px] text-neutral-500">
        <span>CSE Nexus · Institutional Campus Platform</span>
        <div className="flex items-center gap-4">
          <StatusDot
            label={requireAuth ? "Session Auth" : "Setup Direct Entry"}
            variant={requireAuth ? "success" : "warning"}
          />
          <StatusDot label="MongoDB Atlas" variant="success" />
        </div>
      </footer>
    </div>
  );
}
