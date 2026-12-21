// Shared theme and helpers for the SVG cards.

export const T = {
  bg: '#0d1117',
  panel: '#111922',
  border: '#1d2a33',
  teal: '#2dd4bf',
  tealDim: '#14b8a6',
  tealDeep: '#0f766e',
  text: '#e6edf3',
  muted: '#8b98a5',
  faint: '#2b3a45',
  amber: '#f5b84b',
};

export const SANS = "'Segoe UI', Ubuntu, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'JetBrains Mono', 'Fira Code', Consolas, 'DejaVu Sans Mono', monospace";

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Rough text widths, good enough for layout without a font engine.
export const monoW = (s, size) => [...String(s)].length * size * 0.62;
export const sansW = (s, size) => [...String(s)].length * size * 0.53;

export const truncate = (s, n) => {
  const chars = [...String(s)];
  return chars.length > n ? chars.slice(0, n - 1).join('') + '…' : chars.join('');
};

// Greedy word wrap by approximate sans width.
export function wrap(text, size, maxW, maxLines) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (sansW(next, size) > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = truncate(kept[maxLines - 1] + ' ' + lines[maxLines], Math.floor(maxW / (size * 0.53)));
    return kept;
  }
  return lines;
}

export function relTime(date, now = new Date()) {
  const s = Math.max(0, (now - new Date(date)) / 1000);
  const units = [
    ['y', 31536000],
    ['mo', 2592000],
    ['w', 604800],
    ['d', 86400],
    ['h', 3600],
    ['m', 60],
  ];
  for (const [u, sec] of units) if (s >= sec) return `${Math.floor(s / sec)}${u} ago`;
  return 'just now';
}

export function clock(date, tz) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
}

export function card(w, h, title, body, extraStyle = '', { frame = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
<title id="title">${esc(title)}</title>
<style>
text{font-family:${SANS};fill:${T.text}}
.m{font-family:${MONO}}
.mu{fill:${T.muted}}
.tl{fill:${T.teal}}
.b{font-weight:700}
${extraStyle}
.in{animation:in .8s cubic-bezier(.2,.7,.2,1) both}
@keyframes in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.grow{transform-box:fill-box;transform-origin:left center;animation:grow 1s cubic-bezier(.2,.7,.2,1) .2s both}
@keyframes grow{from{transform:scaleX(0)}to{transform:none}}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
${frame ? `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="12" fill="${T.bg}" stroke="${T.border}"/>` : ''}
${body}
</svg>
`;
}

// Entry animation: wrap content so it fades up once when the image loads.
// The extra <g> keeps the CSS transform off elements that carry their own transform attribute.
export function enter(content, delay) {
  return `<g class="in" style="animation-delay:${delay.toFixed(2)}s">${content}</g>`;
}

// Small card heading: bold title plus a muted mono note.
export function heading(x, y, title, note = '') {
  const tw = sansW(title, 16) + 10;
  return `<text x="${x}" y="${y}" font-size="16" class="b">${esc(title)}</text>${
    note ? `<text x="${x + tw}" y="${y}" font-size="11" class="m mu">${esc(note)}</text>` : ''
  }`;
}

// Vivid language palette, tuned for the dark background (not GitHub's linguist colors).
export const LANG_COLORS = {
  'C++': '#ff5c93',
  Python: '#4f8cff',
  CSS: '#a78bfa',
  TypeScript: '#22d3ee',
  C: '#fb923c',
  JavaScript: '#facc15',
  HTML: '#f97316',
  Shell: '#4ade80',
  PowerShell: '#60a5fa',
  PHP: '#818cf8',
  Jinja: '#f87171',
  SCSS: '#f472b6',
  Dockerfile: '#38bdf8',
  HCL: '#c084fc',
  Go: '#2dd4bf',
  Java: '#f59e0b',
  Kotlin: '#e879f9',
};
export const langColor = (l) => LANG_COLORS[l] || T.muted;
