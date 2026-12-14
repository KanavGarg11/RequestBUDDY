import { describe, it, expect } from 'vitest';
import {
  loadWorkspace,
  saveWorkspace,
  loadPreferences,
  savePreferences,
  WORKSPACE_STORAGE_KEY,
  WORKSPACE_SCHEMA_VERSION,
} from '../lib/storage.js';
import { formatBytes, formatDuration } from '../lib/utils.js';

function createMemoryStorage() {
  const store = {};
  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, val) => {
      store[key] = String(val);
    },
  };
}

describe('Formatting helpers', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1 KB');
  });

  it('formats durations in ms and seconds', () => {
    expect(formatDuration(142.4)).toBe('142 ms');
    expect(formatDuration(1500)).toBe('1.50 s');
  });
});

describe('Storage persistence & malformed-data recovery', () => {
  it('seeds sample data when storage is empty', () => {
    const storage = createMemoryStorage();
    const data = loadWorkspace(storage);

    expect(data.recovered).toBe(false);
    expect(data.collections.length).toBeGreaterThan(0);
    expect(data.requests.length).toBeGreaterThan(0);
  });

  it('persists workspace and bounds history to historyLimit', () => {
    const storage = createMemoryStorage();
    const initial = loadWorkspace(storage);

    const manyHistory = [initial.history[0], initial.history[1], initial.history[0]];
    saveWorkspace(initial.collections, initial.requests, manyHistory, 2, storage);

    const reloaded = loadWorkspace(storage);
    expect(reloaded.recovered).toBe(false);
    expect(reloaded.history.length).toBe(2);
  });

  it('recovers safely when stored JSON is corrupted', () => {
    const storage = createMemoryStorage();
    storage.setItem(WORKSPACE_STORAGE_KEY, '{broken-json!!!');

    const recovered = loadWorkspace(storage);
    expect(recovered.recovered).toBe(true);
    expect(recovered.collections.length).toBeGreaterThan(0);
  });

  it('recovers safely when stored schema version does not match', () => {
    const storage = createMemoryStorage();
    storage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({ version: 999, collections: [], requests: [], history: [] })
    );

    const recovered = loadWorkspace(storage);
    expect(recovered.recovered).toBe(true);
  });

  it('filters out individually damaged records without crashing', () => {
    const storage = createMemoryStorage();
    storage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({
        version: WORKSPACE_SCHEMA_VERSION,
        collections: [{ id: 'c1', name: 'Valid Col', requestIds: [] }, { bad: true }],
        requests: [{ broken: true }],
        history: [],
      })
    );

    const data = loadWorkspace(storage);
    expect(data.recovered).toBe(false);
    expect(data.collections).toHaveLength(1);
    expect(data.requests).toHaveLength(0);
  });

  it('saves and loads user preferences safely', () => {
    const storage = createMemoryStorage();
    savePreferences({ historyLimit: 50 }, storage);
    expect(loadPreferences(storage)).toEqual({ historyLimit: 50 });
  });
});
