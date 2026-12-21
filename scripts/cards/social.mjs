import { T, esc, monoW } from '../lib/svg.mjs';

const ICONS = {
  email: `<rect x="2" y="5" width="20" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/>
<path d="M3,7 L12,13 L21,7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
  linkedin: `<rect x="2" y="2" width="20" height="20" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text x="12" y="16.5" font-size="11" font-weight="700" text-anchor="middle" style="fill:currentColor">in</text>`,
  instagram: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="1.7"/>
<circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" stroke-width="1.7"/>
<circle cx="17.4" cy="6.6" r="1.2" fill="currentColor"/>`,
  portfolio: `<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.7"/>
<ellipse cx="12" cy="12" rx="4" ry="9.5" fill="none" stroke="currentColor" stroke-width="1.5"/>
<path d="M2.5,12 H21.5" stroke="currentColor" stroke-width="1.5"/>`,
};

// One link button: icon + label, plus an optional muted note (e.g. "soon").
export function socialButton({ icon, label, note = '', disabled = false }) {
  const H = 40;
  const labelW = label.length * 14 * 0.56;
  const noteW = note ? monoW(note, 10) + 16 : 0;
  const W = Math.round(16 + 22 + 10 + labelW + (note ? 10 + noteW : 0) + 18);
  const color = disabled ? T.muted : T.teal;
  const dash = disabled ? ` stroke-dasharray="5 4"` : '';
  const noteSvg = note
    ? `<rect x="${W - 18 - noteW}" y="11" width="${noteW}" height="18" rx="9" fill="none" stroke="${T.faint}"/>
<text x="${W - 18 - noteW / 2}" y="23.5" font-size="10" text-anchor="middle" style="fill:${T.muted};font-family:'JetBrains Mono',Consolas,monospace">${esc(note)}</text>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.panel}"/><stop offset="1" stop-color="${T.bg}"/></linearGradient></defs>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="url(#g)" stroke="${color}" stroke-opacity="${disabled ? 0.6 : 0.75}"${dash}/>
<g transform="translate(16,8)" style="color:${color}">${ICONS[icon]}</g>
<text x="48" y="25" font-size="14" style="fill:${disabled ? T.muted : T.text};font-family:'Segoe UI',Ubuntu,'Helvetica Neue',Arial,sans-serif;font-weight:600">${esc(label)}</text>
${noteSvg}
</svg>
`;
}
