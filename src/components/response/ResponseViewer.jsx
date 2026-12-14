import { useState } from 'react';
import {
  Clock,
  Layers,
  ArrowDownUp,
  AlertCircle,
  Sparkles,
  Copy,
  Check,
  ShieldAlert,
  Ban,
  TimerOff,
} from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import JsonViewer from './JsonViewer';
import { formatBytes, formatDuration } from '@/lib/utils';

// bottom half of workspace: shows response metadata, Body/Headers tabs, copy actions, and error cards
function ResponseViewer(props) {
  const [activeTab, setActiveTab] = useState('body');
  const [viewMode, setViewMode] = useState('pretty');
  const [copiedTarget, setCopiedTarget] = useState(null);

  const response = props.response;

  // copy body or headers to clipboard and briefly show "Copied" checkmark
  const handleCopy = async (text, target) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => {
        setCopiedTarget(null);
      }, 1500);
    } catch {
      // clipboard API might be blocked if page isnt served over https/localhost
    }
  };

  // convert headers object into [key, value] pairs so we can map over them in a table
  const headerEntries = response ? Object.entries(response.headers || {}) : [];

  const responseTabs = [
    { id: 'body', label: 'Body' },
    { id: 'headers', label: 'Headers', count: headerEntries.length },
  ];

  // choose pretty JSON or raw text depending on toggle
  const displayedBody =
    response && response.isJson && viewMode === 'pretty'
      ? response.prettyBody
      : response
      ? response.rawBody
      : '';

  return (
    <section className="flex-1 flex flex-col min-h-[280px] md:min-h-0 bg-canvas">
      {/* status code, time, and size bar */}
      <div className="h-10 px-4 border-b border-line bg-panel/50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-muted uppercase tracking-wider">
            Response
          </span>
          {response && response.status !== null && (
            <div className="flex items-center gap-2">
              <StatusBadge status={response.status} />
              {response.statusText && (
                <span className="text-xs font-medium text-ink">
                  {response.statusText}
                </span>
              )}
            </div>
          )}
        </div>

        {response && (
          <div className="flex items-center gap-4 text-xs font-mono text-muted">
            {response.durationMs !== null && (
              <span className="flex items-center gap-1" title="Elapsed request duration">
                <Clock className="w-3.5 h-3.5" />
                {formatDuration(response.durationMs)}
              </span>
            )}
            {response.sizeBytes !== null && (
              <span className="flex items-center gap-1" title="Response body size (UTF-8 bytes)">
                <Layers className="w-3.5 h-3.5" />
                {formatBytes(response.sizeBytes)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* render loading -> empty -> error -> actual response */}
      {props.isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-muted gap-2 p-4">
          <ArrowDownUp className="w-6 h-6 animate-bounce text-orange-500" />
          <p className="text-xs font-medium text-ink">
            Sending HTTP request...
          </p>
          <p className="text-[11px] text-muted">
            Click <strong>Cancel</strong> above to abort at any time (timeout: 20s).
          </p>
        </div>
      ) : !response ? (
        <div className="flex-1 p-4">
          <div className="h-full flex flex-col items-center justify-center text-muted gap-2 border-2 border-dashed border-line rounded-xl p-6 bg-surface/40">
            <Sparkles className="w-8 h-8 text-orange-500/60" />
            <p className="text-xs font-medium text-ink">
              Ready to send request
            </p>
            <p className="text-[11px] text-muted max-w-sm text-center">
              Edit the method, URL, parameters, headers, or body above, then click <strong>Send</strong> to inspect the live response.
            </p>
          </div>
        </div>
      ) : response.error ? (
        // distinct UI messages for cancelled, timed out, and CORS/network errors
        <div className="flex-1 p-4 overflow-auto">
          {response.errorType === 'aborted' && (
            <div className="p-4 rounded-lg bg-panel border border-line text-ink text-xs space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <Ban className="w-4 h-4 text-muted" />
                <span>Request Cancelled</span>
              </div>
              <p className="text-muted">{response.error}</p>
            </div>
          )}

          {response.errorType === 'timeout' && (
            <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <TimerOff className="w-4 h-4 text-amber-500" />
                <span>Request Timed Out</span>
              </div>
              <p>{response.error}</p>
            </div>
          )}

          {response.errorType === 'network' && (
            <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                <span>Network or CORS Request Failure</span>
              </div>
              <p className="font-mono text-[11px]">{response.error}</p>
              <div className="flex items-start gap-2 pt-2 border-t border-rose-200/70 dark:border-rose-800/60 text-[11px] text-rose-700 dark:text-rose-300/90">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  Because RequestBUDDY executes directly inside your browser, it cannot bypass CORS
                  policies. If the target server is healthy, make sure it returns{' '}
                  <code className="font-mono">Access-Control-Allow-Origin</code> headers, or test
                  using a CORS-friendly public API (like <code className="font-mono">jsonplaceholder.typicode.com</code>).
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-4 pt-2 flex items-center justify-between border-b border-line bg-surface shrink-0">
            <Tabs
              tabs={responseTabs}
              activeTab={activeTab}
              onChange={setActiveTab}
              className="border-b-0"
            />

            <div className="flex items-center gap-2 pb-1.5">
              {activeTab === 'body' && response.isJson && (
                <div className="flex rounded-md border border-line overflow-hidden text-[11px]">
                  <button
                    type="button"
                    onClick={() => setViewMode('pretty')}
                    className={`px-2 py-0.5 cursor-pointer transition-colors ${
                      viewMode === 'pretty'
                        ? 'bg-orange-600 text-white font-medium'
                        : 'bg-surface text-muted hover:bg-panel hover:text-ink'
                    }`}
                  >
                    Pretty
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('raw')}
                    className={`px-2 py-0.5 cursor-pointer transition-colors ${
                      viewMode === 'raw'
                        ? 'bg-orange-600 text-white font-medium'
                        : 'bg-surface text-muted hover:bg-panel hover:text-ink'
                    }`}
                  >
                    Raw
                  </button>
                </div>
              )}

              {activeTab === 'body' && response.rawBody !== '' && (
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => handleCopy(displayedBody, 'body')}
                >
                  {copiedTarget === 'body' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Body</span>
                    </>
                  )}
                </Button>
              )}

              {activeTab === 'headers' && headerEntries.length > 0 && (
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    const headersText = headerEntries
                      .map(([k, v]) => `${k}: ${v}`)
                      .join('\n');
                    handleCopy(headersText, 'headers');
                  }}
                >
                  {copiedTarget === 'headers' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Headers</span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>

          <div className="flex-1 p-4 overflow-auto">
            {activeTab === 'body' ? (
              response.rawBody === '' ? (
                <div className="p-6 text-center rounded-lg border border-dashed border-line text-xs text-muted">
                  Empty response body (e.g. HTTP {response.status}).
                </div>
              ) : response.isJson && viewMode === 'pretty' ? (
                <JsonViewer jsonText={displayedBody} />
              ) : (
                // render plain text inside <pre> instead of innerHTML to prevent XSS
                <pre className="font-mono text-xs text-ink bg-surface p-4 rounded-lg border border-line overflow-x-auto whitespace-pre-wrap break-words">
                  {displayedBody}
                </pre>
              )
            ) : headerEntries.length === 0 ? (
              <div className="p-6 text-center rounded-lg border border-dashed border-line text-xs text-muted">
                No browser-accessible response headers returned.
              </div>
            ) : (
              <div className="rounded-lg border border-line bg-surface overflow-hidden">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-line bg-panel/70 text-[11px] uppercase text-muted">
                      <th className="py-2 px-3 font-semibold w-1/3">Header</th>
                      <th className="py-2 px-3 font-semibold">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {headerEntries.map(([key, value]) => (
                      <tr
                        key={key}
                        className="border-b border-line/60 last:border-b-0"
                      >
                        <td className="py-2 px-3 text-cyan-700 dark:text-cyan-400 break-all">
                          {key}
                        </td>
                        <td className="py-2 px-3 text-ink break-all">
                          {value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default ResponseViewer;
