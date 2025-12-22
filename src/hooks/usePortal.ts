// usePortal.ts
import { useEffect, useState } from "react";
import { ensureRoot } from "../utils/ensureRoot";

/** Hook: crea y devuelve el root (útil si quieres limpiar en unmount) */
export function usePortalRoot(id: string): HTMLElement | null {
  const [root, setRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const el = ensureRoot(id);
    setRoot(el);
    // opcional: cleanup si creaste el nodo — en la mayoría de apps no se elimina
    return () => {
      // si quieres eliminar el root cuando no haya modales, haz lógica de conteo
    };
  }, []);
  return root;
}