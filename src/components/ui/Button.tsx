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
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-colors duration-150 ease-out select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-50 disabled:pointer-events-none rounded-[6px]";

    const variantStyles = {
      primary:
        "bg-brand-cta text-white hover:bg-brand-cta-hover active:bg-brand-cta-active border border-brand-cta-hover shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(15,118,110,0.18)]",
      secondary:
        "bg-surface text-neutral-800 hover:bg-neutral-50 active:bg-neutral-100 border border-neutral-200 hover:border-neutral-300 shadow-card",
      outline:
        "bg-surface text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 active:bg-neutral-100 border border-neutral-300 shadow-card",
      ghost:
        "bg-transparent text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 active:bg-neutral-200 border border-transparent",
      danger:
        "bg-danger-solid text-white hover:bg-danger border border-danger shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(185,28,28,0.18)]",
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
          <Icon className="w-3.5 h-3.5 shrink-0" />
        ) : null}
        {children}
        {!loading &&
          (rightIcon ? (
            <span className="shrink-0">{rightIcon}</span>
          ) : Icon && iconPosition === "right" ? (
            <Icon className="w-3.5 h-3.5 shrink-0" />
          ) : null)}
      </button>
    );
  }
);
Button.displayName = "Button";
