export default function ConfirmDialog({ open, title, message, confirmText = 'Тийм', onConfirm, onCancel, busy }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <div className="card w-full max-w-sm p-5">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-outline" onClick={onCancel} disabled={busy}>Болих</button>
          <button className="btn-danger" onClick={onConfirm} disabled={busy}>{busy ? '...' : confirmText}</button>
        </div>
      </div>
    </div>
  );
}
