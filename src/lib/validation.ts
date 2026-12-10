"use client";

import { useState, useEffect, useCallback } from "react";

/**
 * Standardized Domain Validation Rules for CSE Nexus
 */

/**
 * Validates USN (University Seat Number)
 * VTU / Engineering format: e.g., 1NT23CS042, 1NT21CS001
 * Regex: 1-4 followed by 2 letters (college code), 2 digits (year), 2 letters (branch), 3 digits (roll)
 */
export function isValidUSN(usn: string): boolean {
  if (!usn) return false;
  const clean = usn.trim().toUpperCase();
  const usnRegex = /^[1-4][A-Z]{2}\d{2}[A-Z]{2}\d{3}$/;
  return usnRegex.test(clean);
}

/**
 * Validates Indian Mobile Phone Number (10 digits starting with 6, 7, 8, or 9)
 * Handles optional +91 or 0 prefix
 */
export function isValidIndianPhone(phone: string): boolean {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, "").replace(/^91|^0/, "");
  return /^[6-9]\d{9}$/.test(cleaned);
}

/**
 * Validates Email Address (Standard institutional or general RFC 5322 compatible)
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const clean = email.trim();
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
  return emailRegex.test(clean);
}

/**
 * Validates Academic Marks
 * Must be non-negative numeric and <= maxMarks
 */
export function isValidMarks(marks: number | string, maxMarks: number = 100): boolean {
  const num = typeof marks === "string" ? parseFloat(marks) : marks;
  if (isNaN(num)) return false;
  return num >= 0 && num <= maxMarks;
}

/**
 * Validates Attendance Session Date
 * Cannot be set in the future (> today)
 */
export function isValidAttendanceDate(dateString: string): boolean {
  if (!dateString) return false;
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return date <= today;
}

/**
 * Validates Fee Amount
 * Must be greater than 0, and optionally <= remaining balance
 */
export function isValidFeeAmount(amount: number | string, maxAllowed?: number): boolean {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num) || num <= 0) return false;
  if (maxAllowed !== undefined && num > maxAllowed) return false;
  return true;
}

/**
 * Validates Leave Date Range
 * End date must be >= Start date
 */
export function isValidDateRange(startDate: string, endDate: string): boolean {
  if (!startDate || !endDate) return false;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return false;
  return end >= start;
}

/**
 * Hook to warn users before leaving a page when there are unsaved form changes
 */
export function useUnsavedChangesWarning(isDirty: boolean, message: string = "You have unsaved changes. Are you sure you want to discard them?") {
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = message;
        return message;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, message]);
}

/**
 * Form Validator Hook:
 * - Tracks field values, on-blur validation, errors
 * - Automatically scrolls & moves keyboard focus to the first invalid field on submit
 */
export interface ValidationRule<T> {
  field: keyof T;
  validator: (value: any, allValues: T) => string | null;
}

export function useFormValidation<T extends Record<string, any>>(
  initialValues: T,
  rules: ValidationRule<T>[],
  onSubmit: (values: T) => void | Promise<void>
) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Warn on tab/window close if dirty
  useUnsavedChangesWarning(isDirty && !isSubmitting);

  const validateField = useCallback(
    (field: keyof T, val: any): string | null => {
      const rule = rules.find((r) => r.field === field);
      if (rule) {
        return rule.validator(val, values);
      }
      return null;
    },
    [rules, values]
  );

  const setFieldValue = useCallback(
    (field: keyof T, val: any) => {
      setValues((prev) => {
        const next = { ...prev, [field]: val };
        return next;
      });
      setIsDirty(true);

      // If already touched, validate dynamically
      if (touched[field]) {
        const err = validateField(field, val);
        setErrors((prev) => ({ ...prev, [field]: err || undefined }));
      }
    },
    [touched, validateField]
  );

  const handleBlur = useCallback(
    (field: keyof T) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const err = validateField(field, values[field]);
      setErrors((prev) => ({ ...prev, [field]: err || undefined }));
    },
    [values, validateField]
  );

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    // Mark all as touched and validate all
    const newErrors: Partial<Record<keyof T, string>> = {};
    const newTouched: Partial<Record<keyof T, boolean>> = {};
    let firstInvalidField: keyof T | null = null;

    rules.forEach((r) => {
      newTouched[r.field] = true;
      const err = r.validator(values[r.field], values);
      if (err) {
        newErrors[r.field] = err;
        if (!firstInvalidField) {
          firstInvalidField = r.field;
        }
      }
    });

    setTouched(newTouched);
    setErrors(newErrors);

    if (firstInvalidField) {
      // Focus the first invalid input element
      const el = document.getElementById(String(firstInvalidField)) ||
                 document.querySelector(`[name="${String(firstInvalidField)}"]`) as HTMLElement;
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit(values);
      setIsDirty(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsDirty(false);
  }, [initialValues]);

  return {
    values,
    setValues,
    setFieldValue,
    errors,
    touched,
    handleBlur,
    handleSubmit,
    isSubmitting,
    isDirty,
    resetForm,
  };
}
