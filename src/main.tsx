import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { getSettings, initializeStorage } from './services/storage';
import { applyDisplayPreferences } from './utils/theme';

initializeStorage();
applyDisplayPreferences(getSettings());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
