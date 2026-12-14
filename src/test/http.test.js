import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  validateUrl,
  buildRequestUrl,
  buildRequestHeaders,
  isForbiddenHeader,
  executeHttpRequest,
} from '../lib/http.js';

describe('HTTP URL validation & serialization', () => {
  it('rejects empty, malformed, and non-HTTP URLs', () => {
    expect(validateUrl('').isValid).toBe(false);
    expect(validateUrl('not-a-url').isValid).toBe(false);
    expect(validateUrl('ftp://example.com/file').isValid).toBe(false);
  });

  it('accepts valid http and https URLs', () => {
    expect(validateUrl('http://localhost:3000/users')).toEqual({ isValid: true, error: '' });
    expect(validateUrl('https://jsonplaceholder.typicode.com/posts')).toEqual({
      isValid: true,
      error: '',
    });
  });

  it('appends only enabled query parameters with non-empty keys', () => {
    const result = buildRequestUrl('https://api.example.com/items?existing=yes', [
      { id: '1', key: 'page', value: '2', enabled: true },
      { id: '2', key: 'ignored', value: 'no', enabled: false },
      { id: '3', key: '   ', value: 'blank', enabled: true },
      { id: '4', key: 'q', value: 'hello world', enabled: true },
    ]);

    expect(result).toBe('https://api.example.com/items?existing=yes&page=2&q=hello+world');
  });
});

describe('HTTP header builder & forbidden-header guards', () => {
  it('detects browser-forbidden headers case-insensitively', () => {
    expect(isForbiddenHeader('Cookie')).toBe(true);
    expect(isForbiddenHeader('HOST')).toBe(true);
    expect(isForbiddenHeader('Sec-Fetch-Mode')).toBe(true);
    expect(isForbiddenHeader('Authorization')).toBe(false);
  });

  it('filters disabled/forbidden headers and auto-sets Content-Type for JSON bodies', () => {
    const headers = buildRequestHeaders(
      [
        { id: '1', key: 'Host', value: 'spoof.com', enabled: true },
        { id: '2', key: 'Authorization', value: 'Bearer token', enabled: true },
        { id: '3', key: 'X-Disabled', value: '123', enabled: false },
      ],
      'POST',
      'json'
    );

    expect(headers).toEqual({
      Authorization: 'Bearer token',
      'Content-Type': 'application/json',
    });
  });

  it('does not auto-set Content-Type on GET requests', () => {
    const headers = buildRequestHeaders([], 'GET', 'json');
    expect(headers['Content-Type']).toBeUndefined();
  });
});

describe('executeHttpRequest', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses and pretty-prints a 200 JSON response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ id: 1, ok: true }), {
          status: 200,
          statusText: 'OK',
          headers: { 'content-type': 'application/json' },
        })
      )
    );

    const controller = new AbortController();
    const res = await executeHttpRequest(
      {
        method: 'GET',
        url: 'https://api.example.com/test',
        params: [],
        headers: [],
        bodyMode: 'none',
        body: '',
      },
      controller.signal
    );

    expect(res.status).toBe(200);
    expect(res.isJson).toBe(true);
    expect(res.prettyBody).toContain('"ok": true');
    expect(res.headers['content-type']).toBe('application/json');
  });

  it('treats HTTP 404 as a normal response rather than throwing a network error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('Not Found', {
          status: 404,
          statusText: 'Not Found',
          headers: { 'content-type': 'text/plain' },
        })
      )
    );

    const controller = new AbortController();
    const res = await executeHttpRequest(
      {
        method: 'GET',
        url: 'https://api.example.com/missing',
        params: [],
        headers: [],
        bodyMode: 'none',
        body: '',
      },
      controller.signal
    );

    expect(res.status).toBe(404);
    expect(res.isJson).toBe(false);
    expect(res.rawBody).toBe('Not Found');
  });

  it('handles empty 204 responses cleanly', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(null, {
          status: 204,
          statusText: 'No Content',
        })
      )
    );

    const controller = new AbortController();
    const res = await executeHttpRequest(
      {
        method: 'DELETE',
        url: 'https://api.example.com/item/1',
        params: [],
        headers: [],
        bodyMode: 'none',
        body: '',
      },
      controller.signal
    );

    expect(res.status).toBe(204);
    expect(res.rawBody).toBe('');
    expect(res.sizeBytes).toBe(0);
  });
});
