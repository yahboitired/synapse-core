/**
 * SYNAPSE CORE - React Application Entry Point
 * Scientific Research Laboratory Management Platform
 * 
 * This file bootstraps the React application with:
 * - StrictMode for development checks
 * - Global styles import
 * - Root component rendering
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Import global styles
import './shared/styles.css';

// ============================================================================
// ROOT ELEMENT CHECK
// ============================================================================

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error(
    'Failed to find root element. ' +
    'Please ensure there is a <div id="root"></div> in your HTML.'
  );
}

// ============================================================================
// RENDER APPLICATION
// ============================================================================

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// ============================================================================
// HOT MODULE REPLACEMENT (HMR)
// ============================================================================

if (import.meta.hot) {
  import.meta.hot.accept();
}

// ============================================================================
// CONSOLE WELCOME MESSAGE
// ============================================================================

console.log(
  '%c SYNAPSE CORE ',
  'background: linear-gradient(135deg, #00F0FF, #8B5CF6); color: #0A0A0F; font-size: 24px; font-weight: bold; padding: 8px 16px; border-radius: 8px;'
);

console.log(
  '%cWhere Intelligence Meets Automation',
  'color: #00F0FF; font-size: 14px; font-style: italic;'
);

console.log(
  '%cScientific Research Laboratory Management Platform',
  'color: #71717A; font-size: 12px;'
);
