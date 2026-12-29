import { flushSync } from 'react-dom';

const WAVE_MS = 1200;
const ORB_MS = 2200;
const POINTS = 432; // vertices around the wave outline
const FRAMES = 30;
const CRESTS = 18;

const SUN_RAYS = Array.from({ length: 14 }, (_, i) => (
  `<path d="M50 ${i % 2 ? 9 : 2} L56 27 L44 27 Z" transform="rotate(${(i * 360) / 14} 50 50)"/>`
)).join('');

const SUN = `<svg viewBox="0 0 100 100"><defs>
  <radialGradient id="orbSun" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff6b8"/><stop offset=".4" stop-color="#ffc62e"/><stop offset="1" stop-color="#f07a0c"/></radialGradient>
  </defs><g class="theme-orb-rays" fill="#f9a13a">${SUN_RAYS}</g><circle cx="50" cy="50" r="25" fill="url(#orbSun)"/></svg>`;

const MOON = `<svg viewBox="0 0 100 100"><defs>
  <linearGradient id="orbMoon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c6dc"/></linearGradient>
  </defs><path d="M46 10 A41 41 0 1 0 90 62 A35 35 0 0 1 46 10 Z" fill="url(#orbMoon)"/>
  <g fill="#8fa0bd"><circle cx="22" cy="46" r="4.5"/><circle cx="31" cy="63" r="6"/><circle cx="46" cy="76" r="4"/><circle cx="29" cy="31" r="3"/><circle cx="64" cy="83" r="3"/></g></svg>`;

let current = 0; // id of the latest change, so an interrupted one does not clean up after it

// Outline of the wave at each step: a growing circle whose edge ripples as it travels.
function waveFrames(x, y) {
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) * 1.08;
  return Array.from({ length: FRAMES + 1 }, (_, f) => {
    const t = f / FRAMES;
    const radius = reach * (t * t * (3 - 2 * t));
    const points = Array.from({ length: POINTS }, (_, i) => {
      const angle = (i / POINTS) * Math.PI * 2;
      const r = radius * (1 + 0.045 * Math.sin(CRESTS * angle + t * Math.PI * 5));
      return `${(x + r * Math.cos(angle)).toFixed(1)}px ${(y + r * Math.sin(angle)).toFixed(1)}px`;
    });
    return `polygon(${points.join(',')})`;
  });
}

function showOrb(x, top, dark) {
  document.querySelector('.theme-orb')?.remove();
  const orb = document.createElement('div');
  orb.className = `theme-orb ${dark ? 'moon' : 'sun'}`;
  orb.setAttribute('aria-hidden', 'true');
  orb.style.left = `${x}px`;
  orb.style.top = `${top}px`;
  orb.innerHTML = `<div class="theme-orb-body">${dark ? MOON : SUN}</div>`;
  document.body.appendChild(orb);
  setTimeout(() => orb.remove(), ORB_MS);
}

/**
 * Apply a light/dark change with a sun or moon dropping from the header switch
 * while the new theme spreads from it as a wave. `apply` performs the state update.
 */
export function playThemeWave(dark, apply) {
  const reduce = document.documentElement.hasAttribute('data-reduce-motion')
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { apply(); return; }

  const rect = document.querySelector('.sun-moon-switch')?.getBoundingClientRect();
  const visible = rect && rect.width > 0;
  const x = visible ? rect.left + rect.width / 2 : window.innerWidth - 80;
  const y = visible ? rect.top + rect.height / 2 : 30;
  const orbX = Math.min(Math.max(x, 70), window.innerWidth - 70);
  const orbTop = (visible ? rect.bottom : 45) + 8;

  // Browsers without view transitions still get the sun / moon.
  if (!document.startViewTransition) {
    apply();
    showOrb(orbX, orbTop, dark);
    return;
  }

  const root = document.documentElement;
  current += 1;
  const id = current;
  root.classList.add('theme-waving');
  const transition = document.startViewTransition(() => {
    flushSync(apply);
    showOrb(orbX, orbTop, dark);
  });
  transition.ready.then(() => {
    root.animate({ clipPath: waveFrames(x, y) }, {
      duration: WAVE_MS, easing: 'linear', fill: 'both', pseudoElement: '::view-transition-new(root)',
    });
  }).catch(() => { /* interrupted by another click: the theme is still applied */ });
  transition.finished.catch(() => {}).finally(() => {
    if (id === current) root.classList.remove('theme-waving');
  });
}
