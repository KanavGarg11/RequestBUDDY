import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';

describe('RequestBUDDY App component & integration flows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('allows switching HTTP methods, adding/deleting parameter rows, and validating JSON body', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Change HTTP method from GET to POST
    const methodSelect = screen.getByLabelText('HTTP Method');
    await user.selectOptions(methodSelect, 'POST');
    expect(methodSelect.value).toBe('POST');

    // Add a query parameter row in the Params tab
    const addParamBtn = screen.getByRole('button', { name: /add query parameter/i });
    await user.click(addParamBtn);
    expect(screen.getAllByPlaceholderText('e.g. _limit').length).toBeGreaterThan(2);

    // Switch to Body tab and choose JSON mode
    const bodyTab = screen.getByRole('button', { name: /^Body$/i });
    await user.click(bodyTab);
    await user.click(screen.getByRole('button', { name: 'JSON' }));

    // Enter invalid JSON and verify error is reported without overwriting user text
    const textarea = screen.getByPlaceholderText(/Hello RequestBUDDY/i);
    await user.clear(textarea);
    await user.type(textarea, '{{bad json');
    await user.click(screen.getByRole('button', { name: /Format JSON/i }));

    expect(screen.getByText(/Invalid JSON/i)).toBeInTheDocument();
    expect(textarea.value).toBe('{bad json');
  });

  it('executes a request, inspects JSON response & headers, and handles 404 + network errors', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      // 1st call: 200 JSON
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'hello world' }), {
          status: 200,
          statusText: 'OK',
          headers: { 'content-type': 'application/json', 'x-test': '123' },
        })
      )
      // 2nd call: 404 HTTP error response
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
          statusText: 'Not Found',
          headers: { 'content-type': 'application/json' },
        })
      )
      // 3rd call: Network/CORS failure
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    const sendBtn = screen.getByRole('button', { name: /^Send$/i });
    await user.click(sendBtn);

    // 200 response renders status and JSON body
    await waitFor(() => {
      expect(screen.getByText('200')).toBeInTheDocument();
    });
    expect(screen.getByText(/hello world/i)).toBeInTheDocument();

    // Switch to Response Headers tab
    const headersTab = screen.getByRole('button', { name: /^Headers\s*2$/i });
    await user.click(headersTab);
    expect(screen.getByText('x-test')).toBeInTheDocument();

    // 2nd request: 404 should display as HTTP response, not network crash
    await user.click(screen.getByRole('button', { name: /^Send$/i }));
    await waitFor(() => {
      expect(screen.getByText('404')).toBeInTheDocument();
    });

    // 3rd request: Network/CORS error displays honest CORS explanation
    await user.click(screen.getByRole('button', { name: /^Send$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Network or CORS Request Failure/i)).toBeInTheDocument();
    });
  });

  it('creates a new request, saves it to a collection, and persists it in localStorage', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Click New Request in Sidebar
    await user.click(screen.getByRole('button', { name: /^New Request$/i }));

    // Edit URL
    const urlInput = screen.getByLabelText('Request URL');
    await user.clear(urlInput);
    await user.type(urlInput, 'https://dummyjson.com/users/1');

    // Click Save -> opens SaveRequestModal
    await user.click(screen.getByRole('button', { name: /^Save$/i }));

    const nameInput = screen.getByLabelText('Request Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Get Single User');

    await user.click(screen.getByRole('button', { name: /Save Request/i }));

    // Verify it appears in the Sidebar and is persisted in localStorage
    await waitFor(() => {
      expect(screen.getAllByText('Get Single User').length).toBeGreaterThan(0);
    });

    const stored = JSON.parse(localStorage.getItem('requestbuddy_workspace_v1'));
    expect(stored.requests.some((r) => r.name === 'Get Single User')).toBe(true);
  });
});
