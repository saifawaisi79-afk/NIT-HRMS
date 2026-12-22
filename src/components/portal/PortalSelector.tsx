"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { StatusDot } from "@/components/ui/StatusDot";
import { Button } from "@/components/ui/Button";
import { MOTION_SPRINGS } from "@/lib/motion";
import { roleToPortal } from "@/lib/roles";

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
  const { setSessionFromLogin, showToast } = useDepartment();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeError, setShakeError] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [statusTime, setStatusTime] = useState("10:00");

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const updateClock = () => {
      setStatusTime(
        new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      );
    };
    updateClock();
    const tick = setInterval(updateClock, 60000);
    return () => clearInterval(tick);
  }, []);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    setIsDark(next);
    try {
      localStorage.setItem("csex-theme", next ? "dark" : "light");
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMsg("Enter your Login ID (or email) and password.");
      setShakeError(true);
      setTimeout(() => setShakeError(false), 350);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setErrorMsg(
          json?.error ||
            "Invalid login credentials or access temporarily locked."
        );
        setShakeError(true);
        setTimeout(() => setShakeError(false), 350);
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
        null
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
      setErrorMsg("Network error connecting to authentication service.");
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
            label="Authentication Enforced"
            variant="success"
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

      {/* Subtle Institutional Security Strip */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 my-2">
        <div className="rounded-[10px] bg-surface/80 backdrop-blur-sm px-3.5 py-2 shadow-card flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-700 shrink-0" strokeWidth={1.75} />
            <span className="font-mono text-[10px] uppercase tracking-wider text-brand-700 font-semibold shrink-0">
              Access Notice
            </span>
            <span className="text-neutral-300 shrink-0">|</span>
            <p className="text-neutral-700 truncate">
              Accounts are provisioned hierarchically by Administration, Department HODs, and assigned Faculty.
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
            <span>Institutional Campus Portal</span>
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
          <div className="border-y border-border-subtle py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">5</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Role Portals</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">26</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Academic Modules</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">75.0%</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">AICTE Benchmark</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">24/7</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Ledger Access</p>
            </div>
          </div>

          {/* 3 Clean Editorial Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {pillars.map((p) => (
              <div key={p.index} className="space-y-1">
                <span className="font-mono text-[11px] text-brand-700 font-semibold">{p.index}</span>
                <h3 className="text-xs font-semibold text-neutral-900">{p.title}</h3>
                <p className="text-[11px] text-neutral-500 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Elevated Authentication Panel */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <motion.div
            animate={
              shakeError && !prefersReduced
                ? { x: [-6, 6, -4, 4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.28 }}
            className="w-full max-w-[460px] rounded-[18px] bg-surface shadow-bento border border-border-subtle p-5 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-border-subtle">
              <div>
                <span className="overline-label">Workspace Access</span>
                <h2 className="font-serif text-2xl font-medium text-neutral-900 mt-0.5">
                  Sign in to Portal
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Enter your institutional Login ID or registered email address
                </p>
              </div>
              <span className="font-mono text-[11px] text-brand-700 bg-brand-50 px-2 py-1 rounded-[5px] flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Verified
              </span>
            </div>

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
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full h-10 justify-center text-xs"
                loading={submitting}
              >
                <span>{submitting ? "Signing in..." : "Sign In"}</span>
                {!submitting && <ArrowRight className="w-3.5 h-3.5 ml-1" />}
              </Button>
            </form>

            <div className="pt-3 border-t border-border-subtle space-y-1.5 text-[11px] text-neutral-500">
              <p>
                You will be routed automatically to your authorized portal dashboard after authentication.
              </p>
              <p className="font-mono text-[10px] text-neutral-400">
                First-time users are prompted to set a personal password before workspace entry.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bottom Institutional Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3 text-[11px] text-neutral-500">
        <span>CSE Nexus · Institutional Campus Platform</span>
        <div className="flex items-center gap-4">
          <StatusDot label="Session Auth" variant="success" />
          <StatusDot label="MongoDB Atlas" variant="success" />
        </div>
      </footer>
    </div>
  );
}
