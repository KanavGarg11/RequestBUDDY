import { useState, useRef, useEffect, useCallback } from 'react';
import ThemeProvider from '@/context/ThemeContext';
import Topbar from '@/components/layout/Topbar';
import Sidebar from '@/components/layout/Sidebar';
import WorkspaceLayout from '@/components/layout/WorkspaceLayout';
import Toast from '@/components/ui/Toast';
import ConfirmModal from '@/components/ui/ConfirmModal';
import SaveRequestModal from '@/components/collections/SaveRequestModal';
import CollectionNameModal from '@/components/collections/CollectionNameModal';
import SettingsModal from '@/components/layout/SettingsModal';
import { generateId } from '@/lib/utils';
import { validateUrl, executeHttpRequest } from '@/lib/http';
import {
  loadWorkspace,
  saveWorkspace,
  loadPreferences,
  savePreferences,
  getSampleWorkspace,
} from '@/lib/storage';

const REQUEST_TIMEOUT_MS = 20000;

// fresh blank request template when user clicks "New Request"
function createBlankRequest() {
  return {
    id: generateId(),
    name: 'Untitled Request',
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/todos/1',
    params: [],
    headers: [],
    bodyMode: 'none',
    body: '',
    updatedAt: Date.now(),
  };
}

// deep clone params & headers arrays so typing in composer doesnt mutate saved requests in state
function cloneRequest(req) {
  return {
    ...req,
    params: (req.params || []).map((p) => ({ ...p })),
    headers: (req.headers || []).map((h) => ({ ...h })),
  };
}

// compare active draft against its saved copy to show the unsaved dot in Topbar
function hasUnsavedChanges(activeReq, savedReq) {
  if (!savedReq) {
    return (
      activeReq.url.trim() !== '' ||
      activeReq.params.length > 0 ||
      activeReq.headers.length > 0 ||
      activeReq.body.trim() !== ''
    );
  }

  return (
    activeReq.name !== savedReq.name ||
    activeReq.method !== savedReq.method ||
    activeReq.url !== savedReq.url ||
    activeReq.bodyMode !== savedReq.bodyMode ||
    activeReq.body !== savedReq.body ||
    JSON.stringify(activeReq.params) !== JSON.stringify(savedReq.params) ||
    JSON.stringify(activeReq.headers) !== JSON.stringify(savedReq.headers)
  );
}

