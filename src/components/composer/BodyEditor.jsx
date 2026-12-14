import { useState } from 'react';
import { Sparkles, AlertCircle, Info } from 'lucide-react';
import Button from '@/components/ui/Button';

const BODY_MODES = [
  { id: 'none', label: 'None' },
  { id: 'json', label: 'JSON' },
  { id: 'text', label: 'Plain Text' },
];

// request payload editor supporting none, JSON (with pretty-print), and plain text
function BodyEditor(props) {
  const [jsonError, setJsonError] = useState('');

  // format valid JSON with 2 spaces; if broken show error without wiping user text
  const handleFormatJson = () => {
    const trimmed = (props.body || '').trim();
    if (!trimmed) {
      setJsonError('');
      return;
    }

    try {
      const parsed = JSON.parse(trimmed);
      props.onBodyChange(JSON.stringify(parsed, null, 2));
      setJsonError('');
    } catch (err) {
      setJsonError(`Invalid JSON: ${err.message}`);
    }
  };

  // clear the error message live as soon as the user fixes the JSON syntax
  const handleTextChange = (e) => {
    const nextValue = e.target.value;
    props.onBodyChange(nextValue);

    if (props.bodyMode === 'json' && jsonError) {
      if (nextValue.trim() === '') {
        setJsonError('');
      } else {
        try {
          JSON.parse(nextValue);
          setJsonError('');
        } catch (err) {
          setJsonError(`Invalid JSON: ${err.message}`);
        }
      }
    }
  };

  // reset json error when switching body mode
  const handleModeSelect = (modeId) => {
    setJsonError('');
    props.onModeChange(modeId);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mr-1">
            Body Type:
          </span>
          {BODY_MODES.map((mode) => {
            const isSelected = props.bodyMode === mode.id;
            const modeClass = isSelected
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800';

            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => handleModeSelect(mode.id)}
                className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer ${modeClass}`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {props.bodyMode === 'json' && (
          <Button variant="outline" size="xs" onClick={handleFormatJson}>
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Format JSON</span>
          </Button>
        )}
      </div>

      {/* remind user that browser fetch throws if you try sending a body with GET */}
      {props.method === 'GET' && props.bodyMode !== 'none' && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-700 dark:text-amber-300">
          <Info className="w-4 h-4 shrink-0" />
          <span>
            GET requests cannot carry a body in browser fetch(). Switch method to POST, PUT, or PATCH to send this payload.
          </span>
        </div>
      )}

      {props.bodyMode === 'none' ? (
        <div className="py-6 px-4 text-center rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
          This request does not have a body. Choose <strong>JSON</strong> or <strong>Plain Text</strong> above to attach payload data.
        </div>
      ) : (
        <div className="space-y-1.5">
          <textarea
            value={props.body}
            onChange={handleTextChange}
            rows={6}
            spellCheck={false}
            placeholder={
              props.bodyMode === 'json'
                ? '{\n  "title": "Hello RequestBUDDY",\n  "completed": false\n}'
                : 'Enter plain text request body...'
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs font-mono text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
          />

          {jsonError && (
            <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{jsonError}</span>
            </div>
          )}

          {props.bodyMode === 'json' && !jsonError && (
            <p className="text-[11px] text-slate-400">
              Content-Type: <code className="font-mono">application/json</code> will be added automatically unless you set a custom Content-Type header.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default BodyEditor;
