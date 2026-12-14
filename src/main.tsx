import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Ignore uncaught errors injected by third-party browser extensions (e.g. VPN/request interceptors)
window.addEventListener(
  'error',
  (event) => {
    if (typeof event.filename === 'string' && event.filename.startsWith('chrome-extension://')) {
      event.preventDefault();
    }
  },
  true
);

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
