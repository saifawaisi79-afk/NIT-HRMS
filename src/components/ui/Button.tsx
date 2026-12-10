import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "xs" | "sm" | "md" | "lg";
  icon?: React.ComponentType<{ className?: string }>;
  iconPosition?: "left" | "right";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "secondary",
      size = "sm",
      icon: Icon,
      iconPosition = "left",
      leftIcon,
      rightIcon,
      loading = false,
      children,
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    // 8px radius for controls, 150ms ease transition, visible 2px brand focus ring
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none rounded-[8px]";

    const variantStyles = {
      primary:
        "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 border border-brand-700 shadow-none",
      secondary:
        "bg-surface text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 border border-neutral-200 shadow-none",
      outline:
        "bg-surface text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 active:bg-neutral-100 border border-neutral-300 shadow-none",
      ghost:
        "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 active:bg-neutral-200 border border-transparent shadow-none",
      danger:
        "bg-danger text-white hover:bg-[#991B1B] active:bg-[#7F1D1D] border border-danger shadow-none",
    };

    const sizeStyles = {
      xs: "h-7 px-2.5 text-[11px] gap-1.5",
      sm: "h-8 px-3 text-xs gap-1.5",
      md: "h-9 px-3.5 text-xs gap-2",
      lg: "h-10 px-4 text-sm gap-2",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {loading ? (
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
        ) : leftIcon ? (
          <span className="shrink-0">{leftIcon}</span>
        ) : Icon && iconPosition === "left" ? (
          <Icon className="w-4 h-4 shrink-0" />
        ) : null}
        {children}
        {!loading && (rightIcon ? (
          <span className="shrink-0">{rightIcon}</span>
        ) : Icon && iconPosition === "right" ? (
          <Icon className="w-4 h-4 shrink-0" />
        ) : null)}
      </button>
    );
  }
);
Button.displayName = "Button";
