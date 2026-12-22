"use client";

import React, { useMemo, useState } from "react";
import {
  CreditCard,
  Download,
  Search,
  Printer,
  FileText,
  ChevronDown,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { SalaryRecord } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { InlineCallout } from "@/components/ui/InlineCallout";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { formatINR } from "@/lib/tokens";

export default function SalaryPage() {
  const {
    authUser,
    activePortal,
    salaries,
    disburseSalary,
    disburseAllDepartmentSalaries,
    showToast,
  } = useDepartment();

  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [activePayslip, setActivePayslip] = useState<SalaryRecord | null>(null);

  const facultySalaries = useMemo(
    () =>
      salaries.filter(
        (s) => authUser?.loginId && s.empId === authUser.loginId
      ),
    [salaries, authUser?.loginId]
  );

  const currentFacultySalary =
    facultySalaries.find((s) => s.month === selectedMonth) || facultySalaries[0] || null;

  const filteredSalaries = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return salaries.filter((s) => {
      const matchesSearch =
        !q ||
        s.facultyName.toLowerCase().includes(q) ||
        s.empId.toLowerCase().includes(q) ||
        s.designation.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [salaries, searchTerm, statusFilter]);

  const amountInWords = (num: number) => {
    if (num === 142850) return "One Lakh Forty-Two Thousand Eight Hundred Fifty Only";
    if (num === 200000) return "Two Lakh Only";
    if (num === 85000) return "Eighty-Five Thousand Only";
    if (num === 138000) return "One Lakh Thirty-Eight Thousand Only";
    if (num === 99000) return "Ninety-Nine Thousand Only";
    return `Rupees ${num.toLocaleString("en-IN")} Only`;
  };

  const renderPayslipContent = (record: SalaryRecord) => (
    <div className="space-y-4 text-xs text-neutral-900 bg-white p-1 print:text-black">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-neutral-50 border border-neutral-200 rounded-[8px]">
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
            Employee Name
          </span>
          <span className="font-semibold">{record.facultyName}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
            Employee ID
          </span>
          <span className="font-mono font-semibold">{record.empId}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
            Designation
          </span>
          <span className="font-semibold">{record.designation}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
            Pay Level
          </span>
          <span className="font-mono font-semibold text-brand-700">{record.payLevel}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
            Bank &amp; Branch
          </span>
          <span className="font-semibold">SBI NIT Campus</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
            Account No.
          </span>
          <span className="font-mono font-semibold">{record.accountMasked}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
            PAN Number
          </span>
          <span className="font-mono font-semibold">{record.panNumber}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
            Payslip No.
          </span>
          <span className="font-mono font-semibold">{record.payslipNo}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="border border-neutral-200 rounded-[8px] overflow-hidden flex flex-col justify-between bg-white">
          <div>
            <div className="bg-neutral-100 border-b border-neutral-200 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600 flex justify-between">
              <span>Earnings</span>
              <span>Amount (₹)</span>
            </div>
            <div className="p-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-neutral-600">Basic Pay</span>
                <span className="font-mono font-medium tabular-nums">
                  {formatINR(record.basicPay)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Dearness Allowance (50%)</span>
                <span className="font-mono font-medium tabular-nums">{formatINR(record.da)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">House Rent Allowance</span>
                <span className="font-mono font-medium tabular-nums">{formatINR(record.hra)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Special Allowance</span>
                <span className="font-mono font-medium tabular-nums">
                  {formatINR(record.specialAllowance)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Research Fellowship</span>
                <span className="font-mono font-medium tabular-nums">
                  {formatINR(record.researchAllowance)}
                </span>
              </div>
            </div>
          </div>
          <div className="px-3 py-2.5 bg-neutral-50 border-t border-neutral-200 flex justify-between font-semibold">
            <span>Gross Earnings</span>
            <span className="font-mono text-success tabular-nums">
              {formatINR(record.grossSalary)}
            </span>
          </div>
        </div>

        <div className="border border-neutral-200 rounded-[8px] overflow-hidden flex flex-col justify-between bg-white">
          <div>
            <div className="bg-neutral-100 border-b border-neutral-200 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600 flex justify-between">
              <span>Deductions</span>
              <span>Amount (₹)</span>
            </div>
            <div className="p-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-neutral-600">NPS / Employee PF</span>
                <span className="font-mono font-medium tabular-nums">
                  {formatINR(record.pfDeduction)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Income Tax (TDS)</span>
                <span className="font-mono font-medium tabular-nums">
                  {formatINR(record.tdsDeduction)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Professional Tax</span>
                <span className="font-mono font-medium tabular-nums">
                  {formatINR(record.professionalTax)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Medical Scheme</span>
                <span className="font-mono font-medium text-neutral-500 tabular-nums">₹0</span>
              </div>
            </div>
          </div>
          <div className="px-3 py-2.5 bg-neutral-50 border-t border-neutral-200 flex justify-between font-semibold">
            <span>Total Deductions</span>
            <span className="font-mono text-danger tabular-nums">
              {formatINR(record.totalDeductions)}
            </span>
          </div>
        </div>
      </div>

      <div className="p-3.5 bg-success-bg/70 border border-success-border rounded-[8px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-semibold uppercase tracking-[0.06em] text-[11px] block">
            Net Take-Home Salary
          </span>
          <span className="text-[11px] text-success font-medium">
            {amountInWords(record.netSalary)}
          </span>
        </div>
        <div className="text-xl font-semibold font-mono text-success tabular-nums">
          {formatINR(record.netSalary)}
        </div>
      </div>

      <div className="pt-2.5 flex items-center justify-between text-[11px] border-t border-neutral-200">
        <StatusDot variant="success" label="NIT Payroll Cell Certified" />
        <div className="text-right text-neutral-500">
          <p className="font-semibold text-neutral-800">Registrar &amp; Accounts Officer</p>
          <p className="text-[10px]">Navodaya Institute of Technology</p>
        </div>
      </div>
    </div>
  );

  if (activePortal === "Faculty" && !currentFacultySalary) {
    return (
      <StaggerGroup className="space-y-6 font-sans text-neutral-800">
        <StaggerItem>
          <PageHeader
            breadcrumbs={[{ label: "Faculty" }, { label: "Salary & Compensation" }]}
            title="Salary & Compensation"
            subtitle="Monthly payroll statements and disbursement history."
          />
        </StaggerItem>
        <StaggerItem>
          <div className="bento-card p-8 bg-surface text-center space-y-2">
            <p className="font-serif text-lg text-neutral-900">No payslips generated yet</p>
            <p className="text-xs text-neutral-500">
              Your monthly salary slips will appear here once payroll is processed by Administration.
            </p>
          </div>
        </StaggerItem>
      </StaggerGroup>
    );
  }

  // Faculty Self-Service Compensation View
  if (activePortal === "Faculty" && currentFacultySalary) {
    const isDisbursed = currentFacultySalary.status === "Disbursed";

    return (
      <StaggerGroup className="space-y-6 font-sans text-neutral-800">
        <StaggerItem>
          <PageHeader
            breadcrumbs={[{ label: "Faculty" }, { label: "Salary & Compensation" }]}
            title="Salary & Compensation"
            subtitle={`${currentFacultySalary.facultyName} · ${currentFacultySalary.designation} (${currentFacultySalary.payLevel})`}
            meta={
              <div className="flex items-center gap-2">
                <span className="font-mono font-medium text-neutral-700">
                  {currentFacultySalary.empId}
                </span>
                <Badge variant="brand">7th Pay Commission</Badge>
              </div>
            }
            actions={
              <div className="flex items-center gap-2">
                <div className="relative">
                  <select
                    aria-label="Select salary month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="appearance-none h-9 pl-3 pr-8 rounded-[8px] border border-neutral-300 bg-surface text-xs font-medium text-neutral-800 outline-none cursor-pointer focus:border-brand-600"
                  >
                    {facultySalaries.map((s) => (
                      <option key={s.id} value={s.month}>
                        {s.month}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setActivePayslip(currentFacultySalary)}
                  icon={FileText}
                >
                  Official Payslip
                </Button>
              </div>
            }
          />
        </StaggerItem>

        <StaggerItem>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              variant="compact"
              label="Gross Salary"
              value={<CountUpNumber value={currentFacultySalary.grossSalary} prefix="₹" indianFormat />}
              trend={{ label: "Basic + DA (50%) + HRA", tone: "neutral" }}
            />
            <StatCard
              variant="compact"
              label="Total Deductions"
              value={<CountUpNumber value={currentFacultySalary.totalDeductions} prefix="₹" indianFormat />}
              trend={{ label: "NPS + TDS + PT", tone: "danger" }}
            />
            <StatCard
              variant="compact"
              label="Net Disbursed Pay"
              value={<CountUpNumber value={currentFacultySalary.netSalary} prefix="₹" indianFormat />}
              trend={{
                label: isDisbursed
                  ? `Credited on ${currentFacultySalary.disbursementDate}`
                  : "Processing transfer",
                tone: "success",
              }}
            />
            <StatCard
              variant="compact"
              label="Annual CTC Sanctioned"
              value="₹23.12 Lakhs"
              trend={{ label: "AY 2026–27 schedule", tone: "brand" }}
            />
          </div>
        </StaggerItem>

        <StaggerItem>
          <InlineCallout
            severity="success"
            title={`${currentFacultySalary.month} Salary Disbursed: ${formatINR(currentFacultySalary.netSalary)}`}
            metric={isDisbursed ? "Settled" : "Pending"}
            description={`NEFT transfer completed to ${currentFacultySalary.bankName} (A/C ${currentFacultySalary.accountMasked}) on ${currentFacultySalary.disbursementDate}.`}
            actionLabel="Download Slip"
            onAction={() => setActivePayslip(currentFacultySalary)}
          />
        </StaggerItem>

        {/* Earnings & Deductions Breakdown */}
        <StaggerItem>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bento-card p-5 bg-surface space-y-3">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div>
                  <h3 className="font-semibold text-neutral-900 text-sm">
                    Earnings &amp; Allowances
                  </h3>
                  <p className="text-[11px] text-neutral-500">Approved 7th CPC Level 12 Structure</p>
                </div>
                <Badge variant="brand">Gross Components</Badge>
              </div>

              <div className="divide-y divide-border-subtle text-xs">
                {[
                  ["Basic Pay", "Level 12 Index 1", currentFacultySalary.basicPay],
                  ["Dearness Allowance (DA)", "50% of Basic Pay", currentFacultySalary.da],
                  ["House Rent Allowance (HRA)", "27% Category X/Y", currentFacultySalary.hra],
                  [
                    "Special Academic Allowance",
                    "Teaching Allowance",
                    currentFacultySalary.specialAllowance,
                  ],
                  [
                    "Research & Innovation Grant",
                    "Monthly Fellowship",
                    currentFacultySalary.researchAllowance,
                  ],
                ].map(([label, desc, amt]) => (
                  <div key={String(label)} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-neutral-800">{label}</p>
                      <p className="text-[11px] text-neutral-400">{desc}</p>
                    </div>
                    <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                      {formatINR(Number(amt))}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-semibold">
                <span className="text-neutral-900">Total Gross Earnings</span>
                <span className="font-mono text-success tabular-nums">
                  {formatINR(currentFacultySalary.grossSalary)}
                </span>
              </div>
            </div>

            <div className="bento-card p-5 bg-surface flex flex-col justify-between space-y-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                  <div>
                    <h3 className="font-semibold text-neutral-900 text-sm">
                      Statutory Deductions
                    </h3>
                    <p className="text-[11px] text-neutral-500">
                      Provident fund &amp; tax withholdings
                    </p>
                  </div>
                  <Badge variant="danger">Withholdings</Badge>
                </div>

                <div className="divide-y divide-border-subtle text-xs">
                  <div className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-neutral-800">
                        National Pension Scheme (NPS / PF)
                      </p>
                      <p className="text-[11px] text-neutral-400">10% of Basic+DA</p>
                    </div>
                    <span className="font-mono font-semibold text-danger tabular-nums">
                      {formatINR(currentFacultySalary.pfDeduction)}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-neutral-800">Income Tax (TDS)</p>
                      <p className="text-[11px] text-neutral-400">Monthly Tax Withholding</p>
                    </div>
                    <span className="font-mono font-semibold text-danger tabular-nums">
                      {formatINR(currentFacultySalary.tdsDeduction)}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-neutral-800">Professional Tax (PT)</p>
                      <p className="text-[11px] text-neutral-400">State Statutory Standard</p>
                    </div>
                    <span className="font-mono font-semibold text-danger tabular-nums">
                      {formatINR(currentFacultySalary.professionalTax)}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-neutral-800">Campus Medical Insurance</p>
                      <p className="text-[11px] text-neutral-400">NIT Contributory Scheme</p>
                    </div>
                    <span className="font-mono font-semibold text-neutral-500 tabular-nums">
                      ₹0 (Subsidized)
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-semibold">
                <span className="text-neutral-900">Total Monthly Deductions</span>
                <span className="font-mono text-danger tabular-nums">
                  {formatINR(currentFacultySalary.totalDeductions)}
                </span>
              </div>
            </div>
          </div>
        </StaggerItem>

        {activePayslip && (
          <Modal
            isOpen
            onClose={() => setActivePayslip(null)}
            title={`Salary Payslip: ${activePayslip.facultyName} (${activePayslip.month})`}
            size="lg"
            footer={
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Printer}
                  onClick={() => {
                    window.print();
                    showToast("Print initiated", `Payslip ${activePayslip.payslipNo}`);
                  }}
                >
                  Print Slip
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={Download}
                  onClick={() => {
                    showToast("Payslip Downloaded", `Slip ${activePayslip.payslipNo}`);
                    setActivePayslip(null);
                  }}
                >
                  Download PDF
                </Button>
              </div>
            }
          >
            {renderPayslipContent(activePayslip)}
          </Modal>
        )}
      </StaggerGroup>
    );
  }

  // HOD / Administration Payroll Registry View
  const adminColumns: DataTableColumn<SalaryRecord>[] = [
    {
      key: "facultyName",
      header: "Employee Name",
      sortable: true,
      sortValue: (s) => s.facultyName,
      cell: (s) => <span className="font-medium text-neutral-900">{s.facultyName}</span>,
    },
    {
      key: "empId",
      header: "Emp ID",
      sortable: true,
      sortValue: (s) => s.empId,
      cell: (s) => <span className="font-mono text-neutral-600">{s.empId}</span>,
    },
    {
      key: "designation",
      header: "Designation",
      cell: (s) => <span className="text-neutral-600">{s.designation}</span>,
    },
    {
      key: "accountMasked",
      header: "Bank A/C",
      hideOnMobile: true,
      cell: (s) => <span className="font-mono text-neutral-500">{s.accountMasked}</span>,
    },
    {
      key: "grossSalary",
      header: "Gross Pay",
      align: "right",
      sortable: true,
      sortValue: (s) => s.grossSalary,
      cell: (s) => (
        <span className="font-mono font-medium text-neutral-900 tabular-nums">
          {formatINR(s.grossSalary)}
        </span>
      ),
    },
    {
      key: "totalDeductions",
      header: "Deductions",
      align: "right",
      sortable: true,
      sortValue: (s) => s.totalDeductions,
      cell: (s) => (
        <span className="font-mono font-medium text-danger tabular-nums">
          {formatINR(s.totalDeductions)}
        </span>
      ),
    },
    {
      key: "netSalary",
      header: "Net Disbursed",
      align: "right",
      sortable: true,
      sortValue: (s) => s.netSalary,
      cell: (s) => (
        <span className="font-mono font-semibold text-success tabular-nums">
          {formatINR(s.netSalary)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (s) => (
        <StatusDot
          variant={s.status === "Disbursed" ? "success" : "warning"}
          label={s.status}
        />
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (sal) =>
        sal.status === "Disbursed" ? (
          <Button variant="ghost" size="xs" onClick={() => setActivePayslip(sal)}>
            Payslip
          </Button>
        ) : (
          <Button variant="primary" size="xs" onClick={() => disburseSalary(sal.id)}>
            Release Pay
          </Button>
        ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Administration" }, { label: "Payroll & Salary" }]}
          title="Payroll & Salary Administration"
          subtitle="Faculty and staff compensation registry, NEFT bank batch transmissions, and statutory compliance."
          meta={<Badge variant="brand">Dean Office &amp; Accounts</Badge>}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={Download}
                onClick={() =>
                  showToast(
                    "NEFT Batch Exported",
                    "Transmission file generated for SBI Corporate Portal."
                  )
                }
              >
                Export Bank Batch
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={CreditCard}
                onClick={disburseAllDepartmentSalaries}
              >
                Disburse Monthly Payroll
              </Button>
            </div>
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            variant="compact"
            label="Total Payroll Allocation"
            value="₹1.24 Cr"
            trend={{ label: "142 teaching & staff", tone: "neutral" }}
          />
          <StatCard
            variant="compact"
            label="Disbursed to Date"
            value="₹1.18 Cr"
            trend={{ label: "95.2% via SBI NEFT", tone: "success" }}
          />
          <StatCard
            variant="compact"
            label="Pending Processing"
            value="₹6.5 Lakhs"
            trend={{ label: "Visiting & ad-hoc cadre", tone: "warning" }}
          />
          <StatCard
            variant="compact"
            label="Statutory Withholdings"
            value="₹31.8 Lakhs"
            trend={{ label: "Remitted to ITD & EPFO", tone: "neutral" }}
          />
        </div>
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={[
              { id: "All", label: "All", count: salaries.length },
              {
                id: "Disbursed",
                label: "Disbursed",
                count: salaries.filter((s) => s.status === "Disbursed").length,
              },
              {
                id: "Processing",
                label: "Processing",
                count: salaries.filter((s) => s.status === "Processing").length,
              },
              {
                id: "On Hold",
                label: "On Hold",
                count: salaries.filter((s) => s.status === "On Hold").length,
              },
            ]}
            activeId={statusFilter}
            onChange={setStatusFilter}
            layoutId="salary-status-tabs"
          />

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search employee by name or ID..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>
        </div>

        <DataTable
          data={filteredSalaries}
          columns={adminColumns}
          keyExtractor={(s) => s.id}
          emptyTitle="No payroll records found"
          emptyDescription="Adjust your search criteria or switch status filter."
          emptyActionLabel="Reset Search"
          onEmptyAction={() => {
            setSearchTerm("");
            setStatusFilter("All");
          }}
        />
      </StaggerItem>

      {activePayslip && (
        <Modal
          isOpen
          onClose={() => setActivePayslip(null)}
          title={`Salary Payslip: ${activePayslip.facultyName} (${activePayslip.month})`}
          size="lg"
          footer={
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={Printer}
                onClick={() => {
                  window.print();
                  showToast("Print initiated", `Payslip ${activePayslip.payslipNo}`);
                }}
              >
                Print Slip
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Download}
                onClick={() => {
                  showToast("Payslip Downloaded", `Slip ${activePayslip.payslipNo}`);
                  setActivePayslip(null);
                }}
              >
                Download PDF
              </Button>
            </div>
          }
        >
          {renderPayslipContent(activePayslip)}
        </Modal>
      )}
    </StaggerGroup>
  );
}
