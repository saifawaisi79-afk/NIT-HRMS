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
    <div className="space-y-4 text-xs text-slate-800">
      {/* Bio Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded">
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium block">Employee Name</span>
          <span className="font-semibold text-slate-900">{record.facultyName}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium block">Employee ID</span>
          <span className="font-mono font-semibold text-slate-900">{record.empId}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium block">Designation</span>
          <span className="font-semibold text-slate-900">{record.designation}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium block">Pay Level</span>
          <span className="font-mono font-semibold text-brand">{record.payLevel}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium block">Bank &amp; Branch</span>
          <span className="font-semibold text-slate-900">SBI NIT Campus</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium block">Account No.</span>
          <span className="font-mono font-semibold text-slate-900">{record.accountMasked}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium block">PAN Number</span>
          <span className="font-mono font-semibold text-slate-900">{record.panNumber}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium block">Payslip No.</span>
          <span className="font-mono font-semibold text-slate-900">{record.payslipNo}</span>
        </div>
      </div>

      {/* Tables: Earnings vs Deductions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="border border-slate-200 rounded overflow-hidden">
          <div className="bg-slate-100 px-3 py-2 font-bold text-slate-900 flex justify-between">
            <span>EARNINGS</span>
            <span>AMOUNT (₹)</span>
          </div>
          <div className="p-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-600">Basic Pay:</span>
              <span className="font-semibold tabular-nums">₹{record.basicPay.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Dearness Allowance (50%):</span>
              <span className="font-semibold tabular-nums">₹{record.da.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">House Rent Allowance:</span>
              <span className="font-semibold tabular-nums">₹{record.hra.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Special Allowance:</span>
              <span className="font-semibold tabular-nums">₹{record.specialAllowance.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Research Fellowship:</span>
              <span className="font-semibold tabular-nums">₹{record.researchAllowance.toLocaleString("en-IN")}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-bold">
              <span>Gross Earnings:</span>
              <span className="text-emerald-700 tabular-nums">₹{record.grossSalary.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        <div className="border border-slate-200 rounded overflow-hidden">
          <div className="bg-slate-100 px-3 py-2 font-bold text-slate-900 flex justify-between">
            <span>DEDUCTIONS</span>
            <span>AMOUNT (₹)</span>
          </div>
          <div className="p-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-600">NPS / Employee PF:</span>
              <span className="font-semibold tabular-nums">₹{record.pfDeduction.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Income Tax (TDS):</span>
              <span className="font-semibold tabular-nums">₹{record.tdsDeduction.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Professional Tax:</span>
              <span className="font-semibold tabular-nums">₹{record.professionalTax.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Medical Scheme:</span>
              <span className="font-semibold tabular-nums">₹0</span>
            </div>
            <div className="pt-7 border-t border-slate-200 flex justify-between font-bold">
              <span>Total Deductions:</span>
              <span className="text-rose-700 tabular-nums">₹{record.totalDeductions.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Net Salary Highlight */}
      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-bold text-emerald-950 block">NET TAKE-HOME SALARY</span>
          <span className="text-[11px] text-emerald-800">
            {amountInWords(record.netSalary)}
          </span>
        </div>
        <div className="text-xl font-bold text-emerald-700 tabular-nums">
          ₹{record.netSalary.toLocaleString("en-IN")}
        </div>
      </div>

      {/* Authentication Footer */}
      <div className="pt-2 flex items-center justify-between text-[11px] border-t border-slate-200">
        <Badge variant="success" dot>
          NIT Payroll Cell Certified
        </Badge>
        <div className="text-right text-slate-500">
          <p className="font-semibold text-slate-800">Registrar &amp; Accounts Officer</p>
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
      <div className="space-y-5 animate-fade-in text-slate-800">
        <Breadcrumbs items={[{ label: "Faculty" }, { label: "Salary & Compensation", href: "/salary" }]} />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Salary &amp; Compensation
              </h1>
              <Badge variant="brand">7th Pay Commission Scale</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentFacultySalary.facultyName} • Emp ID: <span className="font-mono font-medium text-slate-800">{currentFacultySalary.empId}</span> • {currentFacultySalary.designation} ({currentFacultySalary.payLevel})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-800 outline-none cursor-pointer focus:border-slate-500"
              >
                {facultySalaries.map((s) => (
                  <option key={s.id} value={s.month}>
                    {s.month}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
          <div className="p-3.5 rounded-lg bg-white border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 uppercase">Gross Salary</span>
            <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">
              ₹{currentFacultySalary.grossSalary.toLocaleString("en-IN")}
            </p>
            <span className="text-[10px] text-slate-500">Basic + DA (50%) + HRA</span>
          </div>

          <div className="p-3.5 rounded-lg bg-white border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 uppercase">Total Deductions</span>
            <p className="text-xl font-bold text-rose-700 mt-0.5 tabular-nums">
              ₹{currentFacultySalary.totalDeductions.toLocaleString("en-IN")}
            </p>
            <span className="text-[10px] text-rose-600">NPS + TDS + Professional Tax</span>
          </div>

          <div className="p-3.5 rounded-lg bg-white border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 uppercase">Net Disbursed Pay</span>
            <p className="text-xl font-bold text-emerald-700 mt-0.5 tabular-nums">
              ₹{currentFacultySalary.netSalary.toLocaleString("en-IN")}
            </p>
            <span className="text-[10px] text-emerald-600">
              {isDisbursed ? `Credited on ${currentFacultySalary.disbursementDate}` : "Processing Transfer"}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-white border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 uppercase">Annual CTC Sanctioned</span>
            <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">₹23.12 Lakhs</p>
            <span className="text-[10px] text-slate-500">AY 2026–27 Schedule</span>
          </div>
        </div>

        {/* Credit Confirmation Banner */}
        <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-950">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <div>
              <p className="font-semibold">
                {currentFacultySalary.month} Salary Disbursed: ₹{currentFacultySalary.netSalary.toLocaleString("en-IN")}
              </p>
              <p className="text-emerald-800 text-[11px] mt-0.5">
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
          <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Earnings &amp; Allowances</h3>
                <p className="text-[11px] text-slate-500">Approved 7th CPC Level 12 Structure</p>
              </div>
              <Badge variant="brand">Gross Components</Badge>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">Basic Pay</p>
                  <p className="text-[10px] text-slate-400">Level 12 Index 1</p>
                </div>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ₹{currentFacultySalary.basicPay.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">Dearness Allowance (DA)</p>
                  <p className="text-[10px] text-slate-400">50% of Basic Pay</p>
                </div>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ₹{currentFacultySalary.da.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">House Rent Allowance (HRA)</p>
                  <p className="text-[10px] text-slate-400">27% Category X/Y</p>
                </div>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ₹{currentFacultySalary.hra.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">Special Academic Allowance</p>
                  <p className="text-[10px] text-slate-400">Teaching Allowance</p>
                </div>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ₹{currentFacultySalary.specialAllowance.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">Research &amp; Innovation Grant</p>
                  <p className="text-[10px] text-slate-400">Monthly Fellowship</p>
                </div>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ₹{currentFacultySalary.researchAllowance.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-900">Total Gross Earnings</span>
              <span className="text-emerald-700 tabular-nums">
                ₹{currentFacultySalary.grossSalary.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Statutory Deductions</h3>
                <p className="text-[11px] text-slate-500">Provident fund, tax withholdings</p>
              </div>
              <Badge variant="danger">Withholdings</Badge>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">National Pension Scheme (NPS / PF)</p>
                  <p className="text-[10px] text-slate-400">10% of Basic+DA</p>
                </div>
                <span className="font-semibold text-rose-700 tabular-nums">
                  ₹{currentFacultySalary.pfDeduction.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">Income Tax (TDS)</p>
                  <p className="text-[10px] text-slate-400">Monthly Tax Withholding</p>
                </div>
                <span className="font-semibold text-rose-700 tabular-nums">
                  ₹{currentFacultySalary.tdsDeduction.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">Professional Tax (PT)</p>
                  <p className="text-[10px] text-slate-400">State Statutory Standard</p>
                </div>
                <span className="font-semibold text-rose-700 tabular-nums">
                  ₹{currentFacultySalary.professionalTax.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">Campus Medical Insurance</p>
                  <p className="text-[10px] text-slate-400">NIT Contributory Scheme</p>
                </div>
                <span className="font-semibold text-slate-500 tabular-nums">₹0 (Subsidized)</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-900">Total Monthly Deductions</span>
              <span className="text-rose-700 tabular-nums">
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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Payroll & Salary", href: "/salary" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Payroll &amp; Salary Administration
            </h1>
            <Badge variant="brand">Dean Office &amp; Accounts</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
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
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Total Payroll Allocation</span>
          <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">₹1.24 Cr</p>
          <span className="text-[10px] text-slate-500">142 Teaching &amp; Staff Members</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Disbursed to Date</span>
          <p className="text-xl font-bold text-emerald-700 mt-0.5 tabular-nums">₹1.18 Cr</p>
          <span className="text-[10px] text-emerald-600">95.2% via SBI NEFT Batch</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Pending Processing</span>
          <p className="text-xl font-bold text-amber-700 mt-0.5 tabular-nums">₹6.5 Lakhs</p>
          <span className="text-[10px] text-amber-600">Visiting &amp; Ad-hoc Cadre</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Statutory Withholdings</span>
          <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">₹31.8 Lakhs</p>
          <span className="text-[10px] text-slate-500">Remitted to ITD &amp; EPFO</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search employee by name or ID..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md outline-none focus:border-slate-500"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            {["All", "Disbursed", "Processing", "On Hold"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 font-medium rounded-md transition ${
                  statusFilter === st
                    ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-2.5 px-3">Employee Name</th>
                <th className="py-2.5 px-3">Emp ID</th>
                <th className="py-2.5 px-3">Designation</th>
                <th className="py-2.5 px-3">Bank A/C</th>
                <th className="py-2.5 px-3 text-right">Gross Pay</th>
                <th className="py-2.5 px-3 text-right">Deductions</th>
                <th className="py-2.5 px-3 text-right">Net Disbursed</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSalaries.map((sal) => (
                <tr key={sal.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{sal.facultyName}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-700">{sal.empId}</td>
                  <td className="py-2.5 px-3 text-slate-600">{sal.designation}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">{sal.accountMasked}</td>
                  <td className="py-2.5 px-3 text-right font-medium text-slate-900 tabular-nums">
                    ₹{sal.grossSalary.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-medium text-rose-700 tabular-nums">
                    ₹{sal.totalDeductions.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-700 tabular-nums">
                    ₹{sal.netSalary.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3">
                    <Badge variant={sal.status === "Disbursed" ? "success" : "warning"} dot>
                      {sal.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {sal.status === "Disbursed" ? (
                      <button
                        onClick={() => setActivePayslip(sal)}
                        className="px-2 py-1 text-xs font-medium text-brand hover:underline"
                      >
                        Payslip
                      </button>
                    ) : (
                      <button
                        onClick={() => disburseSalary(sal.id)}
                        className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-medium transition"
                      >
                        Release Pay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSalaries.length === 0 && (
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
