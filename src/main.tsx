import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@tensorpass/aiconnect-react/styles.css';
import './studio/studio.css';
import { Studio } from './studio/Studio.tsx';

createRoot(document.getElementById('root')!).render(<StrictMode><Studio /></StrictMode>);
