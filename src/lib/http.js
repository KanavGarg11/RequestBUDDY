export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

// browsers block JS from overriding these headers for security (Fetch spec forbidden headers)
// keeping them in a Set makes lookup quick and easy
const FORBIDDEN_HEADERS = new Set([
  'accept-charset',
  'accept-encoding',
  'access-control-request-headers',
  'access-control-request-method',
  'connection',
  'content-length',
  'cookie',
  'cookie2',
  'date',
  'dnt',
  'expect',
  'host',
  'keep-alive',
  'origin',
  'referer',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'user-agent',
  'via',
]);

// check if a header name is blocked by the browser
export function isForbiddenHeader(headerName) {
  if (!headerName) return false;
  const lower = headerName.trim().toLowerCase();
  // anything starting with proxy- or sec- is also restricted by browsers
  return (
    FORBIDDEN_HEADERS.has(lower) ||
    lower.startsWith('proxy-') ||
    lower.startsWith('sec-')
  );
}

// basic url validation before we fire fetch()
export function validateUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { isValid: false, error: 'Please enter a request URL.' };
  }

  try {
    // built-in URL parser throws automatically if format is broken
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        isValid: false,
        error: 'URL must start with http:// or https://',
      };
    }
    return { isValid: true, error: '' };
  } catch {
    return {
      isValid: false,
      error: 'Invalid URL format. Example: https://jsonplaceholder.typicode.com/posts',
    };
  }
}

// attach only enabled query params onto the URL safely using searchParams
export function buildRequestUrl(baseUrl, params) {
  const urlObj = new URL(baseUrl.trim());

  for (const param of params || []) {
    if (param.enabled && param.key.trim() !== '') {
      // append handles spaces & special chars encoding automatically (way safer than string +)
      urlObj.searchParams.append(param.key.trim(), param.value);
    }
  }

  return urlObj.toString();
}

// convert enabled header rows into a plain object for fetch()
export function buildRequestHeaders(headersList, method, bodyMode) {
  const headersObj = {};
  let hasContentType = false;

  for (const row of headersList || []) {
    const key = (row.key || '').trim();
    if (!row.enabled || key === '') continue;

    // skip browser-blocked headers so they dont cause weird fetch errors
    if (isForbiddenHeader(key)) continue;

    if (key.toLowerCase() === 'content-type') {
      hasContentType = true;
    }
    headersObj[key] = row.value;
  }

  // auto-add json content-type if user is sending JSON and didnt set one manually
  if (method !== 'GET' && bodyMode === 'json' && !hasContentType) {
    headersObj['Content-Type'] = 'application/json';
  }

  return headersObj;
}

// runs the actual fetch call, times it, and parses response headers + body
export async function executeHttpRequest(request, signal) {
  const finalUrl = buildRequestUrl(request.url, request.params);
  const headers = buildRequestHeaders(request.headers, request.method, request.bodyMode);

  const fetchOptions = {
    method: request.method,
    headers: headers,
    // connect AbortController signal so user Cancel or timeout can abort mid-flight
    signal: signal,
  };

  // GET requests cant have a body in browser fetch
  if (request.method !== 'GET' && request.bodyMode !== 'none') {
    fetchOptions.body = request.body;
  }

  // performance.now() gives sub-millisecond timing unlike Date.now()
  const startTime = performance.now();
  const res = await fetch(finalUrl, fetchOptions);
  const durationMs = performance.now() - startTime;

  // read body as text first so non-JSON or empty 204 responses dont crash .json()
  const rawBody = await res.text();

  // copy Headers iterator into normal JS object for UI + copy button
  const responseHeaders = {};
  res.headers.forEach((value, key) => {
    responseHeaders[key] = value;
  });

  // if response is valid JSON make a formatted copy, otherwise leave raw text as-is
  let prettyBody = rawBody;
  let isJson = false;
  if (rawBody.trim() !== '') {
    try {
      const parsed = JSON.parse(rawBody);
      prettyBody = JSON.stringify(parsed, null, 2);
      isJson = true;
    } catch {
      // plain text / html response, not json
    }
  }

  return {
    finalUrl: finalUrl,
    // note: 404/500 responses resolve here normally (fetch only throws on network/CORS fails)
    status: res.status,
    statusText: res.statusText || '',
    ok: res.ok,
    durationMs: durationMs,
    // Blob().size gives actual UTF-8 byte count instead of string char count
    sizeBytes: new Blob([rawBody]).size,
    headers: responseHeaders,
    rawBody: rawBody,
    prettyBody: prettyBody,
    isJson: isJson,
    contentType: res.headers.get('content-type') || 'text/plain',
    timestamp: Date.now(),
    error: null,
    errorType: null,
  };
}
