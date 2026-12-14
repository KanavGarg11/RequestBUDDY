import { useState } from 'react';
import {
  Folder,
  FolderOpen,
  Plus,
  History,
  Search,
  ChevronRight,
  ChevronDown,
  Clock,
  Trash2,
  FileCode,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Copy,
} from 'lucide-react';
import MethodBadge from '@/components/ui/MethodBadge';
import StatusBadge from '@/components/ui/StatusBadge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { formatDuration } from '@/lib/utils';
import { HTTP_METHODS } from '@/lib/http';

// helper to match a history log item against the selected status dropdown
function matchesStatusFilter(item, statusFilter) {
  if (statusFilter === 'ALL') return true;
  if (statusFilter === 'ERR') return item.status === null || item.status === undefined;
  if (typeof item.status !== 'number') return false;
  if (statusFilter === '2xx') return item.status >= 200 && item.status < 300;
  if (statusFilter === '3xx') return item.status >= 300 && item.status < 400;
  if (statusFilter === '4xx') return item.status >= 400 && item.status < 500;
  if (statusFilter === '5xx') return item.status >= 500;
  return true;
}

// left sidebar: holds Collections tree, History log, search bar, and quick create actions
function Sidebar(props) {
  const [activeTab, setActiveTab] = useState('collections');
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedCollections, setExpandedCollections] = useState({
    col_sample_jsonplaceholder: true,
    col_sample_dummyjson: true,
  });

  // toggle a folder open/closed while keeping other folders untouched
  const toggleCollection = (id) => {
    setExpandedCollections((prev) => ({
      ...prev,
      // new collections default to open (true) if not in the map yet
      [id]: !(prev[id] ?? true),
    }));
  };

  const normalizedQuery = searchQuery.toLowerCase();

  // filter collections + their nested requests without modifying original state
  const filteredCollections = props.collections
    .map((col) => {
      const colRequests = props.requests.filter(
        (r) =>
          col.requestIds.includes(r.id) &&
          (r.name.toLowerCase().includes(normalizedQuery) ||
            r.url.toLowerCase().includes(normalizedQuery) ||
            col.name.toLowerCase().includes(normalizedQuery))
      );
      return { ...col, matchingRequests: colRequests };
    })
    .filter(
      (col) =>
        col.matchingRequests.length > 0 ||
        col.name.toLowerCase().includes(normalizedQuery)
    );

  // filter history by search text, method dropdown, and status category
  const filteredHistory = props.history.filter((h) => {
    const matchesText =
      h.url.toLowerCase().includes(normalizedQuery) ||
      h.method.toLowerCase().includes(normalizedQuery);
    const matchesMethod = methodFilter === 'ALL' || h.method === methodFilter;
    const matchesStatus = matchesStatusFilter(h, statusFilter);
    return matchesText && matchesMethod && matchesStatus;
  });

  const hasActiveHistoryFilters =
    searchQuery.trim() !== '' || methodFilter !== 'ALL' || statusFilter !== 'ALL';

  // on small screens this acts as a fixed slide-over drawer; on desktop it sits inline
  const sidebarStateClass = props.isOpen
    ? 'w-72 lg:w-80 fixed inset-y-0 left-0 z-30 shadow-2xl md:static md:shadow-none bg-white dark:bg-slate-900 md:bg-slate-50/50 md:dark:bg-slate-900/50'
    : 'hidden md:flex w-12 items-center bg-slate-50/50 dark:bg-slate-900/50';
  const collectionsTabClass =
    activeTab === 'collections'
      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs font-semibold'
      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200';
  const historyTabClass =
    activeTab === 'history'
      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs font-semibold'
      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200';

  return (
    <>
      {/* dark overlay behind mobile drawer; tapping outside closes it */}
      {props.isOpen && (
        <div
          onClick={props.onToggleOpen}
          aria-hidden="true"
          className="fixed inset-0 bg-slate-900/50 z-20 md:hidden"
        />
      )}

      <aside
        className={`border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-200 shrink-0 ${sidebarStateClass}`}
      >
        {/* top collapse/expand bar */}
        <div className="h-10 px-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between w-full">
          {props.isOpen ? (
            <>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Workspace
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={props.onToggleOpen}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose className="w-3.5 h-3.5" />
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={props.onToggleOpen}
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </Button>
          )}
        </div>

        {props.isOpen && (
          <>
            {/* quick create buttons */}
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex gap-1.5">
              <Button
                variant="primary"
                size="xs"
                onClick={props.onNewRequest}
                className="flex-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Request</span>
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={props.onNewCollection}
                title="New Collection"
                aria-label="New Collection"
              >
                <Folder className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* collections/history switcher + search + filters */}
            <div className="px-3 pt-2">
              <div className="grid grid-cols-2 p-0.5 bg-slate-200/80 dark:bg-slate-800 rounded-md text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setActiveTab('collections')}
                  className={`py-1 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${collectionsTabClass}`}
                >
                  <Folder className="w-3.5 h-3.5" />
                  <span>Collections</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className={`py-1 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${historyTabClass}`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>History</span>
                </button>
              </div>

              <div className="relative mt-2.5">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1.5 text-slate-400 pointer-events-none" />
                <Input
                  inputRef={props.searchInputRef}
                  size="sm"
                  hasLeadingIcon
                  placeholder={activeTab === 'collections' ? 'Filter requests...' : 'Filter history...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {activeTab === 'history' && (
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  <select
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(e.target.value)}
                    aria-label="Filter history by HTTP method"
                    className="h-7 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-2 text-[11px] font-mono text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="ALL">Method: All</option>
                    {HTTP_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter history by status code"
                    className="h-7 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-2 text-[11px] font-mono text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="ALL">Status: All</option>
                    <option value="2xx">2xx Success</option>
                    <option value="3xx">3xx Redirect</option>
                    <option value="4xx">4xx Client Err</option>
                    <option value="5xx">5xx Server Err</option>
                    <option value="ERR">Network / Abort</option>
                  </select>
                </div>
              )}
            </div>

            {/* scrollable list of collections or history entries */}
            <div className="flex-1 overflow-y-auto px-2 py-3 space-y-2">
              {activeTab === 'collections' ? (
                filteredCollections.length === 0 ? (
                  <div className="text-center py-8 px-4 text-xs text-slate-400 space-y-2">
                    <FileCode className="w-6 h-6 mx-auto opacity-50" />
                    <p>
                      {props.collections.length === 0
                        ? 'No collections yet. Click the folder icon above to create one.'
                        : 'No matching collections or requests.'}
                    </p>
                    {searchQuery && (
                      <Button variant="ghost" size="xs" onClick={() => setSearchQuery('')}>
                        Clear search
                      </Button>
                    )}
                  </div>
                ) : (
                  filteredCollections.map((col) => {
                    const isExpanded = expandedCollections[col.id] ?? true;
                    return (
                      <div key={col.id} className="space-y-1">
                        {/* keeping folder toggle and rename/delete as sibling buttons avoids invalid nested <button>s */}
                        <div className="flex items-center justify-between px-1.5 py-1 rounded hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors group">
                          <button
                            type="button"
                            onClick={() => toggleCollection(col.id)}
                            className="flex-1 flex items-center gap-1.5 min-w-0 text-xs font-medium text-slate-700 dark:text-slate-300 text-left cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                            {isExpanded ? (
                              <FolderOpen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            ) : (
                              <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            )}
                            <span className="truncate font-semibold">{col.name}</span>
                          </button>

                          <div className="flex items-center gap-0.5 shrink-0 ml-1">
                            <span className="text-[10px] text-slate-400 font-mono px-1 group-hover:hidden">
                              {col.matchingRequests.length}
                            </span>
                            <div className="hidden group-hover:flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => props.onRenameCollection(col)}
                                title="Rename collection"
                                aria-label={`Rename ${col.name}`}
                                className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => props.onDeleteCollection(col)}
                                title="Delete collection"
                                aria-label={`Delete ${col.name}`}
                                className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100/70 dark:hover:bg-rose-950/60 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="pl-4 space-y-0.5">
                            {col.matchingRequests.length === 0 ? (
                              <p className="text-[11px] text-slate-400 italic px-2 py-1">
                                Empty collection
                              </p>
                            ) : (
                              col.matchingRequests.map((req) => {
                                const isSelected = props.activeRequestId === req.id;
                                const itemClass = isSelected
                                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 font-medium'
                                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/40 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-slate-200';

                                return (
                                  <div
                                    key={req.id}
                                    className={`flex items-center justify-between px-2 py-1 rounded text-xs transition-colors group ${itemClass}`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => props.onSelectRequest(req)}
                                      className="flex-1 flex items-center gap-2 min-w-0 text-left py-0.5 cursor-pointer"
                                    >
                                      <MethodBadge method={req.method} size="xs" />
                                      <span className="truncate text-xs">{req.name}</span>
                                    </button>

                                    <div className="hidden group-hover:flex items-center gap-0.5 shrink-0 ml-1">
                                      <button
                                        type="button"
                                        onClick={() => props.onDuplicateRequest(req)}
                                        title="Duplicate request"
                                        aria-label={`Duplicate ${req.name}`}
                                        className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 cursor-pointer"
                                      >
                                        <Copy className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => props.onDeleteRequest(req)}
                                        title="Delete request"
                                        aria-label={`Delete ${req.name}`}
                                        className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100/70 dark:hover:bg-rose-950/60 cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center justify-between px-2 mb-1">
                    <span className="text-[11px] text-slate-400">
                      Recent Logs ({filteredHistory.length})
                    </span>
                    {props.history.length > 0 && (
                      <button
                        type="button"
                        onClick={props.onClearHistory}
                        className="text-[11px] text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Clear
                      </button>
                    )}
                  </div>

                  {filteredHistory.length === 0 ? (
                    <div className="text-center py-8 px-4 text-xs text-slate-400 space-y-2">
                      <Clock className="w-6 h-6 mx-auto opacity-50" />
                      <p>
                        {hasActiveHistoryFilters
                          ? 'No history entries match your filters.'
                          : 'No history records yet.'}
                      </p>
                      {hasActiveHistoryFilters && (
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => {
                            setSearchQuery('');
                            setMethodFilter('ALL');
                            setStatusFilter('ALL');
                          }}
                        >
                          Reset filters
                        </Button>
                      )}
                    </div>
                  ) : (
                    filteredHistory.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => props.onSelectRequest(item.requestSnapshot)}
                        className="w-full flex items-center justify-between px-2 py-1.5 rounded text-xs hover:bg-slate-200/40 dark:hover:bg-slate-800/40 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <MethodBadge method={item.method} size="xs" />
                          <span className="font-mono text-[11px] truncate text-slate-700 dark:text-slate-300">
                            {item.url}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 ml-1">
                          {typeof item.status === 'number' ? (
                            <StatusBadge status={item.status} />
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                              ERR
                            </span>
                          )}
                          {typeof item.durationMs === 'number' && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              {formatDuration(item.durationMs)}
                            </span>
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </>
  );
}

export default Sidebar;
