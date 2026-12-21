import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// fonts are bundled with the site (no Google Fonts round trip), so the first paint uses the real letters
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import './index.css';
import App from './App';

// Render only once the bundled fonts are decoded (or after 1.5 s at worst), so no text
// ever paints in a fallback font and then resizes: nav, hero and every section appear at their final size.
const fonts = ['400 1em "Instrument Serif"', 'italic 400 1em "Instrument Serif"', '400 1em Manrope', '600 1em Manrope', '700 1em Manrope', '400 1em "JetBrains Mono"'];
const fontsReady = Promise.race([
  Promise.all(fonts.map(f => document.fonts.load(f))),
  new Promise(r => setTimeout(r, 1500)),
]).catch(() => undefined);

fontsReady.then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
