import { useEffect, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  // "alertdialog" for confirmations, so screen readers announce them as such
  role?: "dialog" | "alertdialog";
}

// Centered dialog over a dimmed page. Closes on Escape or a click outside it.
// Rendered into <body>: the page wrapper is animated with a transform, which
// would otherwise trap the fixed overlay inside the page content.
export default function Modal({
  title,
  onClose,
  children,
  role = "dialog",
}: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onMouseDown={(event) => {
        // Only a click on the backdrop itself, not inside the dialog
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-content-in max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl motion-reduce:animate-none"
      >
        <h2 id={titleId} className="mb-4 text-lg font-bold text-slate-900">
          {title}
        </h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
