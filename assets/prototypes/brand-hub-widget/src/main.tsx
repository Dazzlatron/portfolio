import React from 'react';
import { render } from 'react-dom';
import interUrl from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import App from './App';
import './index.css';

// ---------------------------------------------------------------
// Preview page only. Nothing here goes into the SharePoint web part.
// ---------------------------------------------------------------

// Fonts: the widget asks for 'CoStar Brown' (brand names) and 'Inter' (everything
// else) but doesn't load them. CoStar Brown can't be served on a public page, so
// this preview loads a self-hosted Inter under both names.
const loadFonts = () =>
  Promise.all(
    ['Inter', 'CoStar Brown'].map((family) => {
      const face = new FontFace(family, `url(${interUrl}) format('woff2')`, {
        weight: '100 900',
        display: 'swap',
      });
      document.fonts.add(face);
      return face.load();
    })
  ).catch(() => {
    // If the font fails, the widget falls back to Segoe UI / Arial
  });

// Embedded mode (?embed): when this page sits in an iframe on the portfolio,
// it drops the page padding and tells the parent page how tall it is, so the
// iframe can grow and shrink as the tray opens and closes, with no inner scrollbar.
const embedded = new URLSearchParams(window.location.search).has('embed');
document.documentElement.classList.toggle('is-embedded', embedded);

const root = document.getElementById('root') as HTMLElement;

if (embedded && window.parent !== window) {
  let lastHeight = 0;
  const reportHeight = () => {
    const height = Math.ceil(root.getBoundingClientRect().height);
    if (height === lastHeight) return;
    lastHeight = height;
    window.parent.postMessage({ type: 'brand-hub:height', height }, window.location.origin);
  };
  new ResizeObserver(reportHeight).observe(root);
  loadFonts().then(reportHeight);
} else {
  loadFonts();
}

render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  root
);
