import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './shared/styles/base.css';
import './shared/styles/layout.css';
import './shared/styles/controls.css';
import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
