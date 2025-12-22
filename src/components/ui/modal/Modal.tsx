// src/components/ui/modal/Modal.tsx
import React, { useEffect, useRef, useCallback, memo } from "react";
import { createPortal } from "react-dom";
import { ensureRoot } from "@/utils/ensureRoot";
import { 
  positionClass, type UIPosition, 
  sizeClass, type UISize 
} from "../utils";
import { IcoX } from "@/assets/icons";
import Boton from "../boton/Boton";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: UISize;
  position?: UIPosition;
  closeOnBackdrop?: boolean;
  showClose?: boolean;
  backdrop?: "default" | "transparent" | "none";
  bodyClassName?: string;
  dialogClassName?: string;
  ariaLabel?: string;
};

/* ===================== Hooks utilitarios ===================== */

function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [active]);
}

function useFocusTrap(
  containerRef: React.RefObject<HTMLElement>,
  active: boolean,
  onEsc: () => void
) {
  const lastActiveRef = useRef<HTMLElement | null>(null);
  const onEscRef = useRef(onEsc);

  // Mantener onEsc actualizado sin re-disparar el efecto principal
  useEffect(() => {
    onEscRef.current = onEsc;
  }, [onEsc]);

  useEffect(() => {
    if (!active) return;

    lastActiveRef.current = document.activeElement as HTMLElement | null;

    const container = containerRef.current;

    // Enfocar primer elemento solo una vez al abrir
    if (container) {
      const firstFocusable =
        container.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        ) ?? null;
      firstFocusable?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      const modalEl = containerRef.current;
      if (!modalEl) return;

      const target = e.target as HTMLElement | null;
      const isInside = !!(target && modalEl.contains(target));

      // Solo manejar Escape y Tab
      if (e.key === "Escape") {
        e.preventDefault();
        onEscRef.current?.();
        return;
      }

      if (e.key !== "Tab") return;

      // Solo aplicar el trap si el foco está dentro del modal
      if (!isInside) return;

      const focusables = modalEl.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
        return;
      }

      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lastActiveRef.current?.focus?.();
    };
  }, [active, containerRef]);
}

/* ===================== Subcomponentes (memorizados) ===================== */

const Backdrop = memo(function Backdrop({
  type,
  onClick,
}: {
  type: "default" | "transparent";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label="Cerrar modal al hacer clic en el fondo"
      tabIndex={-1}
      onClick={onClick}
      className={`absolute inset-0 transition-opacity duration-300 focus:outline-none ${type === 'default' ? 'bg-black/60' : 'bg-black/5'}`}
    />
  );
});

const Header = memo(function Header({
  title,
  showClose,
}: {
  title?: React.ReactNode;
  showClose: boolean;
}) {
  if (!title && !showClose) return null;
  return (
    <div className="max-sm:p-2 border-b border-zinc-200">
      <h3 className="text-[15px] font-semibold">{title}</h3>
    </div>
  );
});

const Body = memo(function Body({
  children,
  isFullscreen,
  bodyClassName,
}: {
  children?: React.ReactNode;
  isFullscreen: boolean;
  bodyClassName?: string;
}) {
  return (
    <div className={`max-sm:p-2 ${isFullscreen && "h-[calc(95vh-56px-64px)] overflow-auto"} ${bodyClassName}`}>
      {children}
    </div>
  );
});

const Footer = memo(function Footer({ footer }: { footer?: React.ReactNode }) {
  if (!footer) return null;
  return (
    <div 
      className="flex flex-wrap justify-end max-sm:p-2 border-t border-zinc-200 bg-zinc-50 rounded-b-lg"
    >{footer}</div>
  );
});

/* ===================== Componente principal ===================== */

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
  position = "center",
  closeOnBackdrop = true,
  showClose = true,
  backdrop = "default",
  bodyClassName,
  dialogClassName,
  ariaLabel,
}) => {
  if (!open) return null;

  const MODAL_ROOT_ID = import.meta.env.MODAL_ROOT_ID;
  const root = ensureRoot(MODAL_ROOT_ID);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useBodyScrollLock(open);
  useFocusTrap(dialogRef as React.RefObject<HTMLElement>, open, onClose);

  const onBackdropClick = useCallback(() => {
    if (closeOnBackdrop) onClose();
  }, [closeOnBackdrop, onClose]);

  const posCls = positionClass(position);
  const sizeCls = sizeClass(size);
  const isFullscreen = size === "fullscreen";

  return createPortal(
    <div className={`fixed inset-0 z-1000 flex p-0 md:p-6 ${posCls}`}>
      {backdrop !== "none" && (
        <Backdrop
          type={backdrop === "default" ? "default" : "transparent"}
          onClick={onBackdropClick}
        />
      )}

      <dialog
        open
        ref={dialogRef}
        aria-label={ariaLabel}
        onAnimationEnd={onClose}
        className={`m-0 p-0 sm:p-3 border-0 relative w-full max-w-[100vw] bg-white shadow-xl rounded-lg focus:outline-none ${sizeCls} ${dialogClassName}`}
      >
        {showClose && (
          <Boton 
            onClick={onClose} 
            aria-label="Cerrar modal"
            color="light"
            size="xs"
            icon={<IcoX className="w-4 h-4 text-zinc-400" />}
            extraClass="absolute top-2 right-2 inline-flex items-center justify-center"
          />
        )}
        <Header title={title} showClose={!!showClose} />
        <Body isFullscreen={isFullscreen} bodyClassName={bodyClassName}>
          {children}
        </Body>
        <Footer footer={footer} />
      </dialog>
    </div>,
    root
  );
};

export default Modal;
