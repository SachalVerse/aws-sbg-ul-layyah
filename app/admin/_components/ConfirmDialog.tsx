'use client';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onCancel}
    >
      <div
        className="adm-card adm-card-glow max-w-md w-full p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="adm-badge adm-badge-rejected mb-1.5">Confirm Action</span>
            <h3 className="text-white font-extrabold text-base">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="adm-btn-ghost px-2.5 py-1 text-xs"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        <p className="text-[#c7c7da] text-sm leading-relaxed">{message}</p>

        <div className="flex gap-3 justify-end pt-3 border-t border-white/10">
          <button type="button" onClick={onCancel} className="adm-btn-ghost text-xs px-4 py-2">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-bold cursor-pointer transition-colors border-0"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
