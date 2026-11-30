document.addEventListener("contextmenu", e => { const t = e.target; if (t.tagName === "IMG" || t.tagName === "VIDEO" || t.tagName === "AUDIO") e.preventDefault(); });
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { logAction } from './lib/logger';

console.log("%cMIND YOUR BUSINESS", "color: red; font-size: 40px; font-weight: bold; background: black; padding: 20px;");

logAction('init');

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);