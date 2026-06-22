export default function ConfirmDialog({ open, title, message, onConfirm, onCancel }: {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={onCancel}>
      <div className="bg-[#1a1a24] border border-white/10 p-6 max-w-sm w-full m-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-white font-bold text-base mb-2">{title}</h3>
        <p className="text-gray-400 text-sm mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="px-4 py-2 bg-white/5 text-white text-sm hover:bg-white/10">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 bg-red text-white text-sm font-bold hover:bg-red/80">Delete</button>
        </div>
      </div>
    </div>
  );
}
