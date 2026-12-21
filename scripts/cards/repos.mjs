import { esc, truncate, monoW, T } from '../lib/svg.mjs';
import { softBg, HALF_W, HALF_H } from './half.mjs';

function badge(xRight, y, label, color) {
  const w = monoW(label, 10) + 18;
  const x = xRight - w;
  return {
    w,
    svg: `<rect x="${x}" y="${y - 15}" width="${w}" height="20" rx="6" fill="${color}" fill-opacity="0.08" stroke="${color}" stroke-opacity="0.6"/>
<text x="${x + w / 2}" y="${y - 1}" font-size="10" class="m" text-anchor="middle" style="fill:${color}">${label}</text>`,
  };
}

// Curated repo list, most recently pushed first: name, then the top languages
// GitHub reports (or the configured stack). The newest one gets a "latest" badge.
export function reposPanel(featured, details) {
  const W = HALF_W;
  const H = HALF_H;
  const list = featured
    .map((f) => ({ ...f, ...(details[f.repo] || {}) }))
    .sort((a, b) => String(b.pushedAt || '').localeCompare(String(a.pushedAt || '')))
    .slice(0, 4); // the four most recently pushed
  const step = 66;
  const top = (H - ((list.length - 1) * step + 34)) / 2 + 15; // centre the list vertically

  let body = softBg(W, H, 'repos');
  list.forEach((f, i) => {
    const y = top + i * step;
    const langs = Object.entries(f.languages || {})
      .sort((a, b) => b[1] - a[1])
      .map(([l]) => l);
    const stack = (langs.length ? langs : f.stack || []).slice(0, 3);
    const name = f.repo.split('/')[1];

    let xRight = W - 32;
    let badges = '';
    if (i === 0 && f.pushedAt) {
      const b = badge(xRight, y, 'latest', T.teal);
      badges += b.svg;
      xRight -= b.w + 8;
    }
    if (f.role === 'contributor') {
      const b = badge(xRight, y, 'contributor', T.amber);
      badges += b.svg;
      xRight -= b.w + 8;
    }
    const maxChars = Math.floor((xRight - 32 - 8) / (15 * 0.53));

    body += `<text x="32" y="${y}" font-size="15">${esc(truncate(name, maxChars))}</text>
<text x="32" y="${y + 19}" font-size="11.5" class="m mu">${esc(stack.join(', '))}</text>${badges}`;
    if (i < list.length - 1) body += `<path d="M32,${y + (step + 8) / 2} H${W - 32}" stroke="${T.border}"/>`;
  });

  return { body, alt: `Featured repositories: ${list.map((f) => f.repo.split('/')[1]).join(', ')}` };
}
