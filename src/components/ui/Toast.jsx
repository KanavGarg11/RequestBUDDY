import { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

// floating toast notification in the bottom-right corner
function Toast(props) {
  const toast = props.toast;
  const onDismiss = props.onDismiss;

  // auto-dismiss after 3 seconds; clear old timer if another toast pops up first
  useEffect(() => {
    if (!toast) return;

    const timerId = setTimeout(() => {
      onDismiss();
    }, 3000);

    return () => clearTimeout(timerId);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const type = toast.type || 'success';
  let styleClass = 'bg-emerald-600 text-white border-emerald-500';
  if (type === 'warning') {
    styleClass = 'bg-amber-600 text-white border-amber-500';
  } else if (type === 'error') {
    styleClass = 'bg-rose-600 text-white border-rose-500';
  } else if (type === 'info') {
    styleClass = 'bg-slate-800 text-white border-slate-700';
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border shadow-lg text-xs font-medium max-w-sm ${styleClass}`}
    >
      {type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
      {type === 'warning' && <AlertTriangle className="w-4 h-4 shrink-0" />}
      {type === 'error' && <AlertTriangle className="w-4 h-4 shrink-0" />}
      {type === 'info' && <Info className="w-4 h-4 shrink-0" />}

      <span className="flex-1">{toast.message}</span>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="opacity-80 hover:opacity-100 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default Toast;
