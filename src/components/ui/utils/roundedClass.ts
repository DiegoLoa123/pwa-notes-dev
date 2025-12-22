
export type ButtonRadius = "none" | "sm" | "md" | "lg" | "xl" | "full";

export const radiusMap: Record<ButtonRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
};