import { T, esc, card, wrap, enter } from '../lib/svg.mjs';

// Banner: location, greeting, tagline, about and role on the left;
// a packet flowing LAN -> Edge router -> Cloud -> Server on the right.
export function header(p) {
  const W = 1000;
  const H = 310;
  const about = wrap(p.about, 16, 620, 2)
    .map((line, i) => `<text x="48" y="${210 + i * 24}" font-size="16" class="mu">${esc(line)}</text>`)
    .join('\n');
  const flow = 'M660,212 L785,212 C809,212 828,154 828,84 L880,84 C910,84 935,130 935,186';
  const packets = [1.6, 3.0, 4.4]
    .map(
      (b) => `<circle r="4" fill="${T.teal}" opacity="0">
  <animateMotion dur="4.2s" begin="${b}s" repeatCount="indefinite" path="${flow}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/>
  <animate attributeName="opacity" dur="4.2s" begin="${b}s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.1;0.85;1"/>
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

${enter(`<circle cx="54" cy="58" r="4.5" fill="${T.teal}" class="live"/>
<text x="68" y="63" font-size="14" class="m mu">${esc(p.location)}</text>`, 0.1)}
${enter(`<text x="45" y="128" font-size="56" class="b">${esc(p.greeting)}</text>`, 0.25)}
${enter(`<text x="47" y="172" font-size="26" class="b tl">${esc(p.tagline)}</text>`, 0.4)}
${enter(about, 0.55)}
${enter(`<rect x="48" y="264" width="3" height="20" fill="${T.teal}"/>
<text x="60" y="279" font-size="13.5" class="m tl">${esc(p.role)}</text>`, 0.7)}

<g transform="translate(0,24)">
${enter(`<circle cx="850" cy="60" r="80" fill="url(#glow)"/>`, 1.2)}

<!-- links -->
${enter(`<path d="M680,212 L735,212" class="link"/>
<path d="M785,212 C809,212 828,154 828,84" class="link"/>
<path d="M880,84 C910,84 935,130 935,184" class="link"/>`, 1.3)}
${packets}

<!-- lan host -->
${enter(`<g transform="translate(640,196)">
  <rect width="40" height="27" rx="4" fill="${T.panel}" stroke="${T.tealDim}" stroke-width="1.5"/>
  <rect x="6" y="6" width="28" height="3" rx="1.5" fill="${T.faint}"/>
  <rect x="6" y="12" width="18" height="3" rx="1.5" fill="${T.faint}"/>
  <path d="M14,32 H26" stroke="${T.tealDim}" stroke-width="2" stroke-linecap="round"/>
</g>
<text x="660" y="252" font-size="11" class="m mu" text-anchor="middle">LAN</text>`, 0.8)}

<!-- edge router -->
${enter(`<g transform="translate(735,200)">
  <path d="M10,0 V-12 M40,0 V-12" stroke="${T.tealDim}" stroke-width="1.5" stroke-linecap="round"/>
  <rect width="50" height="24" rx="5" fill="${T.panel}" stroke="${T.tealDim}" stroke-width="1.5"/>
  <circle cx="12" cy="12" r="2.4" class="led" fill="${T.teal}"/>
  <circle cx="21" cy="12" r="2.4" class="led l2" fill="${T.teal}"/>
  <circle cx="30" cy="12" r="2.4" class="led l3" fill="${T.teal}"/>
</g>
<text x="760" y="252" font-size="11" class="m mu" text-anchor="middle">Edge</text>`, 0.95)}

<!-- cloud -->
${enter(`<g transform="translate(850,60)">
  <path d="M-46,22 C-64,22 -66,-2 -48,-6 C-48,-28 -20,-36 -8,-20 C2,-40 36,-36 36,-10 C56,-10 60,22 38,22 Z"
        fill="${T.panel}" stroke="${T.teal}" stroke-width="1.8"/>
  <text x="-6" y="11" font-size="13" class="m tl b" text-anchor="middle">Cloud</text>
</g>`, 1.1)}

<!-- server -->
${enter(`<g transform="translate(915,186)">
  <rect width="40" height="44" rx="4" fill="${T.panel}" stroke="${T.tealDim}" stroke-width="1.5"/>
  <path d="M0,15 H40 M0,29 H40" stroke="${T.tealDim}" stroke-width="1"/>
  <rect x="6" y="6" width="16" height="3" rx="1.5" fill="${T.faint}"/>
  <rect x="6" y="20" width="16" height="3" rx="1.5" fill="${T.faint}"/>
  <rect x="6" y="34" width="16" height="3" rx="1.5" fill="${T.faint}"/>
  <circle cx="32" cy="7.5" r="2.2" class="led" fill="${T.teal}"/>
  <circle cx="32" cy="21.5" r="2.2" class="led l2" fill="${T.teal}"/>
  <circle cx="32" cy="35.5" r="2.2" class="led l3" fill="${T.teal}"/>
</g>
<text x="935" y="252" font-size="11" class="m mu" text-anchor="middle">Server</text>`, 1.25)}
</g>
`;

  const style = `
.link{fill:none;stroke:${T.faint};stroke-width:2;stroke-dasharray:6 6;animation:dash 1.2s linear infinite}
@keyframes dash{to{stroke-dashoffset:-12}}
.live{animation:live 2s ease-in-out infinite}
@keyframes live{0%,100%{opacity:1}50%{opacity:.35}}
.led{animation:led 1.6s ease-in-out infinite}
.l2{animation-delay:.4s}.l3{animation-delay:.8s}
@keyframes led{0%,100%{opacity:.25}50%{opacity:1}}`;

  return card(W, H, `${p.greeting} ${p.tagline} ${p.about} ${p.role}`, body, style);
}
