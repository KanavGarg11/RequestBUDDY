import { useState } from 'react';
import { Send, RotateCcw, AlertCircle, XCircle, Save, FolderPlus } from 'lucide-react';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import KeyValueTable from './KeyValueTable';
import BodyEditor from './BodyEditor';
import { HTTP_METHODS } from '@/lib/http';

// text colors for the HTTP method dropdown
const METHOD_TEXT_COLORS = {
  GET: 'text-emerald-600 dark:text-emerald-400',
  POST: 'text-amber-600 dark:text-amber-400',
  PUT: 'text-blue-600 dark:text-blue-400',
  PATCH: 'text-violet-600 dark:text-violet-400',
  DELETE: 'text-rose-600 dark:text-rose-400',
};

// top half of workspace: method picker, URL bar, action buttons, and Params/Headers/Body tabs
function RequestComposer(props) {
  const [activeTab, setActiveTab] = useState('params');
  const request = props.request;

  // only count rows that are checked ON and have a key typed in
  const enabledParamsCount = request.params.filter((p) => p.enabled && p.key.trim() !== '').length;
  const enabledHeadersCount = request.headers.filter((h) => h.enabled && h.key.trim() !== '').length;

  const composerTabs = [
    { id: 'params', label: 'Params', count: enabledParamsCount },
    { id: 'headers', label: 'Headers', count: enabledHeadersCount },
    { id: 'body', label: 'Body' },
  ];

  // wrapping URL bar in <form> lets user hit Enter in URL input to send
  const handleFormSubmit = (e) => {
    e.preventDefault();
    props.onSendRequest();
  };

  const methodColor = METHOD_TEXT_COLORS[request.method] || METHOD_TEXT_COLORS.GET;
  const urlBoxBorder = props.urlError
    ? 'border-rose-500 focus-within:ring-2 focus-within:ring-rose-500 focus-within:border-rose-500'
    : 'border-slate-300 dark:border-slate-700 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500';

  return (
    <section className="flex-1 flex flex-col border-b border-slate-200 dark:border-slate-800 min-h-[280px] md:min-h-0 overflow-hidden">
      {/* URL bar + action buttons */}
      <form
        onSubmit={handleFormSubmit}
        className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 space-y-2"
      >
        <div className="flex flex-col sm:flex-row gap-2">
          <div className={`flex-1 flex items-center rounded-lg border bg-white dark:bg-slate-900 shadow-xs overflow-hidden transition-colors ${urlBoxBorder}`}>
            <select
              value={request.method}
              onChange={(e) => props.onRequestChange({ method: e.target.value })}
              aria-label="HTTP Method"
              className={`h-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 font-mono text-xs font-bold outline-none cursor-pointer shrink-0 ${methodColor}`}
            >
              {HTTP_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={request.url}
              onChange={(e) => props.onRequestChange({ url: e.target.value })}
              aria-label="Request URL"
              className="w-full px-3 py-2 text-xs font-mono bg-transparent text-slate-800 dark:text-slate-200 outline-none placeholder:text-slate-400"
              placeholder="https://jsonplaceholder.typicode.com/posts"
            />
          </div>

          {/* Send / Cancel + Save / Save As / Reset buttons */}
          <div className="flex gap-2">
            {props.isLoading ? (
              <Button
                variant="danger"
                size="md"
                onClick={props.onCancelRequest}
                className="sm:w-28 text-xs font-semibold"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="sm:w-28 text-xs font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="md"
              onClick={props.onSaveRequest}
              title={props.isSaved ? 'Update saved request' : 'Save request to a collection'}
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-xs">Save</span>
            </Button>

            {/* show Save As button only when current request already exists in a collection */}
            {props.isSaved && (
              <Button
                variant="outline"
                size="md"
                onClick={props.onSaveAsRequest}
                title="Save as a new request"
                aria-label="Save as new request"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </Button>
            )}

            <Button
              variant="outline"
              size="md"
              onClick={props.onResetRequest}
              title="Clear / Reset current request"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-xs">Reset</span>
            </Button>
          </div>
        </div>

        {props.urlError && (
          <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 px-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{props.urlError}</span>
          </div>
        )}
      </form>

      {/* composer tabs */}
      <div className="px-4 pt-2 bg-white dark:bg-slate-950 shrink-0">
        <Tabs
          tabs={composerTabs}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* tab content area */}
      <div className="flex-1 p-4 overflow-y-auto bg-white dark:bg-slate-950">
        {activeTab === 'params' && (
          <KeyValueTable
            rows={request.params}
            onChange={(updatedParams) => props.onRequestChange({ params: updatedParams })}
            keyLabel="Param Key"
            valueLabel="Value"
            keyPlaceholder="e.g. _limit"
            valuePlaceholder="e.g. 10"
            addLabel="Add Query Parameter"
            emptyMessage="No query parameters. Enabled parameters are appended to the URL on Send."
          />
        )}

        {activeTab === 'headers' && (
          <KeyValueTable
            rows={request.headers}
            onChange={(updatedHeaders) => props.onRequestChange({ headers: updatedHeaders })}
            keyLabel="Header Name"
            valueLabel="Value"
            keyPlaceholder="e.g. Accept"
            valuePlaceholder="e.g. application/json"
            addLabel="Add Header"
            emptyMessage="No custom headers added yet."
            checkForbidden={true}
          />
        )}

        {activeTab === 'body' && (
          <BodyEditor
            method={request.method}
            bodyMode={request.bodyMode}
            body={request.body}
            onModeChange={(nextMode) => props.onRequestChange({ bodyMode: nextMode })}
            onBodyChange={(nextBody) => props.onRequestChange({ body: nextBody })}
          />
        )}
      </div>
    </section>
  );
}

export default RequestComposer;
