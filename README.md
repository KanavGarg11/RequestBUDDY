![RequestBUDDY Logo](./public/requestbuddy-banner.png)

# RequestBUDDY — Browser-Based API Testing & Request Workspace

RequestBUDDY is a lightweight, responsive, client-side HTTP API testing and debugging workspace built with **React**, **Vite**, and **Tailwind CSS v4**. Designed as a clean developer tool, it lets you compose HTTP requests, inspect responses and headers, organize saved requests into collections, and track recent request history locally in your browser.

---

## Screenshots

### 1. Dark Mode — `GET` Request & Syntax-Highlighted JSON Response
![Dark Mode GET Request Example](./public/preview_image_1.png)

### 2. Light Mode — `POST` Request with JSON Payload
![Light Mode POST Request Example](./public/preview_image_2.png)

### 3. Workspace Settings & Local Storage Preferences
![Workspace Settings Example](./public/preview_image_3.png)

### 4. Request History Tab with Method & Status Filters
![History Tab Example](./public/preview_image_4.png)

---

## Features Implemented

### Request Composer
- **HTTP Methods:** Supports `GET`, `POST`, `PUT`, `PATCH`, and `DELETE`.
- **URL Validation:** Validates `http://` / `https://` format before sending and shows clear inline validation feedback.
- **Query Parameters Editor:** Add, edit, toggle (enable/disable), and delete key-value pairs. Enabled parameters are safely serialized onto the URL via `URL` + `URLSearchParams`; disabled or blank rows are ignored.
- **Headers Editor:** Add, edit, toggle, and delete headers with automatic warnings for browser-restricted headers (`Host`, `Origin`, `Cookie`, `Content-Length`, `Sec-*`, `Proxy-*`).
- **Body Editor:** Supports `None`, `JSON`, and `Plain Text` modes, with one-click **Format JSON** pretty-printing and non-destructive syntax error reporting. Automatically attaches `Content-Type: application/json` for JSON payloads unless you supply a custom `Content-Type`.
- **Execution Guards:** Prevents accidental duplicate sends while a request is running and supports **Reset** to clear the current request.

### Real HTTP Execution & Response Inspector
- **Native `fetch` + `AbortController`:** Supports mid-flight **Cancel** and a 20-second request timeout.
- **Timing & Size Metrics:** Measures request duration via `performance.now()` and exact UTF-8 byte size via `new Blob([text]).size`.
- **Honest Error Classification:** Distinguishes HTTP `4xx`/`5xx` server responses from user cancellation, timeouts, and network/CORS failures.
- **Response Inspector:**
  - **Body Tab:** Pretty-printed JSON with XSS-safe React token highlighting (`JsonViewer`), `Pretty` / `Raw` toggle, clean empty-body handling (`204 No Content`), and **Copy Body**.
  - **Headers Tab:** Key-value table of browser-accessible response headers + **Copy Headers**.

### Collections, History & Preferences
- **Collections & Saved Requests:** Create, rename, and delete collections (with confirmation before deleting non-empty collections). Save, update, Save As, duplicate, load, and delete requests.
- **Request History:** Logs recent requests with method, URL, status, and duration; includes search, **Method** and **Status Category** (`2xx`–`5xx`, `Network/Abort`) filters, configurable history retention limit, and confirmation before clearing.
- **Versioned `localStorage` Persistence:** Saves collections, requests, history, and preferences under schema-versioned keys (`v1`) and safely recovers to sample defaults if stored JSON is malformed or mismatched.
- **Themes & Shortcuts:** Dark, Light, and System (`prefers-color-scheme`) themes, responsive mobile slide-over sidebar drawer, and keyboard shortcuts (`Ctrl/Cmd + Enter` Send, `Ctrl/Cmd + S` Save, `Ctrl/Cmd + B` Toggle Sidebar, `Ctrl/Cmd + K` Search).

---

## Tech Stack

- **UI Framework:** React 18 (JavaScript / JSX)
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` — zero PostCSS/Autoprefixer config)
- **Icons:** Lucide React
- **Networking:** Native Browser `fetch()` + `AbortController`
- **Testing:** Vitest + React Testing Library + jsdom

---

## Architecture & Request Lifecycle

```text
+-------------------------------------------------------------------+
|                        Persisted State (localStorage)             |
|   Collections | Saved Requests | Bounded History | Preferences    |
+---------------------------------+---------------------------------+
                                  | loadWorkspace() / saveWorkspace()
                                  v
+-------------------------------------------------------------------+
|                           App.jsx (State)                         |
|  activeRequest (draft)  <--->  RequestComposer (Method/URL/Tabs)  |
|                                       |                           |
|                                       v  Send (validateUrl)       |
|  http.js: buildRequestUrl + buildRequestHeaders + AbortController |
|                                       |                           |
|                                       v  await fetch(url, signal) |
|  ResponseViewer  <---  status / headers / timing / error state    |
+-------------------------------------------------------------------+
```

### Key Directories
- `src/lib/http.js` — URL validation, query serialization, forbidden-header filtering, and `fetch()` runner.
- `src/lib/storage.js` — Versioned `localStorage` persistence with schema checks and malformed-data recovery.
- `src/components/composer/` — `RequestComposer`, `KeyValueTable`, `BodyEditor`.
- `src/components/response/` — `ResponseViewer`, `JsonViewer`.
- `src/components/collections/` — `SaveRequestModal`, `CollectionNameModal`.
- `src/components/layout/` — `Topbar`, `Sidebar`, `WorkspaceLayout`, `SettingsModal`.
- `src/components/ui/` — `Button`, `Input`, `MethodBadge`, `StatusBadge`, `Tabs`, `Modal`, `ConfirmModal`, `Toast`.
- `src/test/` — Unit, component, and integration tests.

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm

### Setup & Scripts

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit, component, and integration tests
npm test

# Build production static bundle (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## Browser Networking & Known Limitations

1. **CORS Policy Enforcement:** Because RequestBUDDY runs 100% inside the browser without a backend proxy, target APIs must include `Access-Control-Allow-Origin` headers. Public test APIs (such as `jsonplaceholder.typicode.com` and `dummyjson.com`) or local backend servers with CORS enabled work directly; servers without CORS headers are blocked by the browser.
2. **Forbidden Browser Headers:** Browsers prevent client-side JavaScript from setting controlled headers (`Cookie`, `Host`, `Origin`, `User-Agent`, `Referer`, `Content-Length`, `Sec-*`, `Proxy-*`). RequestBUDDY warns on these headers in the UI and skips sending them.
3. **Local-Only Storage:** Collections, requests, and history are stored locally in `localStorage` (not a cloud database or encrypted secrets vault). Do not store production credentials or private API keys.
4. **No Scripting / OAuth / GraphQL:** Built as a focused v1 REST request workspace without a test-script sandbox or multi-user sync.

---

## Deployment

The production build (`npm run build`) generates a static bundle in `dist/` ready for **Vercel** (`vercel.json` included) or **Netlify**.
