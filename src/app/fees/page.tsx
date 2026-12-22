"use client";

import React, { useMemo, useState } from "react";
import {
  CreditCard,
  Download,
  Search,
  Receipt,
  Printer,
  Smartphone,
  Landmark,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { FeeRecord } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { InlineCallout } from "@/components/ui/InlineCallout";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { formatINR, formatShortDate } from "@/lib/tokens";
import { isValidFeeAmount } from "@/lib/validation";

export default function FeesPage() {
  const {
    authUser,
    activePortal,
    fees,
    markFeePaid,
    payStudentFee,
    grantFeeClearance,
    showToast,
  } = useDepartment();

  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(50000);
  const [amountError, setAmountError] = useState<string | undefined>(undefined);
  const [selectedMethod, setSelectedMethod] = useState<
    "UPI" | "Net Banking" | "Debit Card" | "NEFT"
  >("UPI");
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

  const studentFeeRecord: FeeRecord | null =
    fees.find((f) => authUser?.loginId && f.usn === authUser.loginId) || fees[0] || null;

  const totalCollected = useMemo(
    () => fees.reduce((acc, f) => acc + f.paidAmount, 0),
    [fees]
  );
  const totalPending = useMemo(
    () => fees.reduce((acc, f) => acc + f.pendingAmount, 0),
    [fees]
  );
  const totalReceivable = totalCollected + totalPending;
  const clearanceRate =
    totalReceivable > 0 ? ((totalCollected / totalReceivable) * 100).toFixed(1) : "0";

  const filteredFees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return fees.filter((f) => {
      const matchesSearch =
        !q || f.studentName.toLowerCase().includes(q) || f.usn.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || f.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [fees, searchTerm, statusFilter]);

  const handleConfirmPayment = () => {
    if (!studentFeeRecord) return;
    if (!isValidFeeAmount(paymentAmount, studentFeeRecord.pendingAmount)) {
      setAmountError(
        `Enter a valid amount between ₹1 and ${formatINR(studentFeeRecord.pendingAmount)}.`
      );
      return;
    }
    setAmountError(undefined);
    setIsProcessingPayment(true);
    setTimeout(() => {
      payStudentFee(studentFeeRecord.id, paymentAmount, selectedMethod);
      setIsProcessingPayment(false);
      setShowPaymentModal(false);

      setActiveReceipt({
        receiptNo: `NIT-REC-${Date.now().toString().slice(-6)}`,
        studentName: studentFeeRecord.studentName,
        usn: studentFeeRecord.usn,
        semester: `Semester ${studentFeeRecord.semester}`,
        amount: paymentAmount,
        date: new Date().toISOString().split("T")[0],
        paymentMethod: selectedMethod,
        transactionId: `TXN-NIT-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      });
    }, 600);
  };

  const handleExportLedgerCSV = (rows: FeeRecord[]) => {
    const csvRows = [
      ["Student", "USN", "Semester", "Total Tariff", "Paid", "Balance Due", "Due Date", "Status"],
      ...rows.map((f) => [
        f.studentName,
        f.usn,
        `Sem ${f.semester}`,
        f.totalFee,
        f.paidAmount,
        f.pendingAmount,
        f.dueDate,
        f.status,
      ]),
    ];
    const encoded = encodeURI(
      "data:text/csv;charset=utf-8," + csvRows.map((r) => r.join(",")).join("\n")
    );
    const a = document.createElement("a");
    a.setAttribute("href", encoded);
    a.setAttribute("download", "CSE_Fee_Ledger_2026.csv");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Exporting Ledger", "Fee audit report CSV generated.");
  };

  // Student Portal View
  if (activePortal === "Student") {
    if (!studentFeeRecord) {
      return (
        <StaggerGroup className="space-y-6 font-sans pb-10">
          <StaggerItem>
            <PageHeader
              breadcrumbs={[{ label: "Finance" }, { label: "Fees & Payments" }]}
              title="Fees & Financial Ledger"
              subtitle="Student fee assessment, installment receipts, and clearance records."
              meta={<span className="font-mono text-xs text-neutral-600">{authUser?.loginId || "-"}</span>}
            />
          </StaggerItem>
          <StaggerItem>
            <div className="bento-card p-8 bg-surface text-center space-y-2">
              <p className="font-serif text-lg text-neutral-900">No fee invoices issued yet</p>
              <p className="text-xs text-neutral-500 max-w-md mx-auto">
                Your semester tuition assessment and receipts will appear here once generated by Administration.
              </p>
            </div>
          </StaggerItem>
        </StaggerGroup>
      );
    }

    const isCleared = studentFeeRecord.pendingAmount === 0;
    const dueMs = new Date(studentFeeRecord.dueDate).getTime();
    const overdueDays = !Number.isNaN(dueMs)
      ? Math.max(0, Math.floor((Date.now() - dueMs) / 86400000))
      : 0;
    const paidPct = Math.round(
      (studentFeeRecord.paidAmount / Math.max(studentFeeRecord.totalFee, 1)) * 100
    );

    return (
      <StaggerGroup className="space-y-6 font-sans pb-10">
        <StaggerItem>
          <PageHeader
            breadcrumbs={[{ label: "My Account", href: "/settings" }, { label: "Fees & Payments" }]}
            title="Fees & Financial Ledger"
            subtitle={`Semester V B.Tech CSE · Session ${studentFeeRecord.academicYear}`}
            meta={
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-neutral-700">
                  {studentFeeRecord.usn}
                </span>
                <span className="text-neutral-300">·</span>
                <StatusDot
                  variant={isCleared ? "success" : overdueDays > 0 ? "danger" : "warning"}
                  label={
                    isCleared
                      ? "Dues Cleared"
                      : overdueDays > 0
                        ? `Overdue by ${overdueDays} days`
                        : "Installment Due"
                  }
                />
              </div>
            }
            actions={
              <div className="flex flex-wrap items-center gap-2">
                {studentFeeRecord.receiptNo && (
                  <Button
                    variant="secondary"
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
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Download}
                  onClick={() => handleExportLedgerCSV([studentFeeRecord])}
                >
                  Export Fee Ledger
                </Button>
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
            }
          />
        </StaggerItem>

        {!isCleared && (
          <StaggerItem>
            <InlineCallout
              id="student-fee-overdue"
              severity={overdueDays > 0 ? "critical" : "warning"}
              title={`Semester V Installment 2 Pending: ${formatINR(studentFeeRecord.pendingAmount)}`}
              metric={overdueDays > 0 ? `${overdueDays}d overdue` : `Due ${formatShortDate(studentFeeRecord.dueDate)}`}
              description={`Scheduled deadline was ${formatShortDate(studentFeeRecord.dueDate)}. Settle remaining tuition to unlock CIE-1 admit slip without late surcharge.`}
              actionLabel="Pay Now"
              onAction={() => {
                setPaymentAmount(studentFeeRecord.pendingAmount);
                setShowPaymentModal(true);
              }}
            />
          </StaggerItem>
        )}

        {/* Asymmetric Bento Summary */}
        <StaggerItem>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <StatCard
              variant="actionable"
              label="Outstanding Balance Payable"
              value={
                <CountUpNumber
                  value={studentFeeRecord.pendingAmount}
                  prefix="₹"
                  indianFormat
                />
              }
              trend={{
                label: isCleared
                  ? "Cleared · Hall Ticket ready"
                  : `Due ${formatShortDate(studentFeeRecord.dueDate)} · Provisional hold`,
                tone: isCleared ? "success" : "danger",
              }}
              className="lg:col-span-5"
              action={
                !isCleared ? (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={CreditCard}
                    onClick={() => {
                      setPaymentAmount(studentFeeRecord.pendingAmount);
                      setShowPaymentModal(true);
                    }}
                  >
                    Pay Now
                  </Button>
                ) : (
                  <StatusDot variant="success" label="Cleared for CIE-1" />
                )
              }
            />

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                variant="compact"
                label="Semester Tariff"
                value={<CountUpNumber value={studentFeeRecord.totalFee} prefix="₹" indianFormat />}
                trend={{ label: "Standard tuition + exam", tone: "neutral" }}
              />
              <StatCard
                variant="compact"
                label="Amount Paid"
                value={<CountUpNumber value={studentFeeRecord.paidAmount} prefix="₹" indianFormat />}
                trend={{ label: `${paidPct}% verified`, tone: "success" }}
              />
              <StatCard
                variant="compact"
                label="Exam Clearance"
                value={isCleared ? "Cleared" : "Provisional"}
                trend={{
                  label: isCleared ? "Hall Ticket ready" : "Clear prior to CIE-1",
                  tone: isCleared ? "success" : "warning",
                }}
              />
            </div>
          </div>
        </StaggerItem>

        {/* Fee Breakdown Table */}
        <StaggerItem>
          <div className="rounded-[14px] bg-surface shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Fee Structure &amp; Installments
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Itemized institutional assessment for Odd Semester 2026–27
                </p>
              </div>
              <Badge variant="neutral">Odd Semester 2026–27</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-border-subtle text-neutral-500 font-semibold uppercase text-[11px] tracking-[0.06em]">
                  <tr>
                    <th className="py-2.5 px-4">Item / Description</th>
                    <th className="py-2.5 px-4 text-right">Standard Tariff</th>
                    <th className="py-2.5 px-4 text-right">Paid</th>
                    <th className="py-2.5 px-4 text-right">Balance</th>
                    <th className="py-2.5 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  <tr className="h-12 hover:bg-row-hover transition-colors">
                    <td className="py-2.5 px-4 font-medium text-neutral-900">
                      Tuition Fee (Term 1)
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-neutral-700">
                      ₹75,000
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-success font-medium">
                      ₹75,000
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-neutral-500">
                      ₹0
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <StatusDot variant="success" label="Cleared" />
                    </td>
                  </tr>
                  <tr className="h-12 hover:bg-row-hover transition-colors">
                    <td className="py-2.5 px-4 font-medium text-neutral-900">
                      Lab &amp; Computing Infrastructure
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-neutral-700">
                      ₹30,000
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-neutral-500">
                      {isCleared ? "₹30,000" : "₹0"}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-danger font-medium">
                      {isCleared ? "₹0" : "₹30,000"}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <StatusDot
                        variant={isCleared ? "success" : "warning"}
                        label={isCleared ? "Cleared" : "Pending"}
                      />
                    </td>
                  </tr>
                  <tr className="h-12 hover:bg-row-hover transition-colors">
                    <td className="py-2.5 px-4 font-medium text-neutral-900">
                      Library &amp; University Examination Fee
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-neutral-700">
                      ₹20,000
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-neutral-500">
                      {isCleared ? "₹20,000" : "₹0"}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-danger font-medium">
                      {isCleared ? "₹0" : "₹20,000"}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <StatusDot
                        variant={isCleared ? "success" : "warning"}
                        label={isCleared ? "Cleared" : "Pending"}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </StaggerItem>

        {/* Payment Modal */}
        <Modal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          title="Record Fee Payment"
          description={`Navodaya Institute of Technology · USN: ${studentFeeRecord.usn}`}
          footer={
            <>
              <Button variant="secondary" size="sm" onClick={() => setShowPaymentModal(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={isProcessingPayment}
                onClick={handleConfirmPayment}
              >
                Confirm &amp; Pay {formatINR(paymentAmount)}
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <FormField
              label="Payment Amount (₹)"
              required
              error={amountError}
              hint={`Total outstanding due: ${formatINR(studentFeeRecord.pendingAmount)}`}
            >
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPaymentAmount(val);
                  if (isValidFeeAmount(val, studentFeeRecord.pendingAmount)) {
                    setAmountError(undefined);
                  }
                }}
                max={studentFeeRecord.pendingAmount}
                min={1}
                className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] focus:outline-none focus:border-brand-600 font-mono tabular-nums"
              />
            </FormField>

            <div>
              <span className="overline-label block mb-1.5">Payment Channel</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "UPI", label: "UPI Instant Pay", icon: Smartphone },
                  { id: "Net Banking", label: "Net Banking", icon: Landmark },
                  { id: "Debit Card", label: "Debit / RuPay", icon: CreditCard },
                  { id: "NEFT", label: "NEFT Challan", icon: Building2 },
                ].map((method) => {
                  const Icon = method.icon;
                  const isSel = selectedMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setSelectedMethod(method.id as typeof selectedMethod)}
                      className={`p-2.5 rounded-[8px] border text-left text-xs transition-all duration-150 active:scale-[0.98] flex items-center gap-2 ${isSel
                        ? "border-brand-600 bg-brand-50 text-brand-700 font-semibold"
                        : "border-border-subtle text-neutral-700 hover:bg-row-hover"
                        }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{method.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-[11px] text-neutral-500 pt-2 border-t border-border-subtle flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-success shrink-0" />
              Direct credit to Navodaya Institute of Technology Secretariat Accounts.
            </p>
          </div>
        </Modal>

        {/* Printable Receipt Modal */}
        {activeReceipt && (
          <Modal
            isOpen
            onClose={() => setActiveReceipt(null)}
            title="Official Fee Payment Receipt"
            description="Navodaya Institute of Technology · Finance & Accounts Cell"
            footer={
              <>
                <Button
                  variant="secondary"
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
            <div className="border border-neutral-300 rounded-[10px] p-4 space-y-3 bg-white text-neutral-900 text-xs">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5">
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
                    Receipt Number
                  </span>
                  <span className="font-mono font-semibold text-neutral-900">
                    {activeReceipt.receiptNo}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-[0.06em] font-semibold block">
                    Date
                  </span>
                  <span className="font-mono text-neutral-700">
                    {formatShortDate(activeReceipt.date)}
                  </span>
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
                  <span className="font-mono text-success tabular-nums">
                    {formatINR(activeReceipt.amount)}
                  </span>
                </div>
              </div>

              <div className="pt-2.5 flex items-center justify-between border-t border-neutral-200">
                <StatusDot variant="success" label="Verified & Reconciled" />
                <span className="text-[11px] text-neutral-500 text-right">
                  Accounts Officer, NIT Secretariat
                </span>
              </div>
            </div>
          </Modal>
        )}
      </StaggerGroup>
    );
  }

  // HOD & Administration Portal View
  const adminColumns: DataTableColumn<FeeRecord>[] = [
    {
      key: "studentName",
      header: "Student Name",
      sortable: true,
      sortValue: (f) => f.studentName,
      cell: (f) => <span className="font-medium text-neutral-900">{f.studentName}</span>,
    },
    {
      key: "usn",
      header: "Roll No / USN",
      sortable: true,
      sortValue: (f) => f.usn,
      cell: (f) => <span className="font-mono text-neutral-600">{f.usn}</span>,
    },
    {
      key: "semester",
      header: "Semester",
      sortable: true,
      sortValue: (f) => f.semester,
      cell: (f) => <span className="text-neutral-600 tabular-nums">Sem {f.semester}</span>,
    },
    {
      key: "totalFee",
      header: "Total Tariff",
      align: "right",
      sortable: true,
      sortValue: (f) => f.totalFee,
      cell: (f) => (
        <span className="font-mono tabular-nums text-neutral-700">{formatINR(f.totalFee)}</span>
      ),
    },
    {
      key: "paidAmount",
      header: "Paid",
      align: "right",
      sortable: true,
      sortValue: (f) => f.paidAmount,
      cell: (f) => (
        <span className="font-mono tabular-nums text-success font-medium">
          {formatINR(f.paidAmount)}
        </span>
      ),
    },
    {
      key: "pendingAmount",
      header: "Balance Due",
      align: "right",
      sortable: true,
      sortValue: (f) => f.pendingAmount,
      cell: (f) => (
        <span className="font-mono tabular-nums text-danger font-medium">
          {formatINR(f.pendingAmount)}
        </span>
      ),
    },
    {
      key: "dueDate",
      header: "Due Date",
      cell: (f) => (
        <span className="font-mono text-[11px] text-neutral-500 tabular-nums whitespace-nowrap">
          {formatShortDate(f.dueDate)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Clearance",
      align: "right",
      sortable: true,
      sortValue: (f) => f.status,
      cell: (f) => (
        <StatusDot
          variant={
            f.status === "Paid" ? "success" : f.status === "Partial" ? "warning" : "danger"
          }
          label={f.status === "Paid" ? "Cleared" : f.status}
        />
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (fee) =>
        fee.status === "Paid" ? (
          <Button
            variant="secondary"
            size="xs"
            onClick={() =>
              showToast(
                "Receipt Generated",
                `Receipt ${fee.receiptNo || "NIT-REC-001"} generated.`
              )
            }
          >
            Receipt
          </Button>
        ) : activePortal === "HOD" ? (
          <Button variant="secondary" size="xs" onClick={() => grantFeeClearance(fee.id)}>
            Clear Dues
          </Button>
        ) : (
          <Button variant="primary" size="xs" onClick={() => markFeePaid(fee.id)}>
            Record Paid
          </Button>
        ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans pb-10 text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[
            { label: "Finance & Billing", href: "/fees" },
            { label: "Fee Ledger & Collections" },
          ]}
          title="Fee & Payment Management Ledger"
          subtitle="Tuition fee collection tracking, installment receipts, and exam clearance."
          meta={<Badge variant="brand">Accounts &amp; Finance</Badge>}
          actions={
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
              onClick={() => handleExportLedgerCSV(filteredFees)}
            >
              Export Fee Ledger
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            variant="compact"
            label="Total Receivable"
            value={<CountUpNumber value={totalReceivable} prefix="₹" indianFormat />}
            trend={{ label: `${fees.length} students`, tone: "neutral" }}
          />
          <StatCard
            variant="compact"
            label="Total Collected"
            value={<CountUpNumber value={totalCollected} prefix="₹" indianFormat />}
            trend={{ label: "Bank reconciled", tone: "success" }}
          />
          <StatCard
            variant="compact"
            label="Outstanding Dues"
            value={<CountUpNumber value={totalPending} prefix="₹" indianFormat />}
            trend={{ label: "Pending clearance", tone: "danger" }}
          />
          <StatCard
            variant="compact"
            label="Clearance Rate"
            value={<CountUpNumber value={Number(clearanceRate)} decimals={1} suffix="%" />}
            trend={{ label: "Target >80%", tone: "brand" }}
          />
        </div>
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={[
              { id: "All", label: "All", count: fees.length },
              { id: "Paid", label: "Paid", count: fees.filter((f) => f.status === "Paid").length },
              {
                id: "Partial",
                label: "Partial",
                count: fees.filter((f) => f.status === "Partial").length,
              },
              {
                id: "Pending",
                label: "Pending",
                count: fees.filter((f) => f.status === "Pending").length,
              },
            ]}
            activeId={statusFilter}
            onChange={setStatusFilter}
            layoutId="fees-status-tabs"
          />

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student name or USN..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[8px] focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>
        </div>

        <DataTable
          data={filteredFees}
          columns={adminColumns}
          keyExtractor={(f) => f.id}
          onExportCsv={handleExportLedgerCSV}
          emptyTitle="No fee records match criteria"
          emptyDescription="Reset search or status filter to inspect all institutional accounts."
          emptyActionLabel="Reset Filter"
          onEmptyAction={() => {
            setSearchTerm("");
            setStatusFilter("All");
          }}
        />
      </StaggerItem>
    </StaggerGroup>
  );
}
