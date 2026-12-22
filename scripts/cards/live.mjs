import { T, esc, card, heading, truncate, clock } from '../lib/svg.mjs';

// WMO weather codes used by Open-Meteo.
function describe(code) {
  if (code === 0) return ['Clear sky', 'sun'];
  if (code <= 2) return ['Partly cloudy', 'partly'];
  if (code === 3) return ['Overcast', 'cloud'];
  if (code === 45 || code === 48) return ['Fog', 'fog'];
  if (code >= 51 && code <= 57) return ['Drizzle', 'rain'];
  if (code >= 61 && code <= 67) return ['Rain', 'rain'];
  if (code >= 71 && code <= 77) return ['Snow', 'cloud'];
  if (code >= 80 && code <= 82) return ['Rain showers', 'rain'];
  if (code >= 95) return ['Thunderstorm', 'storm'];
  return ['Unknown', 'cloud'];
}

function icon(kind, isDay) {
  const cloud = `<path d="M-22,12 C-34,12 -34,-4 -22,-5 C-21,-18 -2,-22 4,-11 C12,-19 26,-12 24,-2 C35,-1 35,12 24,12 Z" fill="${T.panel}" stroke="${T.text}" stroke-width="1.6"/>`;
  const sun = isDay
    ? `<g class="spin"><circle r="10" fill="none" stroke="${T.amber}" stroke-width="2"/>${[0, 45, 90, 135, 180, 225, 270, 315]
        .map((a) => `<path d="M0,-15 V-19" stroke="${T.amber}" stroke-width="2" stroke-linecap="round" transform="rotate(${a})"/>`)
        .join('')}</g>`
    : `<path d="M4,-12 A12,12 0 1,0 12,6 A9,9 0 1,1 4,-12 Z" fill="none" stroke="${T.text}" stroke-width="1.8"/>`;
  const drops = [-12, 0, 12]
    .map((x, i) => `<path d="M${x},18 l-3,8" stroke="${T.teal}" stroke-width="2" stroke-linecap="round" class="drop" style="animation-delay:${i * 0.3}s"/>`)
    .join('');
  switch (kind) {
    case 'sun':
      return sun;
    case 'partly':
      return `<g transform="translate(-10,-8)">${sun}</g><g transform="translate(6,6) scale(.85)">${cloud}</g>`;
    case 'rain':
      return `<g transform="translate(0,-6)">${cloud}${drops}</g>`;
    case 'storm':
      return `<g transform="translate(0,-6)">${cloud}<path d="M2,14 l-6,10 h6 l-4,9" fill="none" stroke="${T.amber}" stroke-width="2" stroke-linejoin="round"/></g>`;
    case 'fog':
      return `${cloud}${[18, 24].map((y) => `<path d="M-22,${y} H22" stroke="${T.muted}" stroke-width="2" stroke-linecap="round"/>`).join('')}`;
    default:
      return cloud;
  }
}

function playedAt(iso, tz) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(iso));
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return `${get('day')} ${get('month')}, ${get('hour')}:${get('minute')}`;
}

export function liveCard({ city, listenbrainzUser }, weather, track, now = new Date()) {
  const W = 1000;
  const H = 216;
  const py = 52;
  const ph = 140;
  let body = heading(24, 34, 'Live', `${city.name}, ${city.country} · synced ${clock(now, city.tz)} ${city.tzLabel}`);

  // Weather panel
  body += `<rect x="24" y="${py}" width="468" height="${ph}" rx="10" fill="${T.bg}" stroke="${T.border}"/>
<text x="44" y="${py + 26}" font-size="11" class="m tl">weather · ${esc(city.name.toLowerCase())}</text>`;
  if (weather) {
    const [wmoLabel, kind] = describe(weather.weather_code);
    const label = weather.label || wmoLabel;
    const feels = weather.apparent_temperature == null ? '' : ` · feels ${Math.round(weather.apparent_temperature)}°C`;
    body += `<g transform="translate(84,${py + 72})">${icon(kind, weather.is_day === 1)}</g>
<text x="140" y="${py + 72}" font-size="36" class="b">${Math.round(weather.temperature_2m)}°C</text>
<text x="140" y="${py + 96}" font-size="14" class="mu">${esc(label + feels)}</text>
<text x="300" y="${py + 58}" font-size="11" class="m mu">humidity</text>
<text x="300" y="${py + 76}" font-size="15" class="m">${Math.round(weather.relative_humidity_2m)}%</text>
<text x="390" y="${py + 58}" font-size="11" class="m mu">wind</text>
<text x="390" y="${py + 76}" font-size="15" class="m">${weather.wind_speed_10m} km/h</text>`;
  } else {
    body += `<text x="44" y="${py + 70}" font-size="14" class="mu">Weather is unavailable right now.</text>`;
  }

  // Music panel
  const mx = 508;
  body += `<rect x="${mx}" y="${py}" width="468" height="${ph}" rx="10" fill="${T.bg}" stroke="${T.border}"/>
<text x="${mx + 20}" y="${py + 26}" font-size="11" class="m tl">last played · listenbrainz/${esc(listenbrainzUser)}</text>`;
  if (track && !track.empty) {
    // The image is only rebuilt every so often, so show when the track was played
    // as a fixed date and time: "5m ago" or "now playing" would go stale in between.
    const playing = false;
    const bars = [0, 1, 2, 3]
      .map((i) => {
        const x = mx + 28 + i * 8;
        return `<rect x="${x}" y="${py + 52}" width="5" height="30" rx="2" fill="${T.teal}" class="${playing ? 'eq' : 'eq-off'}" style="animation-delay:${i * 0.18}s"/>`;
      })
      .join('');
    const when = track.playedAt ? `played ${playedAt(track.playedAt, city.tz)} ${city.tzLabel}` : '';
    body += `<g>${bars}</g>
<text x="${mx + 76}" y="${py + 64}" font-size="18" class="b">${esc(truncate(track.name, 34))}</text>
<text x="${mx + 76}" y="${py + 86}" font-size="14" class="mu">${esc(truncate(track.artist, 44))}</text>
<text x="${mx + 76}" y="${py + 106}" font-size="11" class="m ${playing ? 'tl' : 'mu'}">${esc(when)}</text>`;
  } else {
    const msg = track?.empty ? 'No listens yet.' : 'Music data is unavailable right now.';
    body += `<text x="${mx + 20}" y="${py + 70}" font-size="14" class="mu">${msg}</text>`;
  }

  const style = `
.spin{animation:spin 18s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes spin{to{transform:rotate(360deg)}}
.drop{animation:drop 1.2s ease-in infinite}
@keyframes drop{0%{opacity:0;transform:translateY(-4px)}30%{opacity:1}100%{opacity:0;transform:translateY(6px)}}
.eq{transform-box:fill-box;transform-origin:bottom;animation:eq .9s ease-in-out infinite}
.eq-off{transform-box:fill-box;transform-origin:bottom;transform:scaleY(.25);opacity:.5}
@keyframes eq{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}`;

  const alt = [
    weather ? `${city.name} weather: ${Math.round(weather.temperature_2m)}°C, ${weather.label || describe(weather.weather_code)[0]} (data: ${weather.source})` : '',
    track && !track.empty ? `Last played: ${track.name} by ${track.artist}` : '',
  ]
    .filter(Boolean)
    .join('. ');
  return card(W, H, alt || 'Live card', body, style);
}
