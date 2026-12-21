"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Printer } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { StatusDot } from "@/components/ui/StatusDot";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { CgpaSparkline } from "@/components/charts/CgpaSparkline";

export default function ResultsPage() {
  const { results, showToast } = useDepartment();
  const [selectedSemester, setSelectedSemester] = useState<string>("4");

  type ResultRow = (typeof results)[number];

  const displayResults = useMemo(() => {
    const filtered = results.filter(
      (r) => String(r.semester) === selectedSemester || !r.semester
    );
    return filtered.length > 0 ? filtered : results;
  }, [results, selectedSemester]);

  const totalCredits = displayResults.reduce((acc, r) => acc + r.credits, 0);
  const totalGradePoints = displayResults.reduce(
    (acc, r) => acc + r.gradePoints * r.credits,
    0
  );
  const sgpa = totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : "0.00";

  const columns: DataTableColumn<ResultRow>[] = [
    {
      key: "subjectCode",
      header: "Course Code",
      sortable: true,
      sortValue: (r) => r.subjectCode,
      cell: (r) => (
        <Link
          href={`/subjects/${r.subjectCode}`}
          className="font-mono font-semibold text-brand-700 hover:underline"
        >
          {r.subjectCode}
        </Link>
      ),
    },
    {
      key: "subjectName",
      header: "Course Title",
      sortable: true,
      sortValue: (r) => r.subjectName,
      cell: (r) => <span className="font-medium text-neutral-900">{r.subjectName}</span>,
    },
    {
      key: "credits",
      header: "Credits",
      align: "right",
      sortable: true,
      sortValue: (r) => r.credits,
      cell: (r) => <span className="font-mono text-neutral-700 tabular-nums">{r.credits}</span>,
    },
    {
      key: "cieMarks",
      header: "CIE (50)",
      align: "right",
      sortable: true,
      sortValue: (r) => r.cieMarks,
      cell: (r) => <span className="font-mono text-neutral-700 tabular-nums">{r.cieMarks}</span>,
    },
    {
      key: "seeMarks",
      header: "SEE (50)",
      align: "right",
      sortable: true,
      sortValue: (r) => r.seeMarks,
      cell: (r) => <span className="font-mono text-neutral-700 tabular-nums">{r.seeMarks}</span>,
    },
    {
      key: "totalMarks",
      header: "Total",
      align: "right",
      sortable: true,
      sortValue: (r) => r.totalMarks,
      cell: (r) => (
        <span className="font-mono font-semibold text-neutral-900 tabular-nums">
          {r.totalMarks}
        </span>
      ),
    },
    {
      key: "grade",
      header: "Grade",
      align: "center",
      sortable: true,
      sortValue: (r) => r.grade,
      cell: (r) => (
        <Badge variant={r.gradePoints >= 9 ? "success" : "brand"}>
          {r.grade}
        </Badge>
      ),
    },
    {
      key: "gradePoints",
      header: "Points",
      align: "right",
      sortable: true,
      sortValue: (r) => r.gradePoints,
      cell: (r) => (
        <span className="font-mono font-medium text-neutral-900 tabular-nums">
          {r.gradePoints} / 10
        </span>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Examinations" }, { label: "Results & Grade Sheets" }]}
          title="Academic Results & Marks Ledger"
          subtitle="Semester grade sheets, Continuous Internal Evaluation (CIE), and Semester End Exam (SEE) performance."
          meta={<Badge variant="brand">Controller of Examinations</Badge>}
          actions={
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" icon={Printer} onClick={() => window.print()}>
                Print Transcript
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Download}
                onClick={() =>
                  showToast("Marksheet Downloaded", "Official grade sheet PDF generated.")
                }
              >
                Download Official Marksheet
              </Button>
            </div>
          }
        />
      </StaggerItem>

      {/* Bento Trajectory Row */}
      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <StatCard
            variant="sparkline"
            label="Cumulative CGPA Trajectory"
            value={<CountUpNumber value={8.92} decimals={2} />}
            subtitle="Rank 4 in Section A · First Class with Distinction"
            trend={{ label: "+0.11 vs Sem 3", tone: "success" }}
            visual={<CgpaSparkline showAxes height={150} />}
            className="lg:col-span-6"
          />

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              variant="compact"
              label={`Semester ${selectedSemester} SGPA`}
              value={<CountUpNumber value={Number(sgpa)} decimals={2} />}
              trend={{ label: "Distinction standing", tone: "success" }}
            />
            <StatCard
              variant="compact"
              label="Credits Earned"
              value={<CountUpNumber value={totalCredits} />}
              trend={{ label: "100% cleared", tone: "brand" }}
            />
            <div className="sm:col-span-2 bento-card p-5 bg-surface flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="overline-label block">Academic Standing</span>
                <p className="text-base font-serif font-medium text-neutral-900">
                  Zero active arrears across Semesters 1–4
                </p>
                <p className="text-xs text-neutral-500">
                  Eligible for honours track and Tier-1 placement drives.
                </p>
              </div>
              <StatusDot variant="success" label="0 Backlogs" />
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* Results Table with Semester Tabs */}
      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="section-title">Semester {selectedSemester} course grade ledger</h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Continuous Internal Evaluation (50) + Semester End Exam (50)
            </p>
          </div>
          <Tabs
            items={[
              { id: "1", label: "Sem 1" },
              { id: "2", label: "Sem 2" },
              { id: "3", label: "Sem 3" },
              { id: "4", label: "Sem 4" },
            ]}
            activeId={selectedSemester}
            onChange={setSelectedSemester}
            layoutId="results-sem-tabs"
          />
        </div>

        <DataTable
          data={displayResults}
          columns={columns}
          keyExtractor={(r) => r.id}
          enableDensityToggle
          enableColumnToggle={false}
          searchPlaceholder="Search course code or title..."
          searchFilter={(r, q) =>
            r.subjectCode.toLowerCase().includes(q) || r.subjectName.toLowerCase().includes(q)
          }
        />
      </StaggerItem>
    </StaggerGroup>
  );
}
