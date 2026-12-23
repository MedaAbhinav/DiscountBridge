import { AlertTriangle } from 'lucide-react';
import LoadingSpinner from '../ui/LoadingSpinner';

interface DeleteConfirmDialogProps {
  open: boolean;
  cardLabel: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteConfirmDialog({
  open,
  cardLabel,
  deleting,
  onCancel,
  onConfirm,
}: DeleteConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl p-6"
        role="alertdialog"
        aria-modal="true"
      >
        <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
          Remove Card?
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Are you sure you want to remove <strong>{cardLabel}</strong>? You can always add it again later.
        </p>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="btn-secondary" disabled={deleting}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="btn-danger min-w-[96px]" disabled={deleting}>
            {deleting ? <LoadingSpinner size="sm" /> : 'Remove'}
          </button>
        </div>
      </div>
    </div>
  );
}
