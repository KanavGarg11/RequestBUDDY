import { SAMPLE_COLLECTIONS, SAMPLE_REQUESTS, SAMPLE_HISTORY } from '../data/sampleData.js';

// versioned keys so if we change data structure later, old storage wont break the app
export const WORKSPACE_STORAGE_KEY = 'requestbuddy_workspace_v1';
export const PREFERENCES_STORAGE_KEY = 'requestbuddy_preferences_v1';
export const WORKSPACE_SCHEMA_VERSION = 1;

export const DEFAULT_PREFERENCES = {
  historyLimit: 30,
};

// returns localStorage safely (some browsers throw in incognito/restricted mode)
function getSafeStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // storage blocked
  }
  return null;
}

// sanity check for saved request objects loaded from storage
function isValidRequest(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.method === 'string' &&
    typeof item.url === 'string' &&
    Array.isArray(item.params) &&
    Array.isArray(item.headers)
  );
}

// sanity check for collection objects
function isValidCollection(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    Array.isArray(item.requestIds)
  );
}

// sanity check for history items
function isValidHistoryItem(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.method === 'string' &&
    typeof item.url === 'string' &&
    isValidRequest(item.requestSnapshot)
  );
}

// clones sample data so mutating workspace state never changes the original constants
export function getSampleWorkspace() {
  return {
    collections: SAMPLE_COLLECTIONS.map((c) => ({ ...c, requestIds: [...c.requestIds] })),
    requests: SAMPLE_REQUESTS.map((r) => ({
      ...r,
      params: r.params.map((p) => ({ ...p })),
      headers: r.headers.map((h) => ({ ...h })),
    })),
    history: SAMPLE_HISTORY.map((h) => ({ ...h })),
    recovered: false,
  };
}

// loads saved workspace from localStorage; recovers cleanly to sample defaults if JSON is corrupted
export function loadWorkspace(customStorage) {
  const storage = getSafeStorage(customStorage);
  if (!storage) {
    return getSampleWorkspace();
  }

  try {
    const raw = storage.getItem(WORKSPACE_STORAGE_KEY);
    // first time user visits -> load bundled sample data
    if (!raw) {
      return getSampleWorkspace();
    }

    const parsed = JSON.parse(raw);

    const hasValidShape =
      parsed !== null &&
      typeof parsed === 'object' &&
      parsed.version === WORKSPACE_SCHEMA_VERSION &&
      Array.isArray(parsed.collections) &&
      Array.isArray(parsed.requests) &&
      Array.isArray(parsed.history);

    // if someone tampered with storage or old version doesnt match, reset cleanly
    if (!hasValidShape) {
      return { ...getSampleWorkspace(), recovered: true };
    }

    // drop any single broken entry while keeping valid ones
    const safeCollections = parsed.collections.filter(isValidCollection);
    const safeRequests = parsed.requests.filter(isValidRequest);
    const safeHistory = parsed.history.filter(isValidHistoryItem);

    return {
      collections: safeCollections,
      requests: safeRequests,
      history: safeHistory,
      recovered: false,
    };
  } catch {
    // malformed JSON in localStorage -> recover instead of crashing on startup
    return { ...getSampleWorkspace(), recovered: true };
  }
}

// save collections, requests, and capped history into localStorage
export function saveWorkspace(collections, requests, history, historyLimit, customStorage) {
  const storage = getSafeStorage(customStorage);
  if (!storage) return false;

  const limit = typeof historyLimit === 'number' && historyLimit > 0 ? historyLimit : DEFAULT_PREFERENCES.historyLimit;

  const payload = {
    version: WORKSPACE_SCHEMA_VERSION,
    savedAt: Date.now(),
    collections: collections,
    requests: requests,
    // cap history length so storage doesnt grow forever
    history: history.slice(0, limit),
  };

  try {
    storage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    // quota full or storage disabled
    return false;
  }
}

// load settings like historyLimit with safe defaults
export function loadPreferences(customStorage) {
  const storage = getSafeStorage(customStorage);
  if (!storage) return { ...DEFAULT_PREFERENCES };

  try {
    const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };

    const parsed = JSON.parse(raw);
    if (parsed !== null && typeof parsed === 'object' && parsed.version === WORKSPACE_SCHEMA_VERSION) {
      const limit = Number(parsed.historyLimit);
      return {
        historyLimit: !Number.isNaN(limit) && limit >= 5 && limit <= 200 ? limit : DEFAULT_PREFERENCES.historyLimit,
      };
    }
  } catch {
    // ignore bad prefs json
  }

  return { ...DEFAULT_PREFERENCES };
}

// save settings back to localStorage
export function savePreferences(preferences, customStorage) {
  const storage = getSafeStorage(customStorage);
  if (!storage) return false;

  try {
    storage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        version: WORKSPACE_SCHEMA_VERSION,
        historyLimit: preferences.historyLimit,
      })
    );
    return true;
  } catch {
    return false;
  }
}
