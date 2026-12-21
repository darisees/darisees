import { T, esc, card, heading, wrap, truncate, relTime, monoW, langColor } from '../lib/svg.mjs';

export function projectsCard(projects, reposByName, now = new Date()) {
  const W = 1000;
  const CW = 468;
  const CH = 142;
  const top = 52;
  const H = top + CH * 2 + 16 + 24;
  let body = heading(24, 34, 'Selected systems', 'what I have built so far');

  projects.forEach((p, i) => {
    const x = 24 + (i % 2) * (CW + 16);
    const y = top + Math.floor(i / 2) * (CH + 16);
    const r = reposByName[p.repo];
    body += `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="10" fill="${T.bg}" stroke="${T.border}"/>
<rect x="${x}" y="${y + 16}" width="3" height="22" rx="1.5" fill="${T.teal}"/>
<text x="${x + 18}" y="${y + 32}" font-size="15.5" class="b">${esc(truncate(p.title, 40))}</text>
<text x="${x + 18}" y="${y + 50}" font-size="10.5" class="m tl">${esc(p.kind)}</text>`;

    if (r) {
      const meta = `★ ${r.stargazers_count} · ${relTime(r.pushed_at, now)}`;
      body += `<text x="${x + CW - 16}" y="${y + 30}" font-size="10.5" class="m mu" text-anchor="end">${esc(meta)}</text>`;
      if (r.language) {
        body += `<circle cx="${x + CW - 16 - monoW(r.language, 10.5) - 10}" cy="${y + 46}" r="4" fill="${langColor(r.language)}"/>
<text x="${x + CW - 16}" y="${y + 50}" font-size="10.5" class="m mu" text-anchor="end">${esc(r.language)}</text>`;
      }
    }

    wrap(p.desc, 12.5, CW - 36, 2).forEach((line, li) => {
      body += `<text x="${x + 18}" y="${y + 76 + li * 18}" font-size="12.5" class="mu">${esc(line)}</text>`;
    });

    let tx = x + 18;
    for (const tag of p.tags) {
      const tw = monoW(tag, 10) + 18;
      body += `<rect x="${tx}" y="${y + CH - 32}" width="${tw}" height="20" rx="10" fill="${T.panel}" stroke="${T.border}"/>
<text x="${tx + 9}" y="${y + CH - 18}" font-size="10" class="m">${esc(tag)}</text>`;
      tx += tw + 6;
    }
  });

  return card(W, H, `Selected systems: ${projects.map((p) => p.title).join(', ')}`, body);
}
