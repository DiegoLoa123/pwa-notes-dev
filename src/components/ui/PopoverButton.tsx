import React, { useEffect, useId, useRef, useState } from "react";

type Side = "top" | "bottom" | "left" | "right";
type Align = "start" | "center" | "end";

type PopoverButtonProps = {
  button: React.ReactNode;
  children: React.ReactNode;

  side?: Side;
  align?: Align;
  offset?: number;

  className?: string;
  panelClassName?: string;

  closeOnItemClick?: boolean;
  disabled?: boolean;
};

export default function PopoverButton({
  button,
  children,
  side = "bottom",
  align = "start",
  offset = 8,
  className,
  panelClassName,
  closeOnItemClick = false,
  disabled = false,
}: PopoverButtonProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();

  // Cerrar al hacer click afuera
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!open) return;
      const root = rootRef.current;
      if (!root) return;
      if (!root.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Cerrar con Escape
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const placement = getPlacementClasses(side, align, offset);
  const origin = getOrigin(side, align);

  return (
    <div ref={rootRef} className={`relative inline-flex ${className ?? ""}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="focus:outline-none"
      >
        {button}
      </button>

      {/* Panel flotante (se queda montado para animar al cerrar) */}
      <div
        id={panelId}
        role="dialog"
        aria-hidden={!open}
        className={[
          "absolute z-50",
          placement,
          "min-w-[220px] rounded-xl border shadow-lg",
          "bg-white/95 backdrop-blur text-slate-900 border-slate-200",
          // Animación
          "transition-all duration-180 ease-out",
          origin,
          open
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-1 scale-[0.98] pointer-events-none",
          panelClassName ?? "",
        ].join(" ")}
        onClick={() => {
          if (!closeOnItemClick) return;
          // si quieres cerrar cuando el usuario haga click en el contenido
          // (por ejemplo un menú)
          setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
}

function getPlacementClasses(side: Side, align: Align, offset: number) {
  const o = `${offset}px`;

  // Posición base por lado
  const sideClass =
    side === "bottom"
      ? `top-full mt-[${o}]`
      : side === "top"
      ? `bottom-full mb-[${o}]`
      : side === "right"
      ? `left-full ml-[${o}]`
      : `right-full mr-[${o}]`;

  // Alineación
  const alignClass =
    side === "top" || side === "bottom"
      ? align === "start"
        ? "left-0"
        : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "right-0"
      : align === "start"
      ? "top-0"
      : align === "center"
      ? "top-1/2 -translate-y-1/2"
      : "bottom-0";

  return `${sideClass} ${alignClass}`;
}

function getOrigin(side: Side, align: Align) {
  // mejora el “punto” de la animación (scale)
  if (side === "bottom") {
    return align === "start"
      ? "origin-top-left"
      : align === "center"
      ? "origin-top"
      : "origin-top-right";
  }
  if (side === "top") {
    return align === "start"
      ? "origin-bottom-left"
      : align === "center"
      ? "origin-bottom"
      : "origin-bottom-right";
  }
  if (side === "right") {
    return align === "start"
      ? "origin-top-left"
      : align === "center"
      ? "origin-left"
      : "origin-bottom-left";
  }
  // left
  return align === "start"
    ? "origin-top-right"
    : align === "center"
    ? "origin-right"
    : "origin-bottom-right";
}
