import { useEffect } from 'react';
import { X } from 'lucide-react';
import Button from './Button';

const MAX_WIDTH_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

// base modal wrapper with backdrop click, Esc key close, and background scroll lock
function Modal(props) {
  const isOpen = props.isOpen;
  const onClose = props.onClose;
  const maxWidth = props.maxWidth || 'md';
  const widthClass = MAX_WIDTH_CLASSES[maxWidth] || MAX_WIDTH_CLASSES.md;

  // listen for Escape key and freeze body scroll while dialog is open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    // always restore scroll and remove listener when closing
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
    >
      {/* clicking the dark backdrop closes the modal */}
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative w-full rounded-xl bg-surface border border-line shadow-2xl z-10 overflow-hidden ${widthClass}`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-line bg-panel/60">
          <div>
            <h3 id="modal-title" className="text-sm font-semibold text-ink">
              {props.title}
            </h3>
            {props.description && (
              <p className="text-xs text-muted mt-0.5">{props.description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="p-5">{props.children}</div>
      </div>
    </div>
  );
}

export default Modal;
