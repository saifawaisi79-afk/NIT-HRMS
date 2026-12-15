"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sun,
  Moon,
  ArrowLeft,
  CalendarCheck,
  IndianRupee,
  Download,
  SlidersHorizontal,
  BookOpen,
} from "lucide-react";
import {
  PageHeader,
  Button,
  Badge,
  StatusDot,
  InlineCallout,
  StatCard,
  Tabs,
  DataTable,
  DataTableColumn,
  Timeline,
  Input,
  Select,
  FormField,
  EmptyState,
  ErrorState,
  TableSkeleton,
  Drawer,
  Tooltip,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui";
import { AttendanceRadial } from "@/components/charts/AttendanceRadial";
import { AttendanceCalculator } from "@/components/charts/AttendanceCalculator";
import { AttendanceHeatmap } from "@/components/charts/AttendanceHeatmap";
import { CgpaSparkline } from "@/components/charts/CgpaSparkline";

interface SampleCourse {
  code: string;
  title: string;
  attended: number;
  held: number;
  pct: number;
  status: string;
}

const SAMPLE_COURSES: SampleCourse[] = [
  { code: "CS501", title: "Database Management Systems", attended: 27, held: 32, pct: 84.4, status: "Watch" },
  { code: "CS502", title: "Operating Systems Principles", attended: 25, held: 33, pct: 75.8, status: "Watch" },
  { code: "CS503", title: "Computer Networks", attended: 30, held: 32, pct: 93.8, status: "Healthy" },
  { code: "CS301", title: "Data Structures & Algorithms", attended: 29, held: 32, pct: 90.6, status: "Healthy" },
];

export default function DesignSystemPage() {
  const [dark, setDark] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("csex-theme", next ? "dark" : "light");
    } catch {}
  };

  const columns: DataTableColumn<SampleCourse>[] = [
    {
      key: "code",
      header: "Code",
      sortable: true,
      sortValue: (r) => r.code,
      cell: (r) => <span className="font-mono font-medium text-neutral-700">{r.code}</span>,
    },
    {
      key: "title",
      header: "Course",
      sortable: true,
      sortValue: (r) => r.title,
      cell: (r) => <span className="font-medium text-neutral-900">{r.title}</span>,
    },
    {
      key: "attended",
      header: "Sessions",
      align: "right",
      sortable: true,
      sortValue: (r) => r.attended,
      cell: (r) => (
        <span className="font-mono text-neutral-700 tabular-nums">
          {r.attended} / {r.held}
        </span>
      ),
    },
    {
      key: "pct",
      header: "Rate",
      align: "right",
      sortable: true,
      sortValue: (r) => r.pct,
      cell: (r) => <span className="font-mono font-semibold tabular-nums">{r.pct.toFixed(1)}%</span>,
    },
    {
      key: "status",
      header: "Standing",
      align: "right",
      cell: (r) => <StatusDot status={r.status} label={r.status} />,
    },
  ];

  return (
    <div className="min-h-screen bg-page text-neutral-900 py-8 px-4 sm:px-8 max-w-6xl mx-auto space-y-10">
      <PageHeader
        title="CSE Nexus Design System"
        subtitle="Editorial surface tokens, typographic scale, academic visualizations, and accessible interactive states."
        actions={
          <>
            <Link href="/">
              <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
                Back to Portal
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              leftIcon={dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              onClick={toggleTheme}
            >
              {dark ? "Switch to Light" : "Switch to Dark"}
            </Button>
          </>
        }
      />

      {/* 1. Typography & Color Tokens */}
      <StaggerGroup className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <StaggerItem className="lg:col-span-7 bento-card p-6 hero-mesh space-y-5">
          <span className="overline-label block">Typography Hierarchy</span>
          <div className="space-y-3">
            <h2 className="hero-title">Good morning, Saif Awaisi.</h2>
            <p className="page-title text-neutral-800">Section Header in Newsreader Editorial Serif</p>
            <p className="text-[13px] text-neutral-600 leading-relaxed max-w-xl">
              Body copy uses Geist Sans (`400`/`500`) at readable line-height, while technical USNs like{" "}
              <span className="font-mono text-xs font-medium text-neutral-900">1NT23CS042</span> and course codes{" "}
              <span className="font-mono text-xs text-neutral-700">CS502</span> render in Geist Mono with tabular numerals.
            </p>
            <div className="flex flex-wrap items-baseline gap-6 pt-2">
              <div>
                <span className="overline-label block">Hero Numeral</span>
                <span className="stat-hero">86.0%</span>
              </div>
              <div>
                <span className="overline-label block">Indian Currency</span>
                <span className="stat-hero">₹1,25,000</span>
              </div>
              <div>
                <span className="overline-label block">Compact Metric</span>
                <span className="stat-value">8.92 CGPA</span>
              </div>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem className="lg:col-span-5 bento-card p-6 space-y-4">
          <span className="overline-label block">Color &amp; Surface Tokens</span>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {[
              { name: "Canvas", cls: "bg-page border border-neutral-300", hex: "var(--bg-canvas)" },
              { name: "Surface Raised", cls: "bg-surface-raised border border-neutral-200", hex: "var(--surface-raised)" },
              { name: "Pine Accent CTA", cls: "bg-brand-cta text-white", hex: "var(--brand-cta)" },
              { name: "Brass Highlight", cls: "bg-accent-100 text-accent-700 border border-accent-200", hex: "var(--accent-500)" },
              { name: "Success", cls: "bg-success-bg text-success border border-success-border", hex: "var(--success)" },
              { name: "Danger", cls: "bg-danger-bg text-danger border border-danger-border", hex: "var(--danger)" },
            ].map((sw) => (
              <div key={sw.name} className={`rounded-[10px] p-3 ${sw.cls}`}>
                <p className="font-semibold">{sw.name}</p>
                <p className="text-[10px] font-mono opacity-80 mt-0.5">{sw.hex}</p>
              </div>
            ))}
          </div>
        </StaggerItem>
      </StaggerGroup>

      {/* 2. Callout & Status Semantics */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Inline Callouts &amp; Status Indicators</h2>
          <div className="flex items-center gap-4">
            <StatusDot status="Healthy" label="On Track" />
            <StatusDot status="Watch" label="Watch (75–85%)" />
            <StatusDot status="Critical" label="Shortage" pulse />
            <Badge variant="neutral" size="sm">Rare Label</Badge>
          </div>
        </div>

        <InlineCallout
          id="design-sample-callout"
          severity="warning"
          title="CS502 Operating Systems — Zero Skip Buffer Remaining"
          metric="25 / 33 (75.8%)"
          description="Missing your next scheduled lecture drops attendance to 73.5%, below the mandatory 75.0% AICTE cutoff."
          actionLabel="Submit Medical / OD Slip"
          actionHref="/leaves"
          dismissible
        />
      </section>

      {/* 3. StatCard Asymmetric Variants */}
      <section className="space-y-3">
        <h2 className="section-title">Stat Card Variants (Non-Uniform Hierarchy)</h2>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5">
            <StatCard
              variant="hero"
              label="Semester Attendance"
              value="86.0%"
              subtitle="111 of 129 sessions attended across 4 active subjects."
              visual={<AttendanceRadial percentage={86.0} attended={111} held={129} size={116} />}
            />
          </div>
          <div className="md:col-span-4">
            <StatCard
              variant="sparkline"
              label="Cumulative GPA"
              value="8.92"
              subtitle="Rank 4 in Section A"
              trend={{ label: "+0.11 vs Sem 3", tone: "success" }}
              visual={<CgpaSparkline height={88} />}
            />
          </div>
          <div className="md:col-span-3 flex flex-col gap-3">
            <StatCard
              variant="actionable"
              label="Payable Balance"
              value="₹50,000"
              trend={{ label: "Installment 2 overdue", tone: "danger" }}
              icon={<IndianRupee className="w-4 h-4" />}
              action={<Button variant="primary" size="xs">Pay Now</Button>}
            />
            <StatCard
              variant="compact"
              label="Next Lecture"
              value="CS503 in 18m"
              trend={{ label: "Room CS-201", tone: "brand" }}
              icon={<CalendarCheck className="w-4 h-4" />}
            />
          </div>
        </div>
      </section>

      {/* 4. Interactive Tabs, Timeline & Attendance Calculator */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">Academic Visualizations &amp; Motion</h2>
          <Tabs
            layoutId="design-preview-tabs"
            activeId={activeTab}
            onChange={setActiveTab}
            items={[
              { id: "overview", label: "Calculator & Timeline" },
              { id: "heatmap", label: "Semester Heatmap" },
              { id: "table", label: "Sortable DataTable" },
            ]}
          />
        </div>

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bento-card p-5">
              <AttendanceCalculator
                courses={[
                  { code: "CS501", name: "Database Management Systems", attended: 27, classesHeld: 32, percentage: 84.4 },
                  { code: "CS502", name: "Operating Systems Principles", attended: 25, classesHeld: 33, percentage: 75.8 },
                  { code: "CS503", name: "Computer Networks", attended: 30, classesHeld: 32, percentage: 93.8 },
                ]}
              />
            </div>
            <div className="lg:col-span-5 bento-card p-5">
              <h3 className="text-sm font-semibold text-neutral-900 mb-3">Schedule Timeline</h3>
              <Timeline
                items={[
                  { id: "1", time: "09:00 AM", title: "Data Structures & Algorithms", meta: "CS301", subtitle: "Prof. Ananya Roy • CS-201", status: "Completed", variant: "success" },
                  { id: "2", time: "11:15 AM", title: "Computer Networks", meta: "CS503", subtitle: "Prof. Amit Deshmukh • CS-201", isCurrent: true },
                  { id: "3", time: "02:00 PM", title: "OS & Networks Lab", meta: "CS505L", subtitle: "Prof. Rajesh K. • Lab 3", status: "Upcoming", variant: "neutral" },
                ]}
              />
            </div>
          </div>
        )}

        {activeTab === "heatmap" && (
          <div className="bento-card p-5">
            <AttendanceHeatmap />
          </div>
        )}

        {activeTab === "table" && (
          <DataTable
            data={SAMPLE_COURSES}
            columns={columns}
            keyExtractor={(r) => r.code}
            searchPlaceholder="Filter sample subjects..."
            searchFilter={(r, q) => r.title.toLowerCase().includes(q) || r.code.toLowerCase().includes(q)}
            onExportCsv={() => {}}
          />
        )}
      </section>

      {/* 5. Form Controls, Overlays & States */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bento-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-900">Controls, Forms &amp; Overlays</h3>
            <div className="flex items-center gap-2">
              <Tooltip content="Opens slide-over detail drawer">
                <Button variant="secondary" size="xs" onClick={() => setDrawerOpen(true)}>
                  Open Drawer
                </Button>
              </Tooltip>
              <Button variant="primary" size="xs" leftIcon={<Download className="w-3.5 h-3.5" />}>
                Primary Action
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Student USN" htmlFor="design-usn" required hint="Format: 1NT23CS042">
              <Input id="design-usn" defaultValue="1NT23CS042" className="font-mono" />
            </FormField>
            <FormField label="Invalid Input Example" htmlFor="design-err" error="Marks must be between 0 and 100">
              <Input id="design-err" defaultValue="112" error="Marks must be between 0 and 100" />
            </FormField>
            <Select label="Semester Filter" defaultValue="5">
              <option value="5">Semester V (Section A)</option>
              <option value="7">Semester VII</option>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          <EmptyState
            icon={BookOpen}
            title="No pending assignments"
            description="All submissions for Semester V are up to date."
            actionLabel="View graded history"
            onAction={() => {}}
          />
          <ErrorState
            title="Couldn't load assessment marks"
            message="The evaluation gateway timed out. Retry to sync records."
            onRetry={() => {}}
          />
        </div>
      </section>

      <section className="space-y-3 pb-8">
        <h2 className="section-title">Skeleton Loaders</h2>
        <TableSkeleton rows={3} columns={4} />
      </section>

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Course Inspection Drawer"
        subtitle="CS501 • Database Management Systems"
        footer={
          <Button variant="primary" size="sm" onClick={() => setDrawerOpen(false)}>
            Done
          </Button>
        }
      >
        <p className="text-xs text-neutral-600 leading-relaxed">
          Slide-over drawers keep contextual details accessible without losing table scroll position or page state.
        </p>
      </Drawer>
    </div>
  );
}
