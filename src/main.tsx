/**
 * Application entry point.
 * Renders the root App component with StrictMode for development.
 * Wraps in ErrorBoundary to catch rendering errors instead of showing a white screen.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

// Service worker management - unregister old cached versions first
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    // Unregister ALL existing service workers to clear old caches
    const registrations = await navigator.serviceWorker.getRegistrations();
    for (const registration of registrations) {
      await registration.unregister();
    }
    // Register the fresh service worker
    try {
      await navigator.serviceWorker.register('/sw.js');
    } catch {
      // Registration failed - app still works via IndexedDB
    }
  });
}

// Catch synchronous render errors too
window.addEventListener('error', (event) => {
  console.error('[Global Error]', event.error || event.message);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('[Unhandled Promise]', event.reason);
});

// Don't remove the loader here — App.tsx does it after first successful render
// to avoid a white screen if React crashes during mount

const root = document.getElementById('root');
if (!root) {
  document.body.innerHTML = `<div style="padding:40px;font-family:system-ui;color:#ef4444;">
    <h1>Error: #root element not found in HTML</h1>
  </div>`;
} else {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <ErrorBoundary>
        <App onMounted={() => {
          const loader = document.getElementById('app-loader');
          if (loader) loader.remove();
        }} />
      </ErrorBoundary>
    </React.StrictMode>,
  );
}
