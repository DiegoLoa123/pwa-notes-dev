//positionClass.ts
export type UIPosition = "center" | "top" | "bottom";

export function positionClass(pos: UIPosition): string {
  switch (pos) {
    case "center":
      return "items-center justify-center";
    case "top":
      return "items-start justify-center";
    case "bottom":
    default:
      return "items-end justify-center";
  }
}