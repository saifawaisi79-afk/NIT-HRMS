"use client";

import React, { useState } from "react";
import {
  CreditCard,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Receipt,
  Filter,
  ArrowRight,
  ShieldCheck,
  Building2,
  Printer,
  X,
  FileText,
  Landmark,
  ChevronDown,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { SalaryRecord } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function SalaryPage() {
  const {
    activePortal,
    salaries,
    disburseSalary,
    disburseAllDepartmentSalaries,
    showToast,
  } = useDepartment();

  // Selected month for Faculty view
  const [selectedMonth, setSelectedMonth] = useState<string>("August 2026");

  // Filter & Search for Admin & HOD views
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Payslip Modal State
  const [activePayslip, setActivePayslip] = useState<SalaryRecord | null>(null);

  // Faculty demo user records (Dr. Priya Sharma)
  const facultySalaries = salaries.filter(
    (s) => s.empId === "CSE-FAC-002" || s.facultyName.toLowerCase().includes("priya")
  );

  const currentFacultySalary =
    facultySalaries.find((s) => s.month === selectedMonth) || facultySalaries[0] || salaries[0];

  const filteredSalaries = salaries.filter((s) => {
    const matchesSearch =
      s.facultyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.empId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.designation.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const amountInWords = (num: number) => {
    if (num === 142850) return "One Lakh Forty-Two Thousand Eight Hundred Fifty Only";
    if (num === 200000) return "Two Lakh Only";
    if (num === 85000) return "Eighty-Five Thousand Only";
    if (num === 138000) return "One Lakh Thirty-Eight Thousand Only";
    if (num === 99000) return "Ninety-Nine Thousand Only";
    return `Rupees ${num.toLocaleString("en-IN")} Only`;
  };

  // Helper for rendering the printable payslip content
  const renderPayslipContent = (record: SalaryRecord) => (
    <div className="space-y-4 text-xs text-neutral-800 print:text-black">
      {/* Bio Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-surface-subtle border border-neutral-200 rounded-[6px]">
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Employee Name</span>
          <span className="font-semibold text-neutral-900">{record.facultyName}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Employee ID</span>
          <span className="font-mono font-semibold text-neutral-900">{record.empId}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Designation</span>
          <span className="font-semibold text-neutral-900">{record.designation}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Pay Level</span>
          <span className="font-mono font-semibold text-brand-700">{record.payLevel}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Bank &amp; Branch</span>
          <span className="font-semibold text-neutral-900">SBI NIT Campus</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Account No.</span>
          <span className="font-mono font-semibold text-neutral-900">{record.accountMasked}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">PAN Number</span>
          <span className="font-mono font-semibold text-neutral-900">{record.panNumber}</span>
        </div>
        <div>
          <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Payslip No.</span>
          <span className="font-mono font-semibold text-neutral-900">{record.payslipNo}</span>
        </div>
      </div>

      {/* Tables: Earnings vs Deductions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="border border-neutral-200 rounded-[6px] overflow-hidden flex flex-col justify-between bg-surface">
          <div>
            <div className="bg-surface-subtle border-b border-neutral-200 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500 flex justify-between">
              <span>Earnings</span>
              <span>Amount (₹)</span>
            </div>
            <div className="p-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-neutral-600">Basic Pay</span>
                <span className="font-mono font-medium text-neutral-900 tabular-nums">₹{record.basicPay.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Dearness Allowance (50%)</span>
                <span className="font-mono font-medium text-neutral-900 tabular-nums">₹{record.da.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">House Rent Allowance</span>
                <span className="font-mono font-medium text-neutral-900 tabular-nums">₹{record.hra.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Special Allowance</span>
                <span className="font-mono font-medium text-neutral-900 tabular-nums">₹{record.specialAllowance.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Research Fellowship</span>
                <span className="font-mono font-medium text-neutral-900 tabular-nums">₹{record.researchAllowance.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
          <div className="px-3 py-2.5 bg-surface-subtle border-t border-neutral-200 flex justify-between font-semibold">
            <span className="text-neutral-900">Gross Earnings</span>
            <span className="font-mono text-success tabular-nums">₹{record.grossSalary.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="border border-neutral-200 rounded-[6px] overflow-hidden flex flex-col justify-between bg-surface">
          <div>
            <div className="bg-surface-subtle border-b border-neutral-200 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500 flex justify-between">
              <span>Deductions</span>
              <span>Amount (₹)</span>
            </div>
            <div className="p-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-neutral-600">NPS / Employee PF</span>
                <span className="font-mono font-medium text-neutral-900 tabular-nums">₹{record.pfDeduction.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Income Tax (TDS)</span>
                <span className="font-mono font-medium text-neutral-900 tabular-nums">₹{record.tdsDeduction.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Professional Tax</span>
                <span className="font-mono font-medium text-neutral-900 tabular-nums">₹{record.professionalTax.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Medical Scheme</span>
                <span className="font-mono font-medium text-neutral-500 tabular-nums">₹0</span>
              </div>
            </div>
          </div>
          <div className="px-3 py-2.5 bg-surface-subtle border-t border-neutral-200 flex justify-between font-semibold">
            <span className="text-neutral-900">Total Deductions</span>
            <span className="font-mono text-danger tabular-nums">₹{record.totalDeductions.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      {/* Net Salary Highlight */}
      <div className="p-3.5 bg-success-bg border border-success-border rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-semibold text-neutral-900 uppercase tracking-[0.06em] text-[11px] block">Net Take-Home Salary</span>
          <span className="text-[11px] text-success font-medium">
            {amountInWords(record.netSalary)}
          </span>
        </div>
        <div className="text-xl font-semibold font-mono text-success tabular-nums">
          ₹{record.netSalary.toLocaleString("en-IN")}
        </div>
      </div>

      {/* Authentication Footer */}
      <div className="pt-2.5 flex items-center justify-between text-[11px] border-t border-neutral-200">
        <Badge variant="success" dot>
          NIT Payroll Cell Certified
        </Badge>
        <div className="text-right text-neutral-500">
          <p className="font-semibold text-neutral-800">Registrar &amp; Accounts Officer</p>
          <p className="text-[10px]">National Institute of Technology</p>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // VIEW 1: FACULTY PORTAL VIEW — MY SALARY & PAYSLIPS
  // =========================================================================
  if (activePortal === "Faculty") {
    const isDisbursed = currentFacultySalary.status === "Disbursed";

    return (
      <div className="space-y-5 animate-fade-in text-neutral-800">
        <Breadcrumbs items={[{ label: "Faculty" }, { label: "Salary & Compensation", href: "/salary" }]} />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="page-title">
                Salary &amp; Compensation
              </h1>
              <Badge variant="brand">7th Pay Commission Scale</Badge>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              {currentFacultySalary.facultyName} • Emp ID: <span className="font-mono font-medium text-neutral-800">{currentFacultySalary.empId}</span> • {currentFacultySalary.designation} ({currentFacultySalary.payLevel})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none h-8 pl-3 pr-8 rounded-[6px] border border-neutral-300 bg-surface text-xs font-medium text-neutral-800 outline-none cursor-pointer focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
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
              variant="secondary"
              onClick={() => setActivePayslip(currentFacultySalary)}
              leftIcon={<FileText className="w-3.5 h-3.5" />}
            >
              Official Payslip
            </Button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
            <span className="overline-label block">Gross Salary</span>
            <p className="stat-value mt-1 whitespace-nowrap">
              ₹{currentFacultySalary.grossSalary.toLocaleString("en-IN")}
            </p>
            <span className="text-[11px] text-neutral-500 block mt-auto pt-1">Basic + DA (50%) + HRA</span>
          </div>

          <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
            <span className="overline-label block">Total Deductions</span>
            <p className="stat-value text-danger mt-1 whitespace-nowrap">
              ₹{currentFacultySalary.totalDeductions.toLocaleString("en-IN")}
            </p>
            <span className="text-[11px] text-danger block mt-auto pt-1">NPS + TDS + Professional Tax</span>
          </div>

          <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
            <span className="overline-label block">Net Disbursed Pay</span>
            <p className="stat-value text-success mt-1 whitespace-nowrap">
              ₹{currentFacultySalary.netSalary.toLocaleString("en-IN")}
            </p>
            <span className="text-[11px] text-success block mt-auto pt-1">
              {isDisbursed ? `Credited on ${currentFacultySalary.disbursementDate}` : "Processing Transfer"}
            </span>
          </div>

          <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
            <span className="overline-label block">Annual CTC Sanctioned</span>
            <p className="stat-value mt-1 whitespace-nowrap">₹23.12 Lakhs</p>
            <span className="text-[11px] text-neutral-500 block mt-auto pt-1">AY 2026–27 Schedule</span>
          </div>
        </div>

        {/* Credit Confirmation Banner */}
        <div className="p-3.5 rounded-[10px] bg-success-bg border border-success-border border-l-[3px] border-l-success-solid flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" strokeWidth={1.5} />
            <div>
              <p className="font-semibold text-neutral-900">
                {currentFacultySalary.month} Salary Disbursed: <span className="font-mono">₹{currentFacultySalary.netSalary.toLocaleString("en-IN")}</span>
              </p>
              <p className="text-success text-[11px] mt-0.5">
                NEFT transfer completed to {currentFacultySalary.bankName} (A/C {currentFacultySalary.accountMasked}) on {currentFacultySalary.disbursementDate}.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setActivePayslip(currentFacultySalary)}
          >
            Download Slip
          </Button>
        </div>

        {/* Earnings & Deductions Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5">
              <div>
                <h3 className="font-semibold text-neutral-900 text-sm">Earnings &amp; Allowances</h3>
                <p className="text-[11px] text-neutral-500">Approved 7th CPC Level 12 Structure</p>
              </div>
              <Badge variant="brand">Gross Components</Badge>
            </div>

            <div className="divide-y divide-neutral-200 text-xs">
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-800">Basic Pay</p>
                  <p className="text-[11px] text-neutral-400">Level 12 Index 1</p>
                </div>
                <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                  ₹{currentFacultySalary.basicPay.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-800">Dearness Allowance (DA)</p>
                  <p className="text-[11px] text-neutral-400">50% of Basic Pay</p>
                </div>
                <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                  ₹{currentFacultySalary.da.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-800">House Rent Allowance (HRA)</p>
                  <p className="text-[11px] text-neutral-400">27% Category X/Y</p>
                </div>
                <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                  ₹{currentFacultySalary.hra.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-800">Special Academic Allowance</p>
                  <p className="text-[11px] text-neutral-400">Teaching Allowance</p>
                </div>
                <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                  ₹{currentFacultySalary.specialAllowance.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-800">Research &amp; Innovation Grant</p>
                  <p className="text-[11px] text-neutral-400">Monthly Fellowship</p>
                </div>
                <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                  ₹{currentFacultySalary.researchAllowance.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="pt-2.5 border-t border-neutral-200 flex items-center justify-between text-xs font-semibold">
              <span className="text-neutral-900">Total Gross Earnings</span>
              <span className="font-mono text-success tabular-nums">
                ₹{currentFacultySalary.grossSalary.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col justify-between space-y-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5">
                <div>
                  <h3 className="font-semibold text-neutral-900 text-sm">Statutory Deductions</h3>
                  <p className="text-[11px] text-neutral-500">Provident fund, tax withholdings</p>
                </div>
                <Badge variant="danger">Withholdings</Badge>
              </div>

              <div className="divide-y divide-neutral-200 text-xs">
                <div className="py-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-neutral-800">National Pension Scheme (NPS / PF)</p>
                    <p className="text-[11px] text-neutral-400">10% of Basic+DA</p>
                  </div>
                  <span className="font-mono font-semibold text-danger tabular-nums">
                    ₹{currentFacultySalary.pfDeduction.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-neutral-800">Income Tax (TDS)</p>
                    <p className="text-[11px] text-neutral-400">Monthly Tax Withholding</p>
                  </div>
                  <span className="font-mono font-semibold text-danger tabular-nums">
                    ₹{currentFacultySalary.tdsDeduction.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-neutral-800">Professional Tax (PT)</p>
                    <p className="text-[11px] text-neutral-400">State Statutory Standard</p>
                  </div>
                  <span className="font-mono font-semibold text-danger tabular-nums">
                    ₹{currentFacultySalary.professionalTax.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-neutral-800">Campus Medical Insurance</p>
                    <p className="text-[11px] text-neutral-400">NIT Contributory Scheme</p>
                  </div>
                  <span className="font-mono font-semibold text-neutral-500 tabular-nums">₹0 (Subsidized)</span>
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-neutral-200 flex items-center justify-between text-xs font-semibold">
              <span className="text-neutral-900">Total Monthly Deductions</span>
              <span className="font-mono text-danger tabular-nums">
                ₹{currentFacultySalary.totalDeductions.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        {/* Modal: Printable Official NIT Payslip */}
        {activePayslip && (
          <Modal
            isOpen={!!activePayslip}
            onClose={() => setActivePayslip(null)}
            title={`Salary Payslip: ${activePayslip.facultyName} (${activePayslip.month})`}
            size="lg"
            footer={
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    window.print();
                    showToast("Print initiated", `Payslip ${activePayslip.payslipNo}`);
                  }}
                  leftIcon={<Printer className="w-3.5 h-3.5" />}
                >
                  Print Slip
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    showToast("Payslip Downloaded", `Slip ${activePayslip.payslipNo}`);
                    setActivePayslip(null);
                  }}
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                >
                  Download PDF
                </Button>
              </div>
            }
          >
            {renderPayslipContent(activePayslip)}
          </Modal>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: HOD / ADMINISTRATION PORTAL VIEW
  // =========================================================================
  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Payroll & Salary", href: "/salary" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Payroll &amp; Salary Administration
            </h1>
            <Badge variant="brand">Dean Office &amp; Accounts</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Faculty and staff compensation registry, NEFT bank batch transmissions, and statutory compliance
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => showToast("NEFT Batch Exported", "Transmission file generated for SBI Corporate Portal.")}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export Bank Batch
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={disburseAllDepartmentSalaries}
            leftIcon={<CreditCard className="w-3.5 h-3.5" />}
          >
            Disburse Monthly Payroll
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Total Payroll Allocation</span>
          <p className="stat-value mt-1 whitespace-nowrap">₹1.24 Cr</p>
          <span className="text-[11px] text-neutral-500 block mt-auto pt-1">142 Teaching &amp; Staff Members</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Disbursed to Date</span>
          <p className="stat-value text-success mt-1 whitespace-nowrap">₹1.18 Cr</p>
          <span className="text-[11px] text-success block mt-auto pt-1">95.2% via SBI NEFT Batch</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Pending Processing</span>
          <p className="stat-value text-warning mt-1 whitespace-nowrap">₹6.5 Lakhs</p>
          <span className="text-[11px] text-warning block mt-auto pt-1">Visiting &amp; Ad-hoc Cadre</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Statutory Withholdings</span>
          <p className="stat-value mt-1 whitespace-nowrap">₹31.8 Lakhs</p>
          <span className="text-[11px] text-neutral-500 block mt-auto pt-1">Remitted to ITD &amp; EPFO</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search employee by name or ID..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[6px] outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
            />
          </div>

          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-[6px] border border-neutral-200 text-xs max-w-full overflow-x-auto self-start sm:self-auto">
            {["All", "Disbursed", "Processing", "On Hold"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 font-medium rounded-[5px] transition-colors whitespace-nowrap ${statusFilter === st
                  ? "bg-surface text-brand-700 font-semibold border border-neutral-200"
                  : "text-neutral-600 hover:text-neutral-900"
                  }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 uppercase tracking-[0.06em] text-[11px] font-semibold">
              <tr>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Employee Name</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Emp ID</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Designation</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Bank A/C</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Gross Pay</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Deductions</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Net Disbursed</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredSalaries.map((sal) => (
                <tr key={sal.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900 whitespace-nowrap">{sal.facultyName}</td>
                  <td className="py-2.5 px-3.5 font-mono text-neutral-600 whitespace-nowrap">{sal.empId}</td>
                  <td className="py-2.5 px-3.5 text-neutral-600 whitespace-nowrap">{sal.designation}</td>
                  <td className="py-2.5 px-3.5 font-mono text-neutral-500 whitespace-nowrap">{sal.accountMasked}</td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-medium text-neutral-900 tabular-nums whitespace-nowrap">
                    ₹{sal.grossSalary.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-medium text-danger tabular-nums whitespace-nowrap">
                    ₹{sal.totalDeductions.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-semibold text-success tabular-nums whitespace-nowrap">
                    ₹{sal.netSalary.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <Badge variant={sal.status === "Disbursed" ? "success" : "warning"} dot>
                      {sal.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                    {sal.status === "Disbursed" ? (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => setActivePayslip(sal)}
                        className="text-brand-600 hover:text-brand-700 hover:underline"
                      >
                        Payslip
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="xs"
                        onClick={() => disburseSalary(sal.id)}
                      >
                        Release Pay
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSalaries.length === 0 && (
          <div className="p-6">
            <EmptyState
              icon={CreditCard}
              title="No payroll records found"
              description="Adjust your search criteria or switch status filter."
              action={{
                label: "Reset Search",
                onClick: () => {
                  setSearchTerm("");
                  setStatusFilter("All");
                },
              }}
            />
          </div>
        )}
      </div>

      {/* Modal: Printable Official NIT Payslip */}
      {activePayslip && (
        <Modal
          isOpen={!!activePayslip}
          onClose={() => setActivePayslip(null)}
          title={`Salary Payslip: ${activePayslip.facultyName} (${activePayslip.month})`}
          size="lg"
          footer={
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  window.print();
                  showToast("Print initiated", `Payslip ${activePayslip.payslipNo}`);
                }}
                leftIcon={<Printer className="w-3.5 h-3.5" />}
              >
                Print Slip
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  showToast("Payslip Downloaded", `Slip ${activePayslip.payslipNo}`);
                  setActivePayslip(null);
                }}
                leftIcon={<Download className="w-3.5 h-3.5" />}
              >
                Download PDF
              </Button>
            </div>
          }
        >
          {renderPayslipContent(activePayslip)}
        </Modal>
      )}
    </div>
  );
}
