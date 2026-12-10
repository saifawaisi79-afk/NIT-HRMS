"use client";

import React, { useState, useEffect, useRef } from "react";

export interface AvatarProps {
  src?: string | null;
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  tone?: "neutral" | "brand";
  shape?: "control" | "container" | "circle";
  className?: string;
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = "sm",
  tone = "neutral",
  shape = "control",
  className = "",
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
    // Catch cached broken images that loaded before event attachment
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth === 0) {
      setImgFailed(true);
    }
  }, [src]);

  const sizeMap = {
    xs: "w-6 h-6 text-[10px]",
    sm: "w-7 h-7 text-[11px]",
    md: "w-8 h-8 text-xs",
    lg: "w-10 h-10 text-xs",
    xl: "w-12 h-12 text-sm",
  };

  const shapeMap = {
    control: "rounded-[6px]",
    container: "rounded-[10px]",
    circle: "rounded-full",
  };

  const toneMap = {
    neutral: "bg-neutral-100 text-neutral-700 border-neutral-200",
    brand: "bg-brand-50 text-brand-700 border-brand-200",
  };

  const hasValidSrc = Boolean(src && src.trim().length > 0 && !imgFailed);

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden border font-semibold select-none tracking-tight ${sizeMap[size]} ${shapeMap[shape]} ${
        hasValidSrc ? "border-neutral-200 bg-neutral-100" : toneMap[tone]
      } ${className}`}
      title={name}
    >
      {hasValidSrc ? (
        <img
          ref={imgRef}
          src={src!}
          alt={name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
};
