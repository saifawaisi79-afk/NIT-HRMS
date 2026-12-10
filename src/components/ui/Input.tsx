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
              <Icon className="w-3.5 h-3.5" />
            </div>
          )}
          <input
            id={id}
            ref={ref}
            className={`w-full h-9 text-xs bg-surface text-neutral-900 border rounded-[6px] transition-colors duration-150 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 focus:ring-offset-1 focus:ring-offset-surface disabled:bg-neutral-100 disabled:text-neutral-400 ${
              Icon ? "pl-8 pr-3" : "px-3"
            } ${error ? "border-danger focus:ring-danger focus:border-danger" : "border-neutral-300 hover:border-neutral-400"} ${className}`}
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
          className={`w-full h-9 text-xs bg-surface text-neutral-900 border rounded-[6px] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 focus:ring-offset-1 focus:ring-offset-surface px-3 disabled:bg-neutral-100 disabled:text-neutral-400 ${
            error ? "border-danger focus:ring-danger focus:border-danger" : "border-neutral-300 hover:border-neutral-400"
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

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-50 ${
        checked
          ? "bg-brand-600 border-brand-700"
          : "bg-neutral-200 border-neutral-300"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-surface transition-transform duration-150 ease-out ${
          checked ? "translate-x-4" : "translate-x-0.5"
        }`}
      />
    </button>
  );
};
