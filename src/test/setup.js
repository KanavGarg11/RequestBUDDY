import '@testing-library/jest-dom';

// jsdom does not implement window.matchMedia natively, so we provide a minimal stub
// so ThemeContext's system-theme check works cleanly in tests.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}
