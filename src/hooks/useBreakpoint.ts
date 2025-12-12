//useBreakpoint.ts
import { useEffect, useState } from "react";

const breakpoints = {
  xs: 426,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};
export function useBreakpoint() {
  const get = () => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1024;
    return {
      xs: w >= breakpoints.xs,
      sm: w >= breakpoints.sm,
      md: w >= breakpoints.md,
      lg: w >= breakpoints.lg,
      xl: w >= breakpoints.xl,
      width: w,
    };
  };
  const [bp, setBp] = useState(get);

  useEffect(() => {
    const onResize = () => setBp(get());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return bp;
}