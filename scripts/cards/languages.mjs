import { T, esc, langColor } from '../lib/svg.mjs';
import { softBg, HALF_W, HALF_H } from './half.mjs';

// Each repository counts equally: its bytes are split into language shares first,
// so one repo with a large vendored file cannot take over the whole card.
export function languagesPanel(langsByRepo) {
  const W = HALF_W;
  const H = HALF_H;
  const score = {};
  let repos = 0;
  for (const langs of Object.values(langsByRepo)) {
    const total = Object.values(langs).reduce((a, b) => a + b, 0);
    if (!total) continue;
    repos++;
    for (const [l, b] of Object.entries(langs)) score[l] = (score[l] || 0) + b / total;
  }
  const sorted = Object.entries(score)
    .map(([l, s]) => [l, (s / repos) * 100])
    .sort((a, b) => b[1] - a[1]);
  // Up to six languages above 0.5%; everything else is folded into Other.
  const top = sorted.filter(([, p]) => p >= 0.5).slice(0, 6);
  const rest = 100 - top.reduce((a, [, p]) => a + p, 0);
  if (rest >= 0.05) top.push(['Other', rest]);
  const color = (l) => (l === 'Other' ? T.faint : langColor(l));

  let body = softBg(W, H, 'lang');
  const bx = 32;
  const bw = W - 64;
  // Centre the bar and list vertically: bar, 44px gap, rows 50px apart, last percent line.
  const rows = Math.ceil(top.length / 2);
  const by = Math.round((H - (10 + 44 + (rows - 1) * 50 + 23)) / 2);
  // Segmented bar with a small gap between languages.
  let x = bx;
  body += `<clipPath id="lang-bar"><rect x="${bx}" y="${by}" width="${bw}" height="10" rx="5"/></clipPath><g clip-path="url(#lang-bar)">`;
  top.forEach(([l, p], i) => {
    const w = (bw * p) / 100;
    body += `<rect x="${x}" y="${by}" width="${Math.max(0, w - (i < top.length - 1 ? 2 : 0))}" height="10" fill="${color(l)}"/>`;
    x += w;
  });
  body += '</g>';

  top.forEach(([l, p], i) => {
    const cx = bx + (i % 2) * 220;
    const cy = by + 54 + Math.floor(i / 2) * 50;
    const marker =
      l === 'Other'
        ? `<rect x="${cx}" y="${cy - 11}" width="12" height="12" rx="3" fill="none" stroke="${T.muted}"/>`
        : `<rect x="${cx}" y="${cy - 11}" width="12" height="12" rx="3" fill="${color(l)}"/>`;
    body += `${marker}
<text x="${cx + 22}" y="${cy}" font-size="15">${esc(l)}</text>
<text x="${cx + 22}" y="${cy + 19}" font-size="11.5" class="m mu">${p.toFixed(1)}%</text>`;
  });

  return { body, alt: `Languages across ${repos} public repos: ${top.map(([l, p]) => `${l} ${p.toFixed(1)}%`).join(', ')}` };
}