function App() {
  // load saved collections/history once on startup (with fallback if localStorage was corrupted)
  const [initialData] = useState(() => loadWorkspace());
  const [preferences, setPreferences] = useState(() => loadPreferences());

  const [collections, setCollections] = useState(initialData.collections);
  const [requests, setRequests] = useState(initialData.requests);
  const [history, setHistory] = useState(initialData.history);
  const [activeRequest, setActiveRequest] = useState(() => {
    if (initialData.requests.length > 0) {
      return cloneRequest(initialData.requests[0]);
    }
    return createBlankRequest();
  });

  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [urlError, setUrlError] = useState('');
  // keep sidebar closed by default on phones so composer has full width
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768;
    }
    return true;
  });

  // modal & toast state
  const [toast, setToast] = useState(null);
  const [saveModalState, setSaveModalState] = useState({ isOpen: false, mode: 'save' });
  const [collectionModalState, setCollectionModalState] = useState({
    isOpen: false,
    mode: 'create',
    targetCollection: null,
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    onConfirm: null,
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // refs hold values we need to read/mutate without causing extra re-renders
  const abortControllerRef = useRef(null);
  const didTimeoutRef = useRef(false);
  const searchInputRef = useRef(null);
  const shortcutHandlersRef = useRef({});

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: generateId(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // let user know if malformed localStorage had to be reset on boot
  useEffect(() => {
    if (initialData.recovered) {
      showToast('Corrupted local storage was detected and safely reset to defaults.', 'warning');
    }
  }, [initialData.recovered, showToast]);

  // auto-save workspace whenever collections, requests, history, or limit changes
  useEffect(() => {
    saveWorkspace(collections, requests, history, preferences.historyLimit);
  }, [collections, requests, history, preferences.historyLimit]);

  // auto-save settings
  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  // abort in-flight request if App ever unmounts
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const savedRequestMatch = requests.find((r) => r.id === activeRequest.id);
  const isSaved = Boolean(savedRequestMatch);
  const isModified = hasUnsavedChanges(activeRequest, savedRequestMatch);

  // load a saved request or history snapshot into the composer
  const handleSelectRequest = (req) => {
    if (abortControllerRef.current) {
      didTimeoutRef.current = false;
      abortControllerRef.current.abort();
    }
    setActiveRequest(cloneRequest(req));
    setResponse(null);
    setUrlError('');
    // auto-close drawer on mobile after picking a request
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  // start a fresh unsaved request
  const handleNewRequest = () => {
    if (abortControllerRef.current) {
      didTimeoutRef.current = false;
      abortControllerRef.current.abort();
    }
    setActiveRequest(createBlankRequest());
    setResponse(null);
    setUrlError('');
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  // wipe composer fields back to empty GET
  const handleResetRequest = () => {
    setActiveRequest((prev) => ({
      ...prev,
      method: 'GET',
      url: '',
      params: [],
      headers: [],
      bodyMode: 'none',
      body: '',
      updatedAt: Date.now(),
    }));
    setResponse(null);
    setUrlError('');
  };

  // merge partial edits from RequestComposer into activeRequest
  const handleRequestChange = (partial) => {
    if (partial.url !== undefined && urlError) {
      setUrlError('');
    }
    setActiveRequest((prev) => ({
      ...prev,
      ...partial,
      updatedAt: Date.now(),
    }));
  };

  // collection create / rename / delete handlers
  const handleOpenCreateCollection = () => {
    setCollectionModalState({
      isOpen: true,
      mode: 'create',
      targetCollection: null,
    });
  };

  const handleOpenRenameCollection = (col) => {
    setCollectionModalState({
      isOpen: true,
      mode: 'rename',
      targetCollection: col,
    });
  };

  const handleCollectionModalSubmit = (name) => {
    if (collectionModalState.mode === 'create') {
      const newCol = {
        id: generateId(),
        name: name,
        requestIds: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setCollections((prev) => [...prev, newCol]);
      showToast(`Created collection "${name}"`);
    } else if (collectionModalState.targetCollection) {
      const targetId = collectionModalState.targetCollection.id;
      setCollections((prev) =>
        prev.map((col) =>
          col.id === targetId ? { ...col, name: name, updatedAt: Date.now() } : col
        )
      );
      showToast(`Renamed collection to "${name}"`);
    }
    setCollectionModalState({ isOpen: false, mode: 'create', targetCollection: null });
  };

  const performDeleteCollection = (col) => {
    const idsToRemove = new Set(col.requestIds);
    setCollections((prev) => prev.filter((c) => c.id !== col.id));
    setRequests((prev) => prev.filter((r) => !idsToRemove.has(r.id)));

    // if the currently open request lived in this folder, keep it open as an unsaved draft
    if (idsToRemove.has(activeRequest.id)) {
      setActiveRequest((prev) => ({ ...prev, collectionId: undefined }));
    }
    showToast(`Deleted collection "${col.name}"`, 'info');
  };

  const handleDeleteCollection = (col) => {
    const requestCount = col.requestIds.length;
    if (requestCount === 0) {
      performDeleteCollection(col);
      return;
    }

    // warn user before wiping a non-empty collection
    setConfirmState({
      isOpen: true,
      title: 'Delete Collection?',
      message: `"${col.name}" contains ${requestCount} saved request(s). Deleting this collection will permanently delete all of its requests.`,
      confirmLabel: 'Delete Collection',
      onConfirm: () => {
        performDeleteCollection(col);
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  // save current request in place, or open modal if its brand new
  const handleSaveRequest = () => {
    if (isSaved) {
      const updatedCopy = { ...cloneRequest(activeRequest), updatedAt: Date.now() };
      setRequests((prev) =>
        prev.map((r) => (r.id === updatedCopy.id ? updatedCopy : r))
      );
      setActiveRequest(updatedCopy);
      showToast(`Saved "${updatedCopy.name}"`);
      return;
    }
    setSaveModalState({ isOpen: true, mode: 'save' });
  };

  const handleSaveAsRequest = () => {
    setSaveModalState({ isOpen: true, mode: 'saveAs' });
  };

  const handleSaveModalConfirm = (payload) => {
    let targetCollectionId = payload.collectionId;

    // if user picked "+ Create new collection...", make that folder first
    if (!targetCollectionId && payload.newCollectionName) {
      const newColId = generateId();
      const newCol = {
        id: newColId,
        name: payload.newCollectionName,
        requestIds: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setCollections((prev) => [...prev, newCol]);
      targetCollectionId = newColId;
    }

    const requestId =
      saveModalState.mode === 'saveAs' || isSaved ? generateId() : activeRequest.id;

    const savedReq = {
      ...cloneRequest(activeRequest),
      id: requestId,
      name: payload.name,
      collectionId: targetCollectionId,
      updatedAt: Date.now(),
    };

    setRequests((prev) => [...prev, savedReq]);
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id === targetCollectionId && !col.requestIds.includes(requestId)) {
          return {
            ...col,
            requestIds: [...col.requestIds, requestId],
            updatedAt: Date.now(),
          };
        }
        return col;
      })
    );

    setActiveRequest(cloneRequest(savedReq));
    setSaveModalState({ isOpen: false, mode: 'save' });
    showToast(`Saved "${savedReq.name}"`);
  };

  const handleDuplicateRequest = (req) => {
    const newId = generateId();
    const copy = {
      ...cloneRequest(req),
      id: newId,
      name: `${req.name} (Copy)`,
      updatedAt: Date.now(),
    };

    setRequests((prev) => [...prev, copy]);
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id === req.collectionId || col.requestIds.includes(req.id)) {
          return {
            ...col,
            requestIds: [...col.requestIds, newId],
            updatedAt: Date.now(),
          };
        }
        return col;
      })
    );
    showToast(`Duplicated "${req.name}"`);
  };

  const handleDeleteRequest = (req) => {
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setCollections((prev) =>
      prev.map((col) => ({
        ...col,
        requestIds: col.requestIds.filter((id) => id !== req.id),
      }))
    );

    if (activeRequest.id === req.id) {
      setActiveRequest((prev) => ({ ...prev, collectionId: undefined }));
    }
    showToast(`Deleted "${req.name}"`, 'info');
  };

  // history + settings actions
  const handleRequestClearHistory = () => {
    setConfirmState({
      isOpen: true,
      title: 'Clear Request History?',
      message: `This will remove all ${history.length} recent history record(s) from local storage.`,
      confirmLabel: 'Clear History',
      onConfirm: () => {
        setHistory([]);
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        showToast('History cleared', 'info');
      },
    });
  };

  const handleChangeHistoryLimit = (newLimit) => {
    setPreferences((prev) => ({ ...prev, historyLimit: newLimit }));
    setHistory((prev) => prev.slice(0, newLimit));
    showToast(`History limit set to ${newLimit}`);
  };

  const handleRequestResetSample = () => {
    setConfirmState({
      isOpen: true,
      title: 'Restore Sample Data?',
      message: 'This will replace your current collections, saved requests, and history with the default sample workspace.',
      confirmLabel: 'Restore Samples',
      onConfirm: () => {
        const sample = getSampleWorkspace();
        setCollections(sample.collections);
        setRequests(sample.requests);
        setHistory(sample.history);
        setActiveRequest(cloneRequest(sample.requests[0]));
        setResponse(null);
        setUrlError('');
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        setIsSettingsOpen(false);
        showToast('Sample workspace restored', 'info');
      },
    });
  };

  // abort active fetch request immediately
  const handleCancelRequest = () => {
    if (abortControllerRef.current) {
      didTimeoutRef.current = false;
      abortControllerRef.current.abort();
    }
  };

  // send active HTTP request with URL validation, timeout, and abort support
  const handleSendRequest = async () => {
    // stop double clicks from sending two overlapping requests
    if (isLoading) return;

    const validation = validateUrl(activeRequest.url);
    if (!validation.isValid) {
      setUrlError(validation.error);
      return;
    }

    setUrlError('');
    setIsLoading(true);
    setResponse(null);
    didTimeoutRef.current = false;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    // auto-abort if server takes longer than 20s
    const timeoutId = setTimeout(() => {
      didTimeoutRef.current = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const result = await executeHttpRequest(activeRequest, controller.signal);
      setResponse(result);

      // push successful/4xx/5xx run to top of history
      const historyEntry = {
        id: generateId(),
        method: activeRequest.method,
        url: result.finalUrl,
        timestamp: result.timestamp,
        status: result.status,
        durationMs: result.durationMs,
        requestSnapshot: cloneRequest(activeRequest),
      };
      setHistory((prev) => [historyEntry, ...prev].slice(0, preferences.historyLimit));
    } catch (err) {
      // figure out if it was aborted by timer, cancelled by user, or blocked by network/CORS
      if (err.name === 'AbortError') {
        if (didTimeoutRef.current) {
          setResponse({
            status: null,
            statusText: null,
            durationMs: REQUEST_TIMEOUT_MS,
            sizeBytes: null,
            headers: {},
            rawBody: '',
            prettyBody: '',
            isJson: false,
            contentType: 'text/plain',
            timestamp: Date.now(),
            error: `Request timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds without a server response.`,
            errorType: 'timeout',
          });
        } else {
          setResponse({
            status: null,
            statusText: null,
            durationMs: null,
            sizeBytes: null,
            headers: {},
            rawBody: '',
            prettyBody: '',
            isJson: false,
            contentType: 'text/plain',
            timestamp: Date.now(),
            error: 'Request was cancelled before completion.',
            errorType: 'aborted',
          });
        }
      } else {
        setResponse({
          status: null,
          statusText: null,
          durationMs: null,
          sizeBytes: null,
          headers: {},
          rawBody: '',
          prettyBody: '',
          isJson: false,
          contentType: 'text/plain',
          timestamp: Date.now(),
          error: `${err.name}: ${err.message}`,
          errorType: 'network',
        });

        // log failed network calls in history too so they can be inspected/retried
        const failedEntry = {
          id: generateId(),
          method: activeRequest.method,
          url: activeRequest.url.trim(),
          timestamp: Date.now(),
          status: null,
          durationMs: null,
          requestSnapshot: cloneRequest(activeRequest),
        };
        setHistory((prev) => [failedEntry, ...prev].slice(0, preferences.historyLimit));
      }
    } finally {
      // always clear timer and ref regardless of pass or fail
      clearTimeout(timeoutId);
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  // point ref to latest functions so keydown listener doesnt read old state closures
  shortcutHandlersRef.current = {
    send: handleSendRequest,
    save: handleSaveRequest,
    isModalOpen:
      saveModalState.isOpen ||
      collectionModalState.isOpen ||
      confirmState.isOpen ||
      isSettingsOpen,
  };

  // global keyboard shortcuts (Ctrl/Cmd + Enter / S / B / K)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      const hasModifier = e.ctrlKey || e.metaKey;
      if (!hasModifier) return;

      const key = e.key.toLowerCase();
      if (shortcutHandlersRef.current.isModalOpen) return;

      if (key === 'enter') {
        e.preventDefault();
        shortcutHandlersRef.current.send();
      } else if (key === 's') {
        e.preventDefault();
        shortcutHandlersRef.current.save();
      } else if (key === 'b') {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      } else if (key === 'k') {
        e.preventDefault();
        setIsSidebarOpen(true);
        // wait one tick for Sidebar search input to mount if it was collapsed
        setTimeout(() => {
          if (searchInputRef.current) {
            searchInputRef.current.focus();
          }
        }, 0);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return (
    <ThemeProvider>
      <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans">
        <Topbar
          activeRequestName={activeRequest.name}
          isModified={isModified}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        <div className="flex-1 flex min-h-0 relative">
          <Sidebar
            collections={collections}
            requests={requests}
            history={history}
            activeRequestId={activeRequest.id}
            searchInputRef={searchInputRef}
            onSelectRequest={handleSelectRequest}
            onNewRequest={handleNewRequest}
            onNewCollection={handleOpenCreateCollection}
            onRenameCollection={handleOpenRenameCollection}
            onDeleteCollection={handleDeleteCollection}
            onDuplicateRequest={handleDuplicateRequest}
            onDeleteRequest={handleDeleteRequest}
            onClearHistory={handleRequestClearHistory}
            isOpen={isSidebarOpen}
            onToggleOpen={() => setIsSidebarOpen((prev) => !prev)}
          />

          <WorkspaceLayout
            request={activeRequest}
            response={response}
            isLoading={isLoading}
            isSaved={isSaved}
            urlError={urlError}
            onRequestChange={handleRequestChange}
            onSendRequest={handleSendRequest}
            onCancelRequest={handleCancelRequest}
            onResetRequest={handleResetRequest}
            onSaveRequest={handleSaveRequest}
            onSaveAsRequest={handleSaveAsRequest}
          />
        </div>

        <SaveRequestModal
          isOpen={saveModalState.isOpen}
          onClose={() => setSaveModalState({ isOpen: false, mode: 'save' })}
          collections={collections}
          initialName={
            saveModalState.mode === 'saveAs'
              ? `${activeRequest.name} (Copy)`
              : activeRequest.name
          }
          initialCollectionId={activeRequest.collectionId}
          onSave={handleSaveModalConfirm}
        />

        <CollectionNameModal
          isOpen={collectionModalState.isOpen}
          onClose={() =>
            setCollectionModalState({ isOpen: false, mode: 'create', targetCollection: null })
          }
          title={
            collectionModalState.mode === 'create'
              ? 'New Collection'
              : 'Rename Collection'
          }
          submitLabel={collectionModalState.mode === 'create' ? 'Create' : 'Rename'}
          initialName={
            collectionModalState.targetCollection
              ? collectionModalState.targetCollection.name
              : ''
          }
          onSubmit={handleCollectionModalSubmit}
        />

        <ConfirmModal
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
          title={confirmState.title}
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          onConfirm={confirmState.onConfirm}
        />

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          historyLimit={preferences.historyLimit}
          onChangeHistoryLimit={handleChangeHistoryLimit}
          onRequestResetSample={handleRequestResetSample}
        />

        <Toast toast={toast} onDismiss={dismissToast} />
      </div>
    </ThemeProvider>
  );
}

export default App;
