import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { AlertTriangle } from 'lucide-react';

// confirmation modal used before destructive actions (deleting collections, clearing history, etc)
function ConfirmModal(props) {
  return (
    <Modal
      isOpen={props.isOpen}
      onClose={props.onClose}
      title={props.title || 'Confirm Action'}
      maxWidth="sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
          <div className="p-2 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="leading-relaxed pt-0.5">{props.message}</p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={props.onClose}>
            Cancel
          </Button>
          <Button
            variant={props.confirmVariant || 'danger'}
            size="sm"
            onClick={props.onConfirm}
          >
            {props.confirmLabel || 'Confirm'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
