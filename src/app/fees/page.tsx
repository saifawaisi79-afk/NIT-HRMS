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
  Printer,
  Smartphone,
  Landmark,
  Building2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { FeeRecord } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function FeesPage() {
  const {
    activePortal,
    currentUser,
    fees,
    markFeePaid,
    payStudentFee,
    grantFeeClearance,
    showToast,
  } = useDepartment();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(50000);
  const [selectedMethod, setSelectedMethod] = useState<"UPI" | "Net Banking" | "Debit Card" | "NEFT">("UPI");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [activeReceipt, setActiveReceipt] = useState<{
    receiptNo: string;
    studentName: string;
    usn: string;
    semester: string;
    amount: number;
    date: string;
    paymentMethod: string;
    transactionId: string;
  } | null>(null);

  const studentFeeRecord: FeeRecord =
    fees.find((f) => f.usn === "1NT23CS042" || f.studentName.toLowerCase().includes("saif")) ||
    fees[0] || {
      id: "fee-saif",
      studentName: "Saif Awaisi",
      usn: "1NT23CS042",
      semester: 5,
      academicYear: "2026-27",
      totalFee: 125000,
      paidAmount: 75000,
      pendingAmount: 50000,
      dueDate: "2026-09-30",
      status: "Partial",
      receiptNo: "NIT-CSE-REC-2026-0942",
      paymentDate: "2026-08-14",
    };

  const totalCollected = fees.reduce((acc, f) => acc + f.paidAmount, 0);
  const totalPending = fees.reduce((acc, f) => acc + f.pendingAmount, 0);
  const totalReceivable = totalCollected + totalPending;
  const clearanceRate = totalReceivable > 0 ? ((totalCollected / totalReceivable) * 100).toFixed(1) : "0";

  const filteredFees = fees.filter((f) => {
    const matchesSearch =
      f.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.usn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || f.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleConfirmPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      payStudentFee(studentFeeRecord.id, paymentAmount, selectedMethod);
      setIsProcessingPayment(false);
      setShowPaymentModal(false);

      setActiveReceipt({
        receiptNo: `NIT-REC-${Date.now().toString().slice(-6)}`,
        studentName: studentFeeRecord.studentName,
        usn: studentFeeRecord.usn,
        semester: "Semester V (B.Tech CSE)",
        amount: paymentAmount,
        date: new Date().toISOString().split("T")[0],
        paymentMethod: selectedMethod,
        transactionId: `TXN-NIT-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      });
    }, 800);
  };

  // =========================================================================
  // VIEW 1: STUDENT PORTAL VIEW
  // =========================================================================
  if (activePortal === "Student") {
    const isCleared = studentFeeRecord.pendingAmount === 0;

    return (
      <div className="space-y-5 animate-fade-in font-sans pb-10">
        <Breadcrumbs
          items={[
            { label: "My Account", href: "/settings" },
            { label: "Fees & Payment Ledger" },
          ]}
        />

        {/* Student Fee Header */}
        <div className="p-4 sm:p-5 bg-surface border border-neutral-200 border-t-[3px] border-t-brand-700 rounded-[10px] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="page-title">
                Fees &amp; Financial Ledger
              </h1>
              <Badge variant={isCleared ? "success" : "warning"} size="sm" dot>
                {isCleared ? "Dues Cleared" : "Outstanding Balance"}
              </Badge>
            </div>
            <p className="text-xs text-neutral-600 mt-0.5">
              {studentFeeRecord.studentName} • USN: <span className="font-mono font-semibold text-neutral-900">{studentFeeRecord.usn}</span>
            </p>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Academic Session {studentFeeRecord.academicYear} • Semester V B.Tech (Computer Science &amp; Engineering)
            </p>
          </div>

          <div className="flex items-center gap-2">
            {studentFeeRecord.receiptNo && (
              <Button
                variant="outline"
                size="sm"
                icon={Receipt}
                onClick={() =>
                  setActiveReceipt({
                    receiptNo: studentFeeRecord.receiptNo!,
                    studentName: studentFeeRecord.studentName,
                    usn: studentFeeRecord.usn,
                    semester: "Semester V (B.Tech CSE)",
                    amount: studentFeeRecord.paidAmount,
                    date: studentFeeRecord.paymentDate || "2026-08-14",
                    paymentMethod: "Net Banking (SBI)",
                    transactionId: "TXN-NIT-CSE-89104",
                  })
                }
              >
                Latest Receipt
              </Button>
            )}

            {!isCleared && (
              <Button
                variant="primary"
                size="sm"
                icon={CreditCard}
                onClick={() => {
                  setPaymentAmount(studentFeeRecord.pendingAmount);
                  setShowPaymentModal(true);
                }}
              >
                Pay Outstanding Dues
              </Button>
            )}
          </div>
        </div>

        {/* 4 Summary Cards */}
        <div className="grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] flex flex-col">
            <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">
              Semester Tariff
            </span>
            <p className="stat-value mt-1 whitespace-nowrap">
              ₹{studentFeeRecord.totalFee.toLocaleString("en-IN")}
            </p>
            <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">Standard Tuition &amp; Exam Fee</span>
          </div>

          <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] flex flex-col">
            <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">
              Amount Paid
            </span>
            <p className="stat-value text-success mt-1 whitespace-nowrap">
              ₹{studentFeeRecord.paidAmount.toLocaleString("en-IN")}
            </p>
            <span className="text-[11px] text-success font-medium block mt-auto pt-1">
              {((studentFeeRecord.paidAmount / studentFeeRecord.totalFee) * 100).toFixed(0)}% Received &amp; Verified
            </span>
          </div>

          <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] flex flex-col">
            <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">
              Balance Pending
            </span>
            <p className={`stat-value mt-1 whitespace-nowrap ${isCleared ? "text-success" : "text-danger"}`}>
              ₹{studentFeeRecord.pendingAmount.toLocaleString("en-IN")}
            </p>
            <span className={`text-[11px] font-medium block mt-auto pt-1 ${isCleared ? "text-success" : "text-danger"}`}>
              {isCleared ? "Zero balance" : `Due by ${studentFeeRecord.dueDate}`}
            </span>
          </div>

          <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] flex flex-col">
            <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">
              Exam Clearance
            </span>
            <div className="flex items-center gap-1.5 mt-1.5">
              <Badge variant={isCleared ? "success" : "warning"} size="md" dot>
                {isCleared ? "Cleared for CIE" : "Provisional Hold"}
              </Badge>
            </div>
            <span className="text-[11px] text-neutral-500 font-medium mt-1.5 block">
              {isCleared ? "Hall Ticket generated" : "Clear dues prior to CIE-1"}
            </span>
          </div>
        </div>

        {/* Due Notice Banner if pending */}
        {!isCleared && (
          <div className="p-3.5 rounded-[10px] bg-warning-bg border border-warning-border border-l-[3px] border-l-warning-solid flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <p className="font-semibold text-neutral-900">
                  Semester V Installment 2 Pending: <span className="font-mono">₹{studentFeeRecord.pendingAmount.toLocaleString("en-IN")}</span>
                </p>
                <p className="text-warning mt-0.5">
                  Payment is due by {studentFeeRecord.dueDate}. Late submissions after this deadline incur a standard university surcharge.
                </p>
              </div>
            </div>
            <Button
              size="xs"
              variant="primary"
              className="shrink-0"
              onClick={() => {
                setPaymentAmount(studentFeeRecord.pendingAmount);
                setShowPaymentModal(true);
              }}
            >
              Pay Now
            </Button>
          </div>
        )}

        {/* Fee Breakdown Table */}
        <div className="bg-surface border border-neutral-200 rounded-[10px] overflow-hidden">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">
              Fee Structure &amp; Installments
            </h2>
            <Badge variant="neutral" size="sm">
              Odd Semester 2026-27
            </Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 font-semibold uppercase text-[11px] tracking-[0.06em]">
                <tr>
                  <th className="py-2.5 px-3.5">Item / Description</th>
                  <th className="py-2.5 px-3.5 text-right">Standard Tariff (₹)</th>
                  <th className="py-2.5 px-3.5 text-right">Paid (₹)</th>
                  <th className="py-2.5 px-3.5 text-right">Balance (₹)</th>
                  <th className="py-2.5 px-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-normal">
                <tr className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900">Tuition Fee (Term 1)</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-neutral-700">₹75,000</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-success font-medium">₹75,000</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-neutral-500">₹0</td>
                  <td className="py-2.5 px-3.5 text-right">
                    <Badge variant="success" size="sm">Cleared</Badge>
                  </td>
                </tr>
                <tr className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900">Lab &amp; Computing Infrastructure</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-neutral-700">₹30,000</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-neutral-500">₹0</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-danger font-medium">₹30,000</td>
                  <td className="py-2.5 px-3.5 text-right">
                    <Badge variant={isCleared ? "success" : "warning"} size="sm">
                      {isCleared ? "Cleared" : "Pending"}
                    </Badge>
                  </td>
                </tr>
                <tr className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900">Library &amp; University Examination Fee</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-neutral-700">₹20,000</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-neutral-500">₹0</td>
                  <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-danger font-medium">₹20,000</td>
                  <td className="py-2.5 px-3.5 text-right">
                    <Badge variant={isCleared ? "success" : "warning"} size="sm">
                      {isCleared ? "Cleared" : "Pending"}
                    </Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Modal */}
        <Modal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          title="Record Fee Payment"
          description={`National Institute of Technology • USN: ${studentFeeRecord.usn}`}
          footer={
            <>
              <Button variant="outline" size="sm" onClick={() => setShowPaymentModal(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={isProcessingPayment}
                disabled={paymentAmount <= 0}
                onClick={handleConfirmPayment}
              >
                Confirm &amp; Pay ₹{paymentAmount.toLocaleString("en-IN")}
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <div>
              <label className="overline-label block mb-1">
                Payment Amount (₹)
              </label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                max={studentFeeRecord.pendingAmount}
                className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 font-mono tabular-nums"
              />
              <p className="text-[11px] text-neutral-500 mt-1">
                Total outstanding due: <span className="font-mono font-medium">₹{studentFeeRecord.pendingAmount.toLocaleString("en-IN")}</span>
              </p>
            </div>

            <div>
              <label className="overline-label block mb-1">
                Payment Channel
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "UPI", label: "UPI / QR Code", icon: Smartphone },
                  { id: "Net Banking", label: "Internet Banking", icon: Landmark },
                  { id: "Debit Card", label: "Debit Card", icon: CreditCard },
                  { id: "NEFT", label: "NEFT / RTGS Transfer", icon: Landmark },
                ].map((method) => {
                  const Icon = method.icon;
                  const isSel = selectedMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setSelectedMethod(method.id as any)}
                      className={`p-2.5 rounded-[6px] border text-left text-xs transition-colors flex items-center gap-2 ${isSel
                        ? "border-brand-600 bg-brand-50 text-brand-700 font-semibold"
                        : "border-neutral-200 text-neutral-700 hover:bg-row-hover"
                        }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{method.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-[11px] text-neutral-500 pt-2 border-t border-neutral-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-success shrink-0" />
              Direct credit to National Institute of Technology Secretariat Accounts.
            </p>
          </div>
        </Modal>

        {/* Printable Receipt Modal */}
        {activeReceipt && (
          <Modal
            isOpen={true}
            onClose={() => setActiveReceipt(null)}
            title="Official Fee Payment Receipt"
            description="National Institute of Technology • Finance & Accounts Cell"
            footer={
              <>
                <Button
                  variant="outline"
                  size="sm"
                  icon={Printer}
                  onClick={() => {
                    window.print();
                    showToast("Receipt Printed", `Receipt ${activeReceipt.receiptNo} sent to printer.`);
                  }}
                >
                  Print
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={Download}
                  onClick={() => {
                    showToast("Receipt Downloaded", `Receipt ${activeReceipt.receiptNo} downloaded.`);
                    setActiveReceipt(null);
                  }}
                >
                  Download PDF
                </Button>
              </>
            }
          >
            <div className="border border-neutral-200 rounded-[6px] p-4 space-y-3 bg-surface-subtle text-xs">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5">
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Receipt Number</span>
                  <span className="font-mono font-semibold text-neutral-900">{activeReceipt.receiptNo}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">Date</span>
                  <span className="font-mono text-neutral-700">{activeReceipt.date}</span>
                </div>
              </div>

              <div className="divide-y divide-neutral-200 text-xs">
                <div className="py-1.5 flex justify-between">
                  <span className="text-neutral-500">Student Name:</span>
                  <span className="font-medium text-neutral-900">{activeReceipt.studentName}</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-neutral-500">USN / Roll No:</span>
                  <span className="font-mono font-medium text-neutral-900">{activeReceipt.usn}</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-neutral-500">Program / Semester:</span>
                  <span className="text-neutral-800">{activeReceipt.semester}</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-neutral-500">Channel / Method:</span>
                  <span className="text-neutral-800">{activeReceipt.paymentMethod}</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-neutral-500">Transaction ID:</span>
                  <span className="font-mono text-neutral-700">{activeReceipt.transactionId}</span>
                </div>
                <div className="py-2 flex justify-between items-center text-sm font-semibold border-t border-neutral-200 pt-2.5">
                  <span className="text-neutral-900">Total Amount Credited:</span>
                  <span className="font-mono text-success tabular-nums">₹{activeReceipt.amount.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="pt-2.5 flex items-center justify-between border-t border-neutral-200">
                <Badge variant="success" size="sm" dot>
                  Verified &amp; Reconciled
                </Badge>
                <span className="text-[11px] text-neutral-500 text-right">
                  Accounts Officer, NIT Secretariat
                </span>
              </div>
            </div>
          </Modal>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 2 & 3: HOD AND ADMINISTRATION PORTAL VIEW
  // =========================================================================
  return (
    <div className="space-y-5 animate-fade-in font-sans pb-10 text-neutral-800">
      <Breadcrumbs
        items={[
          { label: "Institutional Finance", href: "/fees" },
          { label: "Fee Ledger & Collections" },
        ]}
      />

      {/* Header */}
      <div className="p-4 sm:p-5 bg-surface border border-neutral-200 border-t-[3px] border-t-brand-700 rounded-[10px] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Fee &amp; Payment Management Ledger
            </h1>
            <Badge variant="brand" size="sm">
              Accounts &amp; Finance
            </Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Tuition fee payment collection tracking, installment receipts, and examination hall ticket clearance
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={Download}
          className="self-start md:self-auto shrink-0"
          onClick={() => showToast("Exporting Ledger", "Fee audit report CSV generated.")}
        >
          Export Fee Ledger
        </Button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">
            Total Receivable
          </span>
          <p className="stat-value mt-1 whitespace-nowrap">
            ₹{totalReceivable.toLocaleString("en-IN")}
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">{fees.length} Enrolled Students</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">
            Total Collected
          </span>
          <p className="stat-value text-success mt-1 whitespace-nowrap">
            ₹{totalCollected.toLocaleString("en-IN")}
          </p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">Reconciled via Bank Gateway</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">
            Outstanding Dues
          </span>
          <p className="stat-value text-danger mt-1 whitespace-nowrap">
            ₹{totalPending.toLocaleString("en-IN")}
          </p>
          <span className="text-[11px] text-danger font-medium block mt-auto pt-1">Pending Clearance</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">
            Clearance Rate
          </span>
          <p className="stat-value mt-1 whitespace-nowrap">
            {clearanceRate}%
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">Target &gt;80% Achieved</span>
        </div>
      </div>

      {/* Filter and Ledger Table */}
      <div className="bg-surface border border-neutral-200 rounded-[10px] overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student name or USN..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
            />
          </div>

          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-[6px] border border-neutral-200 text-xs max-w-full overflow-x-auto self-start sm:self-auto">
            {["All", "Paid", "Partial", "Pending"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-[5px] text-xs transition-colors whitespace-nowrap ${statusFilter === st
                  ? "bg-surface text-brand-700 font-semibold border border-neutral-200"
                  : "text-neutral-600 hover:text-neutral-900"
                  }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {filteredFees.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No Fee Records Found"
              description={`No student fee records match "${searchTerm}".`}
              actionLabel="Reset Filter"
              onAction={() => { setSearchTerm(""); setStatusFilter("All"); }}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 font-semibold uppercase text-[11px] tracking-[0.06em]">
                <tr>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Student Name</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Roll No / USN</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Semester</th>
                  <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Total Tariff (₹)</th>
                  <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Paid (₹)</th>
                  <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Balance Due (₹)</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Due Date</th>
                  <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Clearance Status</th>
                  <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-normal">
                {filteredFees.map((fee) => (
                  <tr key={fee.id} className="h-11 hover:bg-row-hover transition-colors">
                    <td className="py-2.5 px-3.5 font-medium text-neutral-900 whitespace-nowrap">{fee.studentName}</td>
                    <td className="py-2.5 px-3.5 font-mono text-neutral-600 whitespace-nowrap">{fee.usn}</td>
                    <td className="py-2.5 px-3.5 text-neutral-600 whitespace-nowrap">Sem {fee.semester}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-neutral-700 whitespace-nowrap">₹{fee.totalFee.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-success font-medium whitespace-nowrap">₹{fee.paidAmount.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono tabular-nums text-danger font-medium whitespace-nowrap">₹{fee.pendingAmount.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-3.5 text-neutral-500 font-mono text-[11px] whitespace-nowrap">{fee.dueDate}</td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <Badge
                        variant={fee.status === "Paid" ? "success" : fee.status === "Partial" ? "warning" : "danger"}
                        size="sm"
                      >
                        {fee.status === "Paid" ? "Cleared" : "Hold"}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      {fee.status === "Paid" ? (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => showToast("Receipt Generated", `Receipt ${fee.receiptNo || "NIT-REC-001"} generated.`)}
                        >
                          Receipt
                        </Button>
                      ) : activePortal === "HOD" ? (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => grantFeeClearance(fee.id)}
                        >
                          Clear Dues
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          size="xs"
                          onClick={() => markFeePaid(fee.id)}
                        >
                          Record Paid
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
