import React from 'react'
import { radiusMap, type ButtonRadius } from "@/components/ui/utils/roundedClass";

// Bootstrap-like palette (primary/secondary/success/danger/warning/info/light/dark)
// but expressed with Tailwind classes.
const palette = {
  blue: {
    solid: "bg-blue-700 text-white hover:bg-blue-800 active:bg-blue-800",
    outline: "bg-transparent text-blue-700 hover:bg-blue-50 active:bg-blue-100 border border-blue-600",
    ghost: "bg-transparent text-blue-700 hover:bg-blue-50 active:bg-blue-100",
    ring: "focus-visible:ring-blue-500",
    border: "border-blue-600",
  },
  sky: {
    solid: "bg-sky-700 text-white hover:bg-sky-800 active:bg-sky-800",
    outline: "bg-transparent text-sky-700 hover:bg-sky-50 active:bg-sky-100 border border-sky-600",
    ghost: "bg-transparent text-sky-700 hover:bg-sky-50 active:bg-sky-100",
    ring: "focus-visible:ring-sky-500",
    border: "border-sky-600",
  },
  gray: {
    solid: "bg-gray-700 text-white hover:bg-gray-600 active:bg-gray-800",
    outline: "bg-transparent text-gray-700 hover:bg-gray-50 active:bg-gray-100 border border-gray-600",
    ghost: "bg-transparent text-gray-700 hover:bg-gray-50 active:bg-gray-100",
    ring: "focus-visible:ring-gray-500",
    border: "border-gray-600",
  },
  lime: {
    solid: "bg-lime-700 text-white hover:bg-lime-600 active:bg-lime-800",
    outline: "bg-gray-800 text-lime-300 hover:bg-gray-700 active:bg-gray-700 border border-lime-600",
    ghost: "bg-gray-800 text-lime-300 hover:bg-gray-700",
    ring: "focus-visible:ring-lime-700",
    border: "border-lime-600",
  },
  green: {
    solid: "bg-green-700 text-white hover:bg-green-600 active:bg-green-800",
    outline: "bg-transparent text-green-700 hover:bg-green-50 active:bg-green-100 border border-green-600",
    ghost: "bg-transparent text-green-700 hover:bg-green-50 active:bg-green-100",
    ring: "focus-visible:ring-green-500",
    border: "border-green-600",
  },
  red: {
    solid: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
    outline: "bg-red-600/20 text-red-200 hover:bg-red-700/20 active:bg-red-700/20 border border-red-600",
    ghost: "bg-transparent text-red-700 hover:bg-red-50 active:bg-red-100",
    ring: "focus-visible:ring-red-400",
    border: "border-red-600",
  },
  yellow: {
    solid: "bg-yellow-500 text-zinc-900 hover:bg-yellow-600 active:bg-yellow-700",
    outline: "bg-transparent text-yellow-300 hover:bg-yellow-50 active:bg-yellow-100 border border-yellow-500",
    ghost: "bg-transparent text-yellow-700 hover:bg-yellow-50 active:bg-yellow-100",
    ring: "focus-visible:ring-yellow-500",
    border: "border-yellow-500",
  },
  cyan: {
    solid: "bg-cyan-600 text-white hover:bg-cyan-700 active:bg-cyan-800",
    outline: "bg-transparent text-cyan-700 hover:bg-cyan-50 active:bg-cyan-100 border border-cyan-600",
    ghost: "bg-transparent text-cyan-700 hover:bg-cyan-50 active:bg-cyan-100",
    ring: "focus-visible:ring-cyan-500",
    border: "border-cyan-600",
  },
  light: {
    solid: "bg-gray-100 text-zinc-900 hover:bg-gray-200 active:bg-gray-300",
    outline: "bg-transparent text-gray-700 hover:bg-gray-50 active:bg-gray-100 border border-gray-300",
    ghost: "bg-transparent text-gray-700 hover:bg-gray-50 active:bg-gray-100",
    ring: "focus-visible:ring-gray-400",
    border: "border-gray-300",
  },
  dark: {
    solid: "bg-gray-900 text-white hover:bg-gray-800 active:bg-black",
    outline: "bg-transparent text-gray-900 hover:bg-gray-100 active:bg-gray-200 border border-gray-900",
    ghost: "bg-transparent text-gray-900 hover:bg-gray-100 active:bg-gray-200",
    ring: "focus-visible:ring-gray-500",
    border: "border-gray-900",
  },
} as const;

export type paletteKey = keyof typeof palette;

const styleButton: Record<string, { h: string; text: string; icon: string; px: string }> = {
  xs: { h:"h-7", text: "text-xs", icon: "h-7 w-7", px: "px-1" },
  sm: { h:"h-9", text: "text-sm", icon: "h-9 w-9", px: "px-3.5" },
  md: { h:"h-10", text: "text-sm", icon: "h-10 w-10", px: "px-4" },
  lg: { h:"h-12", text: "text-base", icon: "h-12 w-12", px: "px-5" },
};
export type styleButtonKey = keyof typeof styleButton;


export type BotonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
  color: string;
  text?: string;
  icon?: React.ReactNode;
  
  extraClass?: string;
  
  // tamaño (override con tailwind)
  radius?: string;
  size?: string;
  newStyleButton?: {
    borderStyle?: boolean; // si es true, usa border en vez de solid
    hClass?: string; // ej: "h-12"
    pxClass?: string; // ej: "px-6"
    textClass?: string; // ej: "text-sm"
    iconSize?: string; // ej: "8 | 9 | 10 | 12"
  };

  // estados
  loading?: boolean;
  disabled?: boolean;
}
export default function Boton({
  color = "green",
  loading = false,
  text,
  icon,
  radius = "md",
  size = "sm",

  extraClass = "",

  newStyleButton = {
    borderStyle: false,
    hClass: undefined,
    pxClass: undefined,
    textClass: undefined,
    iconSize: undefined,
  },

  disabled,
  children,
  ...props
}:BotonProps) {
  const isDisabled = Boolean(disabled || loading);
  const p = palette[color as paletteKey];
  const s = styleButton[size as styleButtonKey];
  const sn = newStyleButton;
  const clase = [
    icon && !text ? s.icon : sn.hClass ?? s.h, 
    sn.pxClass ?? s.px, 
    sn.textClass ?? s.text, 
    sn.borderStyle ? p.outline : p.solid,
    p.ring,
    p.border,
    "font-semibold",
    "transition-colors",
    "focus:outline-none focus-visible:ring-2 cursor-pointer",
    icon && "inline-flex items-center justify-center",
    radiusMap[radius as ButtonRadius],
    extraClass,
  ].join(' ');

  return (
    <button 
      {...props}
      disabled={isDisabled}
      className={clase}
    >
      <span className="inline-flex items-center justify-center gap-1">
        {loading ? <Spinner /> : icon} {text}
        {children}
      </span>
    </button>
  )
}

function Spinner() {
  return (
    <span
      aria-label="cargando"
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
    />
  );
}