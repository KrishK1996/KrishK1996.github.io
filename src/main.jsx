import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

console.log('%c∞', 'font: 56px serif; color: #7cc7ff; text-shadow: 0 0 18px #7cc7ff');
console.log('%cBuilt with React, Vite and Three.js. There is more in /orbit.', 'font: 12px monospace; color: #a9b0c0');
