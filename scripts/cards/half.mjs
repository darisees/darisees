import { T } from '../lib/svg.mjs';

// Shared size and backdrop for the two half-width cards that sit side by side.
export const HALF_W = 490;
export const HALF_H = 320;

export function softBg(w, h) {
  return `<defs>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${T.panel}"/>
    <stop offset="1" stop-color="${T.bg}"/>
  </linearGradient>
  <radialGradient id="tint" cx="0.85" cy="0" r="0.7">
    <stop offset="0" stop-color="${T.teal}" stop-opacity="0.10"/>
    <stop offset="1" stop-color="${T.teal}" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12" fill="url(#sheen)"/>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12" fill="url(#tint)"/>`;
}
