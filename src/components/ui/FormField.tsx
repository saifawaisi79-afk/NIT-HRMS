import React from "react";

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  children,
  className = "",
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="flex items-center justify-between text-xs font-medium text-neutral-700"
      >
        <span>
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </span>
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-[11px] font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11px] text-neutral-500">{hint}</p>
      ) : null}
    </div>
  );
};
