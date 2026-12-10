import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ComponentType<{ className?: string }>;
  error?: string;
  helperText?: string;
  label?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ icon: Icon, error, helperText, label, className = "", id, ...props }, ref) => {
    return (
      <div className="w-full space-y-1">
        {label && (
          <label htmlFor={id} className="block text-xs font-medium text-neutral-700">
            {label}
            {props.required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-neutral-400">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <input
            id={id}
            ref={ref}
            className={`w-full h-9 text-xs bg-surface text-neutral-900 border rounded-[8px] transition-all placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 focus:ring-offset-1 disabled:bg-neutral-50 disabled:text-neutral-400 ${
              Icon ? "pl-8 pr-3" : "px-3"
            } ${error ? "border-danger focus:ring-danger focus:border-danger" : "border-neutral-200"} ${className}`}
            {...props}
          />
        </div>
        {error ? (
          <p className="text-[11px] text-danger">{error}</p>
        ) : helperText ? (
          <p className="text-[11px] text-neutral-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, children, className = "", id, ...props }, ref) => {
    return (
      <div className="w-full space-y-1">
        {label && (
          <label htmlFor={id} className="block text-xs font-medium text-neutral-700">
            {label}
            {props.required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}
        <select
          id={id}
          ref={ref}
          className={`w-full h-9 text-xs bg-surface text-neutral-900 border rounded-[8px] transition-all focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 focus:ring-offset-1 px-3 disabled:bg-neutral-50 disabled:text-neutral-400 ${
            error ? "border-danger focus:ring-danger focus:border-danger" : "border-neutral-200"
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p className="text-[11px] text-danger">{error}</p>
        ) : helperText ? (
          <p className="text-[11px] text-neutral-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = "Select";
