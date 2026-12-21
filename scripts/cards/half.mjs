import { T, card } from '../lib/svg.mjs';

// The languages and featured-repos panels share one full-width image,
// so their outer edges line up with the full-width cards above.
export const PAIR_W = 1000;
export const PAIR_GAP = 28; // space between the two panels
export const PAIR_TOP = 10; // extra space above, away from the card before
export const HALF_W = (PAIR_W - PAIR_GAP) / 2;
export const HALF_H = 270;
export const PAD_Y = 34; // top padding inside each panel

// Panel backdrop and border. `id` keeps gradient ids unique inside the shared image.
export function softBg(w, h, id) {
  return `<defs>
  <linearGradient id="sheen-${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${T.panel}"/>
    <stop offset="1" stop-color="${T.bg}"/>
  </linearGradient>
  <radialGradient id="tint-${id}" cx="0.85" cy="0" r="0.7">
    <stop offset="0" stop-color="${T.teal}" stop-opacity="0.10"/>
    <stop offset="1" stop-color="${T.teal}" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="12" fill="url(#sheen-${id})" stroke="${T.border}"/>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12" fill="url(#tint-${id})"/>`;
}

// Two panels side by side in one image: each is { body, alt }.
export function pairCard(left, right) {
  const body = `<g transform="translate(0,${PAIR_TOP})">${left.body}</g>
<g transform="translate(${HALF_W + PAIR_GAP},${PAIR_TOP})">${right.body}</g>`;
  return card(PAIR_W, HALF_H + PAIR_TOP, `${left.alt}. ${right.alt}.`, body, '', { frame: false });
}
