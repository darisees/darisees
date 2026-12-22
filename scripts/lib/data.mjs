// Data sources for the cards. All are free and need no server.

const UA = { 'User-Agent': 'darisees-profile-cards' };

// Retries a failed request twice, a few seconds apart: the music and weather APIs
// sometimes refuse a request from a busy shared runner and accept the next one.
async function getJSON(url, headers = {}, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { ...UA, ...headers } });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url.split('?')[0]}`);
      return await res.json();
    } catch (err) {
      if (i >= tries || /\b(401|403|404)\b/.test(err.message)) throw err;
      await new Promise((r) => setTimeout(r, 3000 * i));
    }
  }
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
    out[name] = { pushedAt: info.pushed_at, languages, info };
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

// BMKG weather codes mapped to the closest WMO code, so the card can draw one icon set.
const BMKG_TO_WMO = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 3, 5: 45, 10: 45, 45: 45, 60: 61, 61: 63, 63: 65, 80: 80, 95: 95, 97: 95 };

// Weather from BMKG, Indonesia's weather agency (public API, no key, attribution required).
// BMKG publishes 3-hourly forecasts per village; take the slot closest to now.
async function getBmkgWeather(adm4) {
  const res = await getJSON(`https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${encodeURIComponent(adm4)}`);
  const slots = (res?.data?.[0]?.cuaca || []).flat();
  if (!slots.length) throw new Error('bmkg: no forecast slots');
  const now = Date.now();
  const dist = (s) => Math.abs(Date.parse(s.datetime) - now);
  const s = slots.reduce((best, x) => (dist(x) < dist(best) ? x : best));
  const hour = Number(s.local_datetime.slice(11, 13));
  return {
    source: 'BMKG',
    label: s.weather_desc_en,
    weather_code: BMKG_TO_WMO[s.weather] ?? 3,
    temperature_2m: s.t,
    apparent_temperature: null, // BMKG does not publish a feels-like temperature
    relative_humidity_2m: s.hu,
    wind_speed_10m: s.ws,
    is_day: hour >= 6 && hour < 18 ? 1 : 0,
  };
}

export async function getWeather(city) {
  if (city.bmkgAdm4) {
    try {
      return await getBmkgWeather(city.bmkgAdm4);
    } catch (e) {
      console.warn(`      weather: BMKG failed (${e.message}), using Open-Meteo`);
    }
  }
  return getOpenMeteoWeather(city);
}

// Current weather from Open-Meteo (no API key).
async function getOpenMeteoWeather({ lat, lon, tz }) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day` +
    `&timezone=${encodeURIComponent(tz)}`;
  return { source: 'Open-Meteo', ...(await getJSON(url)).current };
}

// Most recent track from ListenBrainz (public API, no key needed).
// Checks "playing now" first, then falls back to the latest recorded listen.
export async function getLastTrack(user) {
  const base = `https://api.listenbrainz.org/1/user/${encodeURIComponent(user)}`;
  const toTrack = (m, extra) => ({ name: m.track_name, artist: m.artist_name || '', album: m.release_name || '', ...extra });

  const now = await getJSON(`${base}/playing-now`);
  const playing = now?.payload?.listens?.[0]?.track_metadata;
  if (playing) return toTrack(playing, { nowPlaying: true, playedAt: new Date().toISOString() });

  const recent = await getJSON(`${base}/listens?count=1`);
  const last = recent?.payload?.listens?.[0];
  if (!last) return { empty: true };
  return toTrack(last.track_metadata, { nowPlaying: false, playedAt: new Date(last.listened_at * 1000) });
}
