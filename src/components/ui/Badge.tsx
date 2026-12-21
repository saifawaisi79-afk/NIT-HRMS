import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "neutral" | "success" | "warning" | "danger" | "info" | "brand" | "accent";
  size?: "sm" | "md";
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = "neutral",
  size = "sm",
  dot = false,
  children,
  className = "",
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center font-medium border select-none tabular-nums whitespace-nowrap rounded-[6px] tracking-normal transition-colors duration-200";

  const sizeStyles = {
    sm: "h-[22px] px-2 text-[11px] gap-1.5 leading-none",
    md: "h-6 px-2.5 text-xs gap-1.5 leading-none",
  };

  const variantStyles = {
    neutral: "bg-surface-subtle text-neutral-600 border-neutral-200",
    success: "bg-success-bg text-success border-success-border",
    warning: "bg-warning-bg text-warning border-warning-border",
    danger: "bg-danger-bg text-danger border-danger-border",
    info: "bg-info-bg text-info border-info-border",
    brand: "bg-brand-50 text-brand-700 border-brand-100",
    accent: "bg-accent-100 text-accent-700 border-accent-200",
  };

  const dotColors = {
    neutral: "bg-neutral-400",
    success: "bg-success-solid",
    warning: "bg-warning-solid",
    danger: "bg-danger-solid",
    info: "bg-info-solid",
    brand: "bg-brand-500",
    accent: "bg-accent-500",
  };

  return (
    <span
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[variant]}`} />}
      {children}
    </span>
  );
};
