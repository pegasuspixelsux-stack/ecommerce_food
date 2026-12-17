"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useHydrated } from "@/lib/persisted";
import { useModal } from "@/components/useModal";

type Props = { open: boolean; onClose: () => void; title: string; children: React.ReactNode };

/** Ventana modal centrada. Cierra con Escape, el fondo o el botón. */
export function Modal({ open, onClose, title, children }: Props) {
  const hydrated = useHydrated();
  const closeButton = useRef<HTMLButtonElement>(null);
  useModal(open, onClose, closeButton);

  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-ink/40 backdrop-blur-sm" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.15 } }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
            className="relative my-auto flex max-h-[min(90dvh,48rem)] w-full max-w-lg flex-col rounded-3xl box bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line py-2 pr-2 pl-5">
              <h2 className="text-xl">{title}</h2>
              <button ref={closeButton} type="button" onClick={onClose} aria-label="Cerrar" className="press grid size-11 place-items-center rounded-xl hover:bg-surface">
                <X aria-hidden className="size-6" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
