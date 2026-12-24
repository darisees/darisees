// Builds every profile card as an SVG file.
// Usage: node scripts/generate.mjs [outDir]
// Env: GITHUB_TOKEN (optional locally, set in Actions).
// A card whose data source fails is skipped, so the previous file in outDir stays in place.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { profile, socials, stack, stackRows, projects, showcaseTopic, featuredRepos, featuredExclude } from './config.mjs';
import { getRepos, getLanguages, getContributions, getWeather, getLastTrack, getRepoDetails } from './lib/data.mjs';
import { header } from './cards/header.mjs';
import { stackCard } from './cards/stack.mjs';
import { liveCard } from './cards/live.mjs';
import { projectsCard } from './cards/projects.mjs';
import { activityCard } from './cards/activity.mjs';
import { languagesPanel } from './cards/languages.mjs';
import { reposPanel } from './cards/repos.mjs';
import { pairCard } from './cards/half.mjs';
import { socialButton } from './cards/social.mjs';

const out = process.argv[2] || 'dist';
const token = process.env.GITHUB_TOKEN || '';
const now = new Date();
await mkdir(out, { recursive: true });

let failed = 0;
async function build(file, make) {
  try {
    await writeFile(join(out, file), await make());
    console.log(`ok    ${file}`);
  } catch (err) {
    failed++;
    console.warn(`skip  ${file}: ${err.message}`);
  }
}

// Shared GitHub data, fetched once.
const reposP = getRepos(profile.user, token);
reposP.catch(() => {}); // the cards that need it report the error themselves

await build('header.svg', () => header(profile));
for (const s of socials) await build(`btn-${s.icon}.svg`, () => socialButton({ ...s, disabled: !s.href }));
await build('stack.svg', () => stackCard(stack, stackRows));

await build('live.svg', async () => {
  const [weather, track] = await Promise.all([
    getWeather(profile.city).catch((e) => (console.warn(`      weather: ${e.message}`), null)),
    getLastTrack(profile.listenbrainzUser).catch((e) => (console.warn(`      listenbrainz: ${e.message}`), null)),
  ]);
  // The last good values are kept next to the cards, so a source that is down
  // for one run shows its previous data instead of an "unavailable" message.
  const cacheFile = join(out, 'live-data.json');
  const prev = JSON.parse(await readFile(cacheFile, 'utf8').catch(() => '{}'));
  const data = { weather: weather || prev.weather || null, track: track && !track.empty ? track : prev.track || track };
  if (!data.weather && !data.track) throw new Error('no live data');
  await writeFile(cacheFile, JSON.stringify(data, null, 2));
  return liveCard(profile, data.weather, data.track, now);
});

await build('projects.svg', async () => {
  const extra = new Map(projects.map((p) => [p.repo, p]));
  // Own repos with the showcase topic, plus pinned team repos owned by others.
  const names = (await reposP).filter((r) => !r.archived && (r.topics || []).includes(showcaseTopic)).map((r) => r.full_name);
  for (const p of projects) if (p.pin && !names.includes(p.repo)) names.push(p.repo);
  if (!names.length) throw new Error('no showcase repos');
  const details = await getRepoDetails(names, token);
  const list = names
    .map((name) => {
      const info = details[name].info;
      const e = extra.get(name) || {};
      const topics = (info.topics || []).filter((t) => t !== showcaseTopic);
      return {
        repo: name,
        pushedAt: info.pushed_at,
        title: e.title || info.name,
        kind: e.kind || topics.slice(0, 2).join(' · '),
        desc: e.desc || info.description || '',
        tags: e.tags || topics.slice(0, 4),
      };
    })
    .sort((x, y) => String(y.pushedAt).localeCompare(String(x.pushedAt)))
    .slice(0, 4);
  return projectsCard(list, Object.fromEntries(Object.entries(details).map(([k, d]) => [k, d.info])), now);
});

await build('activity.svg', async () => activityCard(await getContributions(profile.user, token)));

// Languages and featured repos share one full-width image so the edges line up.
await build('overview.svg', async () => {
  const repos = await reposP;
  // Own repos are picked up automatically; config entries add contributor repos and overrides.
  const byRepo = new Map(
    repos
      .filter((r) => !r.archived && r.full_name !== `${profile.user}/${profile.user}` && !featuredExclude.includes(r.full_name))
      .map((r) => [r.full_name, { repo: r.full_name }]),
  );
  for (const f of featuredRepos) byRepo.set(f.repo, { ...byRepo.get(f.repo), ...f });
  const featured = [...byRepo.values()];
  const [langs, details] = await Promise.all([
    getLanguages(repos, token),
    getRepoDetails(featured.map((f) => f.repo), token),
  ]);
  return pairCard(languagesPanel(langs), reposPanel(featured, details));
});

console.log(failed ? `${failed} card(s) kept their previous version.` : 'All cards built.');
