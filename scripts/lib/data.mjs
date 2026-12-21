// Data sources for the cards. All are free and need no server.

const UA = { 'User-Agent': 'darisees-profile-cards' };

async function getJSON(url, headers = {}) {
  const res = await fetch(url, { headers: { ...UA, ...headers } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url.split('?')[0]}`);
  return res.json();
}

function ghHeaders(token) {
  const h = { Accept: 'application/vnd.github+json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

// Public, non-fork repositories, most recently pushed first.
export async function getRepos(user, token) {
  const repos = await getJSON(
    `https://api.github.com/users/${user}/repos?per_page=100&type=owner&sort=pushed`,
    ghHeaders(token),
  );
  return repos.filter((r) => !r.fork && !r.private);
}

// Bytes per language, per repository.
export async function getLanguages(repos, token) {
  const out = {};
  for (const r of repos) out[r.name] = await getJSON(r.languages_url, ghHeaders(token));
  return out;
}

// Info and languages of any public repo by full name (owner/name), including ones owned by others.
export async function getRepoDetails(fullNames, token) {
  const out = {};
  for (const name of fullNames) {
    const [info, languages] = await Promise.all([
      getJSON(`https://api.github.com/repos/${name}`, ghHeaders(token)),
      getJSON(`https://api.github.com/repos/${name}/languages`, ghHeaders(token)),
    ]);
    out[name] = { pushedAt: info.pushed_at, languages };
  }
  return out;
}

// Contribution calendar for the last year: [{ date, count, level }].
// Uses GraphQL when a token is available, otherwise the public calendar page.
export async function getContributions(user, token) {
  if (token) {
    try {
      return await contributionsGraphQL(user, token);
    } catch (err) {
      console.warn(`      graphql failed, using the public calendar: ${err.message}`);
    }
  }
  return contributionsPage(user);
}

async function contributionsGraphQL(user, token) {
  {
    const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
      weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { ...UA, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { login: user } }),
    });
    const json = await res.json();
    if (!res.ok || json.errors) throw new Error(`GraphQL: ${JSON.stringify(json.errors || res.status)}`);
    const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
    return json.data.user.contributionsCollection.contributionCalendar.weeks
      .flatMap((w) => w.contributionDays)
      .map((d) => ({ date: d.date, count: d.contributionCount, level: levels[d.contributionLevel] ?? 0 }));
  }
}

async function contributionsPage(user) {
  const res = await fetch(`https://github.com/users/${user}/contributions`, { headers: UA });
  if (!res.ok) throw new Error(`contributions page: ${res.status}`);
  const html = await res.text();
  const counts = {};
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = m[2].match(/^([\d,]+) contribution/);
    counts[m[1]] = n ? Number(n[1].replace(/,/g, '')) : 0;
  }
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const tag = m[0];
    const attr = (name) => (tag.match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1];
    const date = attr('data-date');
    if (!date) continue;
    days.push({ date, count: counts[attr('id')] ?? 0, level: Number(attr('data-level') || 0) });
  }
  if (!days.length) throw new Error('contributions page: no days parsed');
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

// Current weather from Open-Meteo (no API key).
export async function getWeather({ lat, lon, tz }) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day` +
    `&timezone=${encodeURIComponent(tz)}`;
  return (await getJSON(url)).current;
}

// Most recent track from ListenBrainz (public API, no key needed).
// Checks "playing now" first, then falls back to the latest recorded listen.
export async function getLastTrack(user) {
  const base = `https://api.listenbrainz.org/1/user/${encodeURIComponent(user)}`;
  const toTrack = (m, extra) => ({ name: m.track_name, artist: m.artist_name || '', album: m.release_name || '', ...extra });

  const now = await getJSON(`${base}/playing-now`);
  const playing = now?.payload?.listens?.[0]?.track_metadata;
  if (playing) return toTrack(playing, { nowPlaying: true, playedAt: null });

  const recent = await getJSON(`${base}/listens?count=1`);
  const last = recent?.payload?.listens?.[0];
  if (!last) return { empty: true };
  return toTrack(last.track_metadata, { nowPlaying: false, playedAt: new Date(last.listened_at * 1000) });
}
