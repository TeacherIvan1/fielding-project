"use client";

import React, { useState } from "react";

export type FieldingLogoSize = "sm" | "md" | "lg" | "xl";
export type FieldingLogoVariant = "full" | "emblem";

interface FieldingLogoProps {
  size?: FieldingLogoSize;
  variant?: FieldingLogoVariant;
  framed?: boolean;
  frameShape?: "circle" | "rounded";
  className?: string;
}

const SIZE_MAP: Record<FieldingLogoVariant, Record<FieldingLogoSize, string>> = {
  emblem: {
    sm: "w-7 h-7",
    md: "w-10 h-10",
    lg: "w-14 h-14",
    xl: "w-20 h-20",
  },
  full: {
    sm: "h-9 w-auto",
    md: "h-12 w-auto",
    lg: "h-20 w-auto",
    xl: "h-28 w-auto",
  },
};

export default function FieldingLogo({
  size = "md",
  variant = "emblem",
  framed = false,
  frameShape = "rounded",
  className = "",
}: FieldingLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const src =
    variant === "full"
      ? `${basePath}/images/fielding-logo.svg`
      : `${basePath}/images/fielding-icon.svg`;

  const sizeCls = SIZE_MAP[variant][size];
  const frameCls = framed
    ? `bg-white border border-[#C8CDD2]/70 shadow-xs flex items-center justify-center overflow-hidden ${
        frameShape === "circle" ? "rounded-full p-1.5" : "rounded-2xl p-1.5"
      }`
    : "inline-flex items-center justify-center";

  if (imgFailed) {
    return (
      <div
        className={`${frameCls} ${sizeCls} bg-[#266b31] text-white font-black tracking-tight select-none ${className}`}
        aria-label="Colegio Fielding Bolivia"
      >
        <span className="text-xs font-extrabold">FB</span>
      </div>
    );
  }

  return (
    <div className={`${frameCls} ${variant === "emblem" ? sizeCls : ""} ${className}`}>
      <img
        src={src}
        alt="Colegio Fielding Bolivia"
        className={
          variant === "emblem"
            ? "w-full h-full object-contain"
            : `${sizeCls} object-contain`
        }
        onError={() => setImgFailed(true)}
      />
    </div>
  );
}
