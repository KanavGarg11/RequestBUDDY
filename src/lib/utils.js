// make a unique id for requests/collections/rows (never use array index as react key when editing lists)
export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // simple fallback just in case crypto.randomUUID isnt availble in some env
  return 'id_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

// turn raw byte number like 2048 into "2 KB"
export function formatBytes(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes) || bytes === 0) {
    return '0 B';
  }
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  // parseFloat trims ugly trailing zeros like 2.00 KB -> 2 KB
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

// show ms under 1 sec, otherwise convert to seconds
export function formatDuration(ms) {
  if (ms === null || ms === undefined || Number.isNaN(ms)) {
    return '0 ms';
  }
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}
