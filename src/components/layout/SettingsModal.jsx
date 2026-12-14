import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { Database, RotateCcw, ShieldAlert } from 'lucide-react';

const HISTORY_LIMIT_OPTIONS = [10, 25, 30, 50, 100];

// settings popup for changing max history count or restoring default sample requests
function SettingsModal(props) {
  return (
    <Modal
      isOpen={props.isOpen}
      onClose={props.onClose}
      title="Workspace Settings"
      description="Local storage preferences and workspace reset"
      maxWidth="sm"
    >
      <div className="space-y-4 text-xs">
        {/* dropdown to cap how many history items get saved */}
        <div className="space-y-1.5">
          <label
            htmlFor="history-limit-select"
            className="block font-medium text-ink"
          >
            History Retention Limit
          </label>
          <p className="text-[11px] text-muted">
            Maximum number of recent requests saved in browser localStorage.
          </p>
          <select
            id="history-limit-select"
            value={props.historyLimit}
            onChange={(e) => props.onChangeHistoryLimit(Number(e.target.value))}
            className="flex h-8 w-full rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-mono text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            {HISTORY_LIMIT_OPTIONS.map((limit) => (
              <option key={limit} value={limit}>
                {limit} recent requests
              </option>
            ))}
          </select>
        </div>

        {/* reminder that everything stays local in browser storage */}
        <div className="flex items-start gap-2 p-3 rounded-lg bg-panel border border-line text-ink">
          <Database className="w-4 h-4 shrink-0 mt-0.5 text-cyan-600 dark:text-cyan-400" />
          <div className="space-y-1">
            <p className="font-semibold text-ink">
              100% Local Browser Storage
            </p>
            <p className="text-[11px] leading-relaxed text-muted">
              Collections, saved requests, history, and theme preferences stay on your device via{' '}
              <code className="font-mono">localStorage</code>.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            Do not store production API secrets or private credentials here—browser storage is not an encrypted secrets vault.
          </p>
        </div>

        {/* reset workspace back to bundled sample collections */}
        <div className="flex items-center justify-between pt-3 border-t border-line">
          <Button variant="outline" size="xs" onClick={props.onRequestResetSample}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Sample Data</span>
          </Button>

          <Button variant="primary" size="xs" onClick={props.onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default SettingsModal;
