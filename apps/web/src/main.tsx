import './lib/observability';
import { ErrorBoundary } from '@sentry/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { UiProvider } from './context/UiProvider';
import { registerWebMcpTools } from './webmcp/register';
import './index.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root container missing');
registerWebMcpTools();

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary fallback={<p role="alert">Something went wrong.</p>}>
      <BrowserRouter>
        <UiProvider>
          <App />
        </UiProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);