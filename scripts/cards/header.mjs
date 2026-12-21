import { T, esc, card } from '../lib/svg.mjs';

// Banner: name and bio on the left, a packet flowing lan -> edge router -> cloud on the right.
export function header(p) {
  const W = 1000;
  const H = 280;
  const flow = 'M690,212 L790,212 C850,212 872,176 890,140';
  const packets = [0, 1.1, 2.2]
    .map(
      (b) => `<circle r="4" fill="${T.teal}" opacity="0">
  <animateMotion dur="3.3s" begin="${b}s" repeatCount="indefinite" path="${flow}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/>
  <animate attributeName="opacity" dur="3.3s" begin="${b}s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.1;0.85;1"/>
</circle>`,
    )
    .join('\n');

  const body = `
<defs>
  <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${T.faint}"/></pattern>
  <linearGradient id="fade" x1="0" x2="1">
    <stop offset="0" stop-color="${T.bg}" stop-opacity="1"/>
    <stop offset="0.6" stop-color="${T.bg}" stop-opacity="0.35"/>
    <stop offset="1" stop-color="${T.bg}" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${T.teal}" stop-opacity="0.22"/>
    <stop offset="1" stop-color="${T.teal}" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="url(#grid)"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="url(#fade)"/>

<text x="48" y="76" font-size="14" class="m tl">$ whoami<tspan class="cur">_</tspan></text>
<text x="46" y="140" font-size="58" class="b">${esc(p.name)}</text>
<text x="48" y="180" font-size="20" class="mu" font-style="italic">${esc(p.bio)}</text>
<rect x="48" y="200" width="3" height="20" fill="${T.teal}"/>
<text x="60" y="215" font-size="13.5" class="m tl">${esc(p.role)}</text>
<text x="48" y="252" font-size="11" class="m" style="fill:${T.muted};opacity:.55">network → cloud</text>

<circle cx="895" cy="122" r="80" fill="url(#glow)"/>

<!-- links -->
<path d="M710,212 L765,212" class="link"/>
<path d="M815,212 C850,212 872,176 888,146" class="link"/>
${packets}

<!-- lan host -->
<g transform="translate(670,196)">
  <rect width="40" height="27" rx="4" fill="${T.panel}" stroke="${T.tealDim}" stroke-width="1.5"/>
  <rect x="6" y="6" width="28" height="3" rx="1.5" fill="${T.faint}"/>
  <rect x="6" y="12" width="18" height="3" rx="1.5" fill="${T.faint}"/>
  <path d="M14,32 H26" stroke="${T.tealDim}" stroke-width="2" stroke-linecap="round"/>
</g>
<text x="690" y="252" font-size="11" class="m mu" text-anchor="middle">lan</text>

<!-- edge router -->
<g transform="translate(765,200)">
  <path d="M10,0 V-12 M40,0 V-12" stroke="${T.tealDim}" stroke-width="1.5" stroke-linecap="round"/>
  <rect width="50" height="24" rx="5" fill="${T.panel}" stroke="${T.tealDim}" stroke-width="1.5"/>
  <circle cx="12" cy="12" r="2.4" class="led" fill="${T.teal}"/>
  <circle cx="21" cy="12" r="2.4" class="led l2" fill="${T.teal}"/>
  <circle cx="30" cy="12" r="2.4" class="led l3" fill="${T.teal}"/>
</g>
<text x="790" y="252" font-size="11" class="m mu" text-anchor="middle">edge</text>

<!-- cloud -->
<g transform="translate(895,122)">
  <path d="M-46,22 C-64,22 -66,-2 -48,-6 C-48,-28 -20,-36 -8,-20 C2,-40 36,-36 36,-10 C56,-10 60,22 38,22 Z"
        fill="${T.panel}" stroke="${T.teal}" stroke-width="1.8"/>
  <text x="-6" y="11" font-size="13" class="m tl b" text-anchor="middle">cloud</text>
</g>
`;

  const style = `
.link{fill:none;stroke:${T.faint};stroke-width:2;stroke-dasharray:6 6;animation:dash 1.2s linear infinite}
@keyframes dash{to{stroke-dashoffset:-12}}
.cur{animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.led{animation:led 1.6s ease-in-out infinite}
.l2{animation-delay:.4s}.l3{animation-delay:.8s}
@keyframes led{0%,100%{opacity:.25}50%{opacity:1}}`;

  return card(W, H, `${p.name} · ${p.bio} ${p.role}`, body, style);
}
