import { T, esc, card, heading, monoW, enter } from '../lib/svg.mjs';

const PAD = 24;
const GAP = 16;
const PILL_H = 26;
const PILL_GAP = 8;
const FONT = 12;

function pillWidth(item) {
  const w = 12 + 6 + 7 + monoW(item.name, FONT) + 12;
  return item.learning ? w + monoW('learning', 9.5) + 14 : w;
}

// Lays pills out left to right, wrapping inside the box.
function layoutPills(items, innerW) {
  const rows = [[]];
  let x = 0;
  for (const it of items) {
    const w = pillWidth(it);
    if (x > 0 && x + w > innerW) {
      rows.push([]);
      x = 0;
    }
    rows[rows.length - 1].push({ ...it, x, w });
    x += w + PILL_GAP;
  }
  return rows;
}

function pill(it, x, y, i) {
  const dash = it.learning ? ` stroke-dasharray="4 3"` : '';
  const stroke = it.learning ? T.amber : T.border;
  const dot = it.learning ? T.amber : T.teal;
  let s = `<g transform="translate(${x},${y})">
  <rect width="${it.w}" height="${PILL_H}" rx="13" fill="${T.panel}" stroke="${stroke}"${dash}/>
  <circle cx="15" cy="13" r="3" fill="${dot}" class="up" style="animation-delay:${(i % 7) * 0.35}s"/>
  <text x="25" y="17.5" font-size="${FONT}" class="m">${esc(it.name)}</text>`;
  if (it.learning) {
    const lx = 25 + monoW(it.name, FONT) + 8;
    s += `<text x="${lx}" y="17" font-size="9.5" class="m" style="fill:${T.amber}">learning</text>`;
  }
  return s + '</g>';
}

export function stackCard(stack, stackRows) {
  const W = 1000;
  const inner = W - PAD * 2;

  // Size every box first so each row shares one height.
  const rows = stackRows.map((row) => {
    const avail = inner - GAP * (row.groups.length - 1);
    const total = row.weights.reduce((a, b) => a + b, 0);
    let x = PAD;
    const boxes = row.groups.map((gi, k) => {
      const g = stack[gi];
      const w = (avail * row.weights[k]) / total;
      const items = g.items.map((it) => (typeof it === 'string' ? { name: it } : it));
      const lines = layoutPills(items, w - 32);
      const box = { g, x, w, lines };
      x += w + GAP;
      return box;
    });
    const h = 56 + Math.max(...boxes.map((b) => b.lines.length)) * (PILL_H + PILL_GAP) + 8;
    return { boxes, h };
  });

  const top1 = 56;
  const busY = top1 + rows[0].h + 30;
  const top2 = busY + 30;
  const H = top2 + rows[1].h + 44;

  let body = enter(heading(PAD, 34, 'Tech stack', 'one network, seven subnets'), 0.05);
  let bi = 0;
  let pi = 0;
  const links = [];

  rows.forEach((row, ri) => {
    const y = ri === 0 ? top1 : top2;
    for (const b of row.boxes) {
      const cx = b.x + b.w / 2;
      let box = `<rect x="${b.x}" y="${y}" width="${b.w}" height="${row.h}" rx="10" fill="${T.bg}" stroke="${T.border}"/>
<text x="${b.x + 16}" y="${y + 24}" font-size="14" class="b">${esc(b.g.name)}</text>
<text x="${b.x + 16}" y="${y + 40}" font-size="10.5" class="m mu">${esc(b.g.cidr)}</text>`;
      b.lines.forEach((line, li) => {
        for (const it of line) box += pill(it, b.x + 16 + it.x, y + 52 + li * (PILL_H + PILL_GAP), pi++);
      });
      // Subnets appear one after another.
      body += enter(box, 0.15 + bi++ * 0.12);
      links.push(ri === 0 ? { x: cx, y1: y + row.h, y2: busY } : { x: cx, y1: busY, y2: y });
    }
  });

  // Backbone bus between the rows, with uplinks to each subnet.
  const xs = links.map((l) => l.x);
  const busX1 = Math.min(...xs);
  const busX2 = Math.max(...xs);
  // The backbone, uplinks and core switch appear after the subnets.
  let net = `<path d="M${busX1},${busY} H${busX2}" class="bus"/>`;
  links.forEach((l, i) => {
    net += `<path d="M${l.x},${l.y1} V${l.y2}" class="up-link"/>`;
    // Packets go from the subnet to the bus on the top row, and from the bus down on the bottom row.
    net += `<circle r="3" fill="${T.teal}"><animateMotion dur="2.4s" begin="${(i * 0.37).toFixed(2)}s" repeatCount="indefinite" path="M${l.x},${l.y1} V${l.y2}"/></circle>`;
  });
  net += `<circle r="3.5" fill="${T.teal}"><animateMotion dur="5s" repeatCount="indefinite" path="M${busX1},${busY} H${busX2}"/></circle>
<circle r="3.5" fill="${T.tealDim}"><animateMotion dur="5s" begin="2.5s" repeatCount="indefinite" path="M${busX2},${busY} H${busX1}"/></circle>`;

  const coreX = W / 2;
  net += `<g transform="translate(${coreX},${busY})">
  <rect x="-44" y="-12" width="88" height="24" rx="12" fill="${T.panel}" stroke="${T.teal}"/>
  <text y="4" font-size="10.5" class="m tl" text-anchor="middle">core-sw</text>
</g>`;

  body += enter(net, 0.15 + bi * 0.12);

  // Legend
  const ly = H - 18;
  body += enter(`<circle cx="${W - 230}" cy="${ly - 4}" r="3" fill="${T.teal}"/>
<text x="${W - 220}" y="${ly}" font-size="10.5" class="m mu">in use</text>
<rect x="${W - 160}" y="${ly - 11}" width="22" height="13" rx="6.5" fill="none" stroke="${T.amber}" stroke-dasharray="4 3"/>
<text x="${W - 130}" y="${ly}" font-size="10.5" class="m mu">still learning</text>`, 0.3 + bi * 0.12);

  const style = `
.bus{fill:none;stroke:${T.tealDeep};stroke-width:2.5}
.up-link{fill:none;stroke:${T.faint};stroke-width:2;stroke-dasharray:5 5;animation:dash 1s linear infinite}
@keyframes dash{to{stroke-dashoffset:-10}}
.up{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}`;

  const names = stack.map((g) => `${g.name}: ${g.items.map((i) => (typeof i === 'string' ? i : `${i.name} (learning)`)).join(', ')}`);
  return card(W, H, `Tech stack. ${names.join('. ')}.`, body, style);
}
