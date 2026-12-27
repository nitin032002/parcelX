import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { classNames } from '../../lib/formatters';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = 'max-w-md',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-[#0a0b0c]/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={classNames(
          'relative z-10 w-full rounded-3xl border border-[#141516]/15 bg-[#F7F5EF] p-6 text-[#141516] shadow-2xl',
          maxWidthClass,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="modal-title"
              className="text-xl font-extrabold tracking-tight text-[#141516] uppercase"
              style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-sm text-[#141516]/65">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-[#141516]/55 transition hover:bg-[#141516]/8 hover:text-[#141516]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function Drawer({ open, onClose, title, subtitle, children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#0a0b0c]/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#141516]/15 bg-[#F7F5EF] text-[#141516] shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-[#141516]/14 px-6 py-5">
          <div className="min-w-0">
            <h2
              id="drawer-title"
              className="truncate text-xl font-extrabold tracking-tight text-[#141516] uppercase"
              style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 truncate font-mono text-xs text-[#8f8b8a]">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-[#141516]/55 transition hover:bg-[#141516]/8 hover:text-[#141516]"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </aside>
    </div>
  );
}
