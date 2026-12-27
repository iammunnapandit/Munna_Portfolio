import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles.css';
import App from './App.jsx';

const root = document.getElementById('root');
const app = <StrictMode><App /></StrictMode>;
// The built page already has the words in it (see scripts/prerender.js). While developing it starts empty.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
