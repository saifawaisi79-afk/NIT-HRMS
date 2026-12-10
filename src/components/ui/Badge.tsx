import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "neutral" | "success" | "warning" | "danger" | "info" | "brand";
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
  // 8px control radius, 1px tinted border, tinted background, WCAG AA contrast
  const baseStyles =
    "inline-flex items-center font-medium border select-none tabular-nums rounded-[8px] tracking-normal";

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px] gap-1.5 leading-tight",
    md: "px-2.5 py-1 text-xs gap-1.5 leading-tight",
  };

  const variantStyles = {
    neutral: "bg-neutral-100 text-neutral-700 border-neutral-200",
    success: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
    warning: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    danger: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    info: "bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]",
    brand: "bg-brand-50 text-brand-700 border-brand-200",
  };

  const dotColors = {
    neutral: "bg-neutral-400",
    success: "bg-[#16A34A]",
    warning: "bg-[#D97706]",
    danger: "bg-[#DC2626]",
    info: "bg-[#0284C7]",
    brand: "bg-brand-600",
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
