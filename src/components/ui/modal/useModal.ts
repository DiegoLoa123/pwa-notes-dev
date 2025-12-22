import { useCallback, useState } from "react";

export function useModal(initial = false) {
  const [open, setOpen] = useState<boolean>(initial);
  const onOpen = useCallback(() => setOpen(true), []);
  const onClose = useCallback(() => setOpen(false), []);
  const onToggle = useCallback(() => setOpen((v) => !v), []);
  return { open, onOpen, onClose, onToggle, setOpen };
}