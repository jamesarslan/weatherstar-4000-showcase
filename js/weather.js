// Open-Meteo data layer: geocoding, forecast, and a clean offline mock fallback.
// All functions return Promises. Units are normalized to °F by default.

const OM_GEO = 'https://geocoding-api.open-meteo.com/v1/search';
const OM_FCST = 'https://api.open-meteo.com/v1/forecast';

const FALLBACK = {
  name: 'SPRINGFIELD',
  admin: 'STATE',
  lat: 39.8, lon: -89.6,
  current: {
    temperature_2m: 72, relative_humidity_2m: 55, apparent_temperature: 75,
    dew_point_2m: 54, surface_pressure: 1013, pressure_tendency: 0.5,
    wind_speed_10m: 8, wind_direction_10m: 220, is_day: 1, weather_code: 1,
  },
  daily: {
    time: ['2026-11-29','2026-11-30','2026-12-01','2026-12-02','2026-12-03'],
    weather_code: [1, 3, 61, 2, 0],
    temperature_2m_max: [74, 68, 58, 62, 66],
    temperature_2m_min: [55, 48, 45, 47, 50],
    sunrise: ['06:42','06:43','06:44','06:45','06:46'],
    sunset: ['16:38','16:37','16:37','16:36','16:35'],
  },
  hourly: {
    time: ['2026-11-29T12:00','2026-11-29T13:00','2026-11-29T14:00','2026-11-29T15:00','2026-11-29T16:00','2026-11-29T17:00','2026-11-29T18:00','2026-11-29T19:00'],
    temperature_2m: [70,72,73,73,72,69,66,63],
    weather_code: [1,1,2,3,3,2,2,1],
  },
};

// Map WMO code to a short all-caps description.
const WMO_DESC = {
  0:'CLEAR SKIES',1:'MAINLY CLEAR',2:'PARTLY CLOUDY',3:'OVERCAST',
  45:'FOG',48:'RIMED FOG',
  51:'LIGHT DRIZZLE',53:'DRIZZLE',55:'HEAVY DRIZZLE',56:'FREEZING DRIZZLE',57:'FREEZING DRIZZLE',
  61:'LIGHT RAIN',63:'RAIN',65:'HEAVY RAIN',66:'FREEZING RAIN',67:'FREEZING RAIN',
  71:'LIGHT SNOW',73:'SNOW',75:'HEAVY SNOW',77:'SNOW GRAINS',
  80:'LIGHT SHOWERS',81:'SHOWERS',82:'HEAVY SHOWERS',
  85:'SNOW SHOWERS',86:'SNOW SHOWERS',
  95:'THUNDERSTORM',96:'STORM W/ HAIL',99:'STORM W/ HAIL',
};

function wmoDesc(code) { return WMO_DESC[code] || 'VARIOUS'; }

async function getJSON(url, ms = 8000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

// Geocode a place name -> [{name, admin, country, lat, lon}]
async function geocode(name) {
  if (!name) return [];
  const u = `${OM_GEO}?name=${encodeURIComponent(name)}&count=5&language=en&format=json`;
  const d = await getJSON(u);
  if (!d.results) return [];
  return d.results.map(r => ({
    name: r.name, admin: r.admin1 || r.admin2 || '', country: r.country || '',
    lat: r.latitude, lon: r.longitude,
  }));
}


// Fetch full forecast for coords. Returns normalized object (°F).
async function fetchForecast(lat, lon) {
  const u = `${OM_FCST}?latitude=${lat}&longitude=${lon}`
    + `&current=temperature_2m,relative_humidity_2m,apparent_temperature,dew_point_2m,surface_pressure,wind_speed_10m,wind_direction_10m,is_day,weather_code`
    + `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset`
    + `&hourly=temperature_2m,weather_code`
    + `&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch`
    + `&forecast_days=6&timezone=auto`;
  const d = await getJSON(u);
  return {
    name: '', admin: '', lat, lon,
    current: d.current,
    daily: d.daily,
    hourly: d.hourly,
  };
}

// Build the normalized dataset, trying live then falling back to mock.
async function loadWeather(loc) {
  try {
    if (loc && (loc.lat != null || loc.name)) {
      const geo = loc.lat != null ? [loc] : await geocode(loc.name);
      const pick = geo[0];
      if (pick && pick.lat != null) {
        const f = await fetchForecast(pick.lat, pick.lon);
        f.name = (pick.name || 'LOCATION').toUpperCase();
        f.admin = (pick.admin || '').toUpperCase();
        f.live = true;
        return f;
      }
    }
  } catch (e) {
    console.warn('Live weather failed, using fallback:', e.message || e);
  }
  // Fallback: clone mock and stamp location if known.
  const m = JSON.parse(JSON.stringify(FALLBACK));
  if (loc) {
    if (loc.lat != null) { m.lat = loc.lat; m.lon = loc.lon || m.lon; }
    if (loc.name) m.name = loc.name.toUpperCase();
    if (loc.admin) m.admin = loc.admin.toUpperCase();
  }
  m.live = false;
  return m;
}

// Convert °F->°C display helper.
function fmtTemp(f, unit) {
  const v = unit === 'C' ? (f - 32) * 5 / 9 : f;
  return Math.round(v) + '°';
}

// Wind direction degrees -> compass.
function compass(deg) {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}

// Moon phase name + icon key from a date.
function moonPhase(date) {
  // Synodic approximation.
  const synodic = 29.53058867;
  const known = Date.UTC(2000, 0, 6, 18, 14); // new moon
  const days = (date.getTime() - known) / 86400000;
  const phase = ((days % synodic) + synodic) % synodic;
  const names = ['NEW MOON','WAXING CRESCENT','FIRST QUARTER','WAXING GIBBOUS','FULL MOON','WANING GIBBOUS','LAST QUARTER','WANING CRESCENT'];
  const icons = ['moon-new','moon-crescent','moon-quarter','moon-crescent','moon-full','moon-quarter','moon-quarter','moon-crescent'];
  const idx = Math.floor((phase / synodic) * 8 + 0.5) % 8;
  return { name: names[idx], icon: icons[idx], frac: phase / synodic };
}

// Sunrise/sunset times in HH:MM AM/PM from ISO local string "2026-11-29T06:42".
function fmtTime(iso) {
  if (!iso) return '--:--';
  const [h, m] = iso.split('T')[1].split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  let hh = h % 12; if (hh === 0) hh = 12;
  return `${hh}:${String(m).padStart(2,'0')} ${ap}`;
}

window.WeatherAPI = { loadWeather, geocode, wmoDesc, fmtTemp, compass, moonPhase, fmtTime };
