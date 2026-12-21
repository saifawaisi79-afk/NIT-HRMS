"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  X,
  RotateCcw,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import {
  Button,
  Badge,
  StatusDot,
  Input,
  Select,
  Switch,
  FormField,
  Modal,
  Drawer,
  ConfirmDialog,
  Tooltip,
  InlineCallout,
  Tabs,
  CountUpNumber,
  StaggerGroup,
  StaggerItem,
  InteractiveCard,
  PageHeader,
} from "@/components/ui";
import { AttendanceRadial } from "@/components/charts/AttendanceRadial";
import { useDepartment } from "@/context/DepartmentContext";
import {
  MOTION_DURATIONS_MS,
  MOTION_SPRINGS,
  MOTION_STAGGER,
  MOTION_TRANSITIONS,
} from "@/lib/motion";

const INITIAL_QUEUE = [
  { id: "q1", title: "On-Duty Leave · Dr. Priya Sharma", meta: "18–19 Sep 2026" },
  { id: "q2", title: "Medical Slip · Saif Awaisi (1NT23CS042)", meta: "CS502 Concession" },
  { id: "q3", title: "Workshop Duty · Prof. Ananya Roy", meta: "22 Sep 2026" },
];

export default function MotionPlaygroundClient() {
  const prefersReduced = useReducedMotion();
  const { showToast } = useDepartment();

  const [demoLoading, setDemoLoading] = useState(false);
  const [asyncResult, setAsyncResult] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [fieldVal, setFieldVal] = useState("1NT23CS042");
  const [fieldErr, setFieldErr] = useState<string | undefined>(undefined);
  const [switchVal, setSwitchVal] = useState(true);
  const [tabId, setTabId] = useState("buttons");
  const [radialPct, setRadialPct] = useState(82.4);
  const [liveCount, setLiveCount] = useState(42);
  const [replayKey, setReplayKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [queue, setQueue] = useState(INITIAL_QUEUE);

  const runPromiseAction = (shouldFail: boolean) =>
    new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (shouldFail) reject(new Error("Simulated error"));
        else resolve();
      }, 750);
    });

  return (
    <div className="min-h-screen bg-page text-neutral-900 py-8 px-4 sm:px-8 max-w-6xl mx-auto space-y-8 font-sans">
      <PageHeader
        breadcrumbs={[{ label: "Dev Tools" }, { label: "Motion Playground" }]}
        title="CSE Nexus — Motion System Playground"
        subtitle="Isolated timing, spring, state-morph, and reduced-motion verification harness (dev-only)."
        meta={
          <StatusDot
            variant={prefersReduced ? "warning" : "success"}
            pulse={!prefersReduced}
            label={prefersReduced ? "Reduced Motion Active" : "Full Motion Active (60fps)"}
          />
        }
        actions={
          <div className="flex items-center gap-2">
            <Link href="/design">
              <Button variant="secondary" size="sm">
                Design Tokens
              </Button>
            </Link>
            <Link href="/">
              <Button variant="primary" size="sm" icon={ArrowLeft}>
                Back to App
              </Button>
            </Link>
          </div>
        }
      />

      {/* Token Spec Strip */}
      <section className="bento-card p-5 bg-surface space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-brand-700" />
            Centralized Tokens (`src/lib/motion.ts`)
          </h2>
          <Badge variant="brand">Stagger Cap: {MOTION_STAGGER.maxItems} items @ 35ms</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {Object.entries(MOTION_DURATIONS_MS).slice(0, 5).map(([k, v]) => (
            <div key={k} className="p-3 rounded-[8px] bg-surface-subtle border border-border-subtle">
              <span className="overline-label block">{k}</span>
              <span className="font-mono font-semibold text-neutral-900 tabular-nums">{v} ms</span>
            </div>
          ))}
        </div>
      </section>

      <Tabs
        items={[
          { id: "buttons", label: "Buttons & Async" },
          { id: "forms", label: "Forms & Validation" },
          { id: "numbers", label: "Numbers & Gauges" },
          { id: "overlays", label: "Overlays & Queues" },
        ]}
        activeId={tabId}
        onChange={setTabId}
        layoutId="playground-tabs"
      />

      {tabId === "buttons" && (
        <section className="bento-card p-6 bg-surface space-y-5">
          <div>
            <h3 className="card-title">Buttons, Press Physics & Async Morph</h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Hover shift, `scale(0.97)` tap + spring release, fixed-width spinner, and automatic check morph / failure shake.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={() => runPromiseAction(false)}>
              Promise Save (Success Morph)
            </Button>
            <Button variant="secondary" onClick={() => runPromiseAction(true)}>
              Promise Fail (250ms Shake)
            </Button>
            <Button
              variant="primary"
              loading={demoLoading}
              onClick={() => {
                setDemoLoading(true);
                setTimeout(() => setDemoLoading(false), 900);
              }}
            >
              External Loading Prop
            </Button>
            <Button variant="danger" asyncState={asyncResult} onClick={() => setAsyncResult("idle")}>
              Explicit State ({asyncResult})
            </Button>
            <Button variant="secondary" disabled disabledReason="Locked until CIE-1 audit completes">
              Disabled with Reason
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border-subtle">
            <span className="text-xs text-neutral-500 mr-2">Force explicit state:</span>
            {(["idle", "loading", "success", "error"] as const).map((st) => (
              <Button key={st} size="xs" variant="ghost" onClick={() => setAsyncResult(st)}>
                {st}
              </Button>
            ))}
          </div>
        </section>
      )}

      {tabId === "forms" && (
        <section className="bento-card p-6 bg-surface space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <FormField
                label="USN Input (Shake & Live Check)"
                required
                error={fieldErr}
                hint="Try clearing or clicking Trigger Validation Error"
              >
                <Input
                  value={fieldVal}
                  isValid={/^1NT\d{2}CS\d{3}$/.test(fieldVal) && !fieldErr}
                  error={fieldErr}
                  onChange={(e) => {
                    setFieldVal(e.target.value.toUpperCase());
                    setFieldErr(undefined);
                  }}
                />
              </FormField>

              <div className="flex items-center gap-2">
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => setFieldErr("Invalid USN format (expected e.g. 1NT23CS042)")}
                >
                  Trigger Error Shake
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setFieldVal("1NT23CS042");
                    setFieldErr(undefined);
                  }}
                >
                  Reset Valid
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <Select label="Department Filter">
                <option>Computer Science &amp; Engineering</option>
                <option>Information Science &amp; Engineering</option>
              </Select>

              <div className="flex items-center justify-between p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <div>
                  <p className="text-xs font-medium text-neutral-900">Spring Toggle Switch</p>
                  <p className="text-[11px] text-neutral-500">Keyboard-accessible spring thumb</p>
                </div>
                <Switch checked={switchVal} onChange={setSwitchVal} ariaLabel="Demo switch" />
              </div>
            </div>
          </div>
        </section>
      )}

      {tabId === "numbers" && (
        <section key={replayKey} className="bento-card p-6 bg-surface space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="card-title">Count-Up Numbers &amp; Attendance Threshold</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Tabular numerals, highlight flash on live update, and radial ring progress.
              </p>
            </div>
            <Button
              size="xs"
              variant="secondary"
              icon={RotateCcw}
              onClick={() => setReplayKey((k) => k + 1)}
            >
              Replay First View
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
            <div className="flex justify-center">
              <AttendanceRadial percentage={radialPct} attended={Math.round(radialPct)} held={100} />
            </div>

            <div className="space-y-3 md:col-span-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-[10px] bg-surface-subtle border border-border-subtle">
                  <span className="overline-label block">Fee Collection</span>
                  <div className="stat-value mt-1">
                    <CountUpNumber value={125000 + liveCount * 100} prefix="₹" indianFormat />
                  </div>
                </div>
                <div className="p-4 rounded-[10px] bg-surface-subtle border border-border-subtle">
                  <span className="overline-label block">Live Roster Tally</span>
                  <div className="stat-value mt-1">
                    <CountUpNumber value={liveCount} suffix=" / 60" />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="xs" variant="primary" onClick={() => setLiveCount((c) => Math.min(60, c + 1))}>
                  +1 Tally Update
                </Button>
                <Button size="xs" variant="secondary" onClick={() => setLiveCount((c) => Math.max(0, c - 1))}>
                  -1 Tally Update
                </Button>
                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-xs text-neutral-600 font-mono">Radial %:</span>
                  <input
                    type="range"
                    min={55}
                    max={98}
                    step={0.5}
                    value={radialPct}
                    onChange={(e) => setRadialPct(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {tabId === "overlays" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bento-card p-6 bg-surface space-y-4">
            <h3 className="card-title">Modals, Drawers, Toasts &amp; Tooltips</h3>
            <div className="flex flex-wrap gap-2.5">
              <Button size="sm" variant="primary" onClick={() => setModalOpen(true)}>
                Open Modal
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setDrawerOpen(true)}>
                Open Drawer
              </Button>
              <Button size="sm" variant="danger" onClick={() => setConfirmOpen(true)}>
                Open Confirm
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  showToast(
                    "Attendance Updated",
                    "Hover to pause progress bar or drag right to dismiss.",
                    "success",
                    {
                      label: "Undo",
                      onUndo: () => showToast("Reverted", "Restored previous attendance record.", "info"),
                    }
                  )
                }
              >
                Trigger Undo Toast
              </Button>
              <Tooltip content="300ms hover delay · 100ms exit">
                <Button size="sm" variant="ghost" icon={Sparkles}>
                  Hover for Tooltip
                </Button>
              </Tooltip>
            </div>

            <InlineCallout
              severity="warning"
              title="Attendance Shortage Alert (Collapsible)"
              metric="75.8%"
              description="Action button uses calm one-time attention pulse; close button smoothly collapses height."
              actionLabel="Review Leave"
              onAction={() => showToast("Action Clicked", "Inline callout CTA fired immediately.")}
              dismissible
            />

            <InteractiveCard
              onClick={() => showToast("Card Activated", "Interactive card press settled cleanly.")}
              className="p-4 rounded-[12px] border border-border-subtle bg-surface-subtle cursor-pointer hover:shadow-card"
            >
              <p className="text-xs font-semibold text-neutral-900">Clickable Card Surface</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Lifts -2px on hover and presses subtly on click.
              </p>
            </InteractiveCard>
          </section>

          <section className="bento-card p-6 bg-surface space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="card-title">Approval Queue Presence + Stagger Cap</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Cards animate smoothly out of the pending stack on approve/reject.
                </p>
              </div>
              <Button size="xs" variant="secondary" onClick={() => setQueue(INITIAL_QUEUE)}>
                Restore Queue
              </Button>
            </div>

            <div className="space-y-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {queue.map((item) => (
                  <motion.div
                    key={item.id}
                    layout={!prefersReduced}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.96, transition: MOTION_TRANSITIONS.exit }
                    }
                    transition={MOTION_SPRINGS.gentle}
                    className="p-3 rounded-[10px] border border-border-subtle bg-surface-subtle flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-neutral-900">{item.title}</p>
                      <p className="text-[11px] text-neutral-500 font-mono">{item.meta}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="xs"
                        variant="ghost"
                        icon={X}
                        onClick={() => setQueue((q) => q.filter((x) => x.id !== item.id))}
                      >
                        Reject
                      </Button>
                      <Button
                        size="xs"
                        variant="primary"
                        icon={Check}
                        onClick={() => setQueue((q) => q.filter((x) => x.id !== item.id))}
                      >
                        Approve
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <StaggerGroup key={`cap-${replayKey}`} className="grid grid-cols-5 gap-1.5 pt-2">
              {Array.from({ length: 10 }, (_, idx) => (
                <StaggerItem
                  key={idx}
                  index={idx}
                  className="p-2 rounded-[6px] bg-surface-subtle border border-border-subtle text-center font-mono text-[11px]"
                >
                  #{idx + 1}
                </StaggerItem>
              ))}
            </StaggerGroup>
          </section>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Dialog Presence & Focus Return"
        description="Closes on Escape and automatically returns focus to the trigger button."
        footer={
          <Button variant="primary" size="sm" onClick={() => setModalOpen(false)}>
            Close Modal
          </Button>
        }
      >
        <p className="text-xs text-neutral-600 leading-relaxed">
          Backdrop fades cleanly while the dialog surface enters with ease-out curve (`200ms`) and exits faster (`100ms`).
        </p>
      </Modal>

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Edge-Slide Detail Drawer"
        subtitle="300ms moderate ease-out slide, 150ms exit"
      >
        <p className="text-xs text-neutral-600 leading-relaxed">
          Used across Student Profiles, Faculty Registry, Runbooks, Assignments, and Course Syllabi.
        </p>
      </Drawer>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          showToast("Confirmed", "Destructive confirmation accepted.", "warning");
        }}
        title="Confirm Destructive Action"
        description="Verify dialog entrance/exit timing and focus management."
        confirmLabel="Confirm Action"
      />
    </div>
  );
}
