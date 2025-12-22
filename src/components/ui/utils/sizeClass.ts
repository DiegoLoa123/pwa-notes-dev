//sizing.ts
export type UISize = "sm" | "md" | "lg" | "xl" | "fullscreen";

export function sizeClass(size: UISize): string {
  switch (size) {
    case "sm": return "max-w-sm";
    case "md": return "max-w-lg";
    case "lg": return "max-w-2xl";
    case "xl": return "max-w-4xl";
    default: return "w-screen h-[95vh] max-w-none";
  }
}