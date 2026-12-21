import { T, card, heading } from '../lib/svg.mjs';

const LEVEL = ['#161d24', '#0f3d38', '#115e55', '#14937f', '#2dd4bf'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function streaks(days) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Current streak: count back from today; a quiet today does not break it yet.
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--;
  let current = 0;
  for (; i >= 0 && days[i].count > 0; i--) current++;
  return { current, longest };
}

export function activityCard(days) {
  const W = 1000;
  const H = 206;
  const CELL = 11;
  const STEP = 14;
  const gx = 24;
  const gy = 74;

  // Columns are weeks starting on Sunday, like GitHub's own graph.
  const first = new Date(days[0].date + 'T00:00:00Z');
  const offset = first.getUTCDay();
  let body = '';
  let lastMonth = -1;
  days.forEach((d, i) => {
    const idx = i + offset;
    const col = Math.floor(idx / 7);
    const row = idx % 7;
    const date = new Date(d.date + 'T00:00:00Z');
    if (row === 0 || i === 0) {
      const m = date.getUTCMonth();
      if (m !== lastMonth && date.getUTCDate() <= 7) {
        body += `<text x="${gx + col * STEP}" y="${gy - 10}" font-size="10" class="m mu">${MONTHS[m]}</text>`;
        lastMonth = m;
      }
    }
    body += `<rect x="${gx + col * STEP}" y="${gy + row * STEP}" width="${CELL}" height="${CELL}" rx="2.5" fill="${LEVEL[d.level] || LEVEL[0]}" class="cell" style="animation-delay:${(col * 0.025).toFixed(3)}s"><title>${d.count} on ${d.date}</title></rect>`;
  });

  const total = days.reduce((a, d) => a + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;
  const { current, longest } = streaks(days);
  const stats = [
    [total, 'contributions'],
    [active, 'active days'],
    [current, 'current streak'],
    [longest, 'longest streak'],
  ];
  const sx = 800;
  stats.forEach(([v, label], i) => {
    const x = sx + (i % 2) * 96;
    const y = 92 + Math.floor(i / 2) * 58;
    body += `<text x="${x}" y="${y}" font-size="24" class="b tl">${v}</text>
<text x="${x}" y="${y + 18}" font-size="10.5" class="m mu">${label}</text>`;
  });

  // Legend
  const ly = gy + 7 * STEP + 18;
  body += `<text x="${gx}" y="${ly}" font-size="10" class="m mu">less</text>`;
  LEVEL.forEach((c, i) => {
    body += `<rect x="${gx + 34 + i * 14}" y="${ly - 9}" width="${CELL}" height="${CELL}" rx="2.5" fill="${c}"/>`;
  });
  body += `<text x="${gx + 34 + 5 * 14 + 4}" y="${ly}" font-size="10" class="m mu">more</text>`;

  const head = heading(24, 34, 'Activity', 'last 12 months');
  return card(
    W,
    H,
    `Contribution heatmap, last 12 months: ${total} contributions, ${active} active days, current streak ${current}, longest streak ${longest}`,
    head + body,
    // Cells fill in week by week, left to right, when the image loads.
    `.cell{transform-box:fill-box;transform-origin:center;animation:cell .45s cubic-bezier(.2,.7,.2,1) both}
@keyframes cell{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}`,
  );
}
