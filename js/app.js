// Main app: slide state machine, clock, ticker, radar animation, settings.
(() => {
const $ = s => document.querySelector(s);
const W = window.WeatherAPI;
const Icons = window.WeatherIcons;

let DATA = null;
let unit = 'F';
let paused = false;
let slideIdx = 0;
let tickerItems = [];
let ttsOn = false;
const SLIDE_MS = 9000;
let timer = null;

const SLIDES = ['current','forecast','outlook','radar','almanac'];
const SLIDE_TITLES = {
  current: 'CURRENT CONDITIONS',
  forecast: 'LOCAL FORECAST',
  outlook: 'EXTENDED OUTLOOK',
  radar: 'REGIONAL RADAR',
  almanac: 'ALMANAC',
};

// ---------- Clock ----------
function tickClock() {
  const d = new Date();
  let h = d.getHours();
  const ap = h >= 12 ? 'PM' : 'AM';
  let hh = h % 12; if (hh === 0) hh = 12;
  const m = String(d.getMinutes()).padStart(2,'0');
  const s = String(d.getSeconds()).padStart(2,'0');
  $('#clock').textContent = `${hh}:${m}:${s} ${ap}`;
}

// ---------- Radar (simulated precipitation on canvas, classic color scale) ----------
let radar = null;
function initRadar() {
  if (radar) radar.stop();
  const canvas = $('#radarCanvas');
  const ctx = canvas.getContext('2d');
  // Low-res grid, scaled up by CSS image-rendering:pixelated.
  const Wp = 96, Hp = 64;
  canvas.width = Wp; canvas.height = Hp;
  // Generate a few moving "cells" of precipitation.
  const cells = [];
  const n = 7 + (Math.random() * 4 | 0);
  for (let i = 0; i < n; i++) {
    cells.push({
      x: Math.random() * Wp,
      y: Math.random() * Hp,
      r: 6 + Math.random() * 10,
      v: 0.2 + Math.random() * 0.5,
      ang: Math.random() * Math.PI * 2,
      inten: 0.3 + Math.random() * 0.7,
    });
  }
  let sweep = 0;
  function draw() {
    // Base: dark green "land" with subtle grid.
    ctx.fillStyle = '#002211';
    ctx.fillRect(0, 0, Wp, Hp);
    // faint grid lines
    ctx.strokeStyle = 'rgba(0,255,120,0.12)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < Wp; gx += 12) { ctx.beginPath(); ctx.moveTo(gx,0); ctx.lineTo(gx,Hp); ctx.stroke(); }
    for (let gy = 0; gy < Hp; gy += 12) { ctx.beginPath(); ctx.moveTo(0,gy); ctx.lineTo(Wp,gy); ctx.stroke(); }
    // Draw precipitation cells (green->yellow->red scale by intensity).
    cells.forEach(c => {
      c.x += Math.cos(c.ang) * c.v; c.y += Math.sin(c.ang) * c.v;
      if (c.x < -20) c.x = Wp + 20; if (c.x > Wp + 20) c.x = -20;
      if (c.y < -20) c.y = Hp + 20; if (c.y > Hp + 20) c.y = -20;
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
      const col = c.inten > 0.85 ? '255,40,40' : c.inten > 0.6 ? '255,200,0' : c.inten > 0.4 ? '255,255,0' : '60,220,80';
      g.addColorStop(0, `rgba(${col},${0.85*c.inten})`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI*2); ctx.fill();
    });
    // Center crosshair (user location).
    ctx.strokeStyle = '#ffcc00'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(Wp/2-6, Hp/2); ctx.lineTo(Wp/2+6, Hp/2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(Wp/2, Hp/2-6); ctx.lineTo(Wp/2, Hp/2+6); ctx.stroke();
    // Sweep line (classic radar).
    sweep = (sweep + 0.05) % (Math.PI*2);
    ctx.save();
    ctx.translate(Wp/2, Hp/2); ctx.rotate(sweep);
    const grad = ctx.createLinearGradient(0,0,60,0);
    grad.addColorStop(0,'rgba(120,255,160,0.5)'); grad.addColorStop(1,'rgba(120,255,160,0)');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,60,-0.25,0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  let active = true;
  const raf = () => { if (active) { draw(); requestAnimationFrame(raf); } };
  radar = { active: true, start() { active = true; raf(); }, stop() { active = false; } };
  radar.start();
}

// ---------- Render slides ----------
function renderCurrent() {
  const c = DATA.current;
  const el = $('#slide-current');
  el.innerHTML = `
    <div class="slide-title">${SLIDE_TITLES.current}</div>
    <div class="current-grid">
      <div class="cc-city">${DATA.name}${DATA.admin ? ', '+DATA.admin : ''}</div>
      <div class="cc-icon">${Icons.iconSVG(c.weather_code, c.is_day)}</div>
      <div class="cc-big">${W.fmtTemp(c.temperature_2m, unit)}</div>
      <div class="cc-row"><span class="lbl">FEELS LIKE</span><span class="val">${W.fmtTemp(c.apparent_temperature, unit)}</span></div>
      <div class="cc-row"><span class="lbl">HUMIDITY</span><span class="val">${Math.round(c.relative_humidity_2m)}%</span></div>
      <div class="cc-row"><span class="lbl">PRESSURE</span><span class="val">${Math.round(c.surface_pressure)} mb ${c.pressure_tendency==null?'—':(c.pressure_tendency>=0?'▲':'▼')}</span></div>
      <div class="cc-row"><span class="lbl">WIND</span><span class="val">${Math.round(c.wind_speed_10m)} MPH ${W.compass(c.wind_direction_10m)}</span></div>
      <div class="cc-row"><span class="lbl">CONDITION</span><span class="val">${W.wmoDesc(c.weather_code)}</span></div>
    </div>`;
}

function renderForecast() {
  const d = DATA.daily;
  const lines = [];
  const maxs = d.temperature_2m_max || [];
  const mins = d.temperature_2m_min || [];
  const codes = d.weather_code || [];
  // Build a flowing teleprompter: today, tonight, tomorrow.
  lines.push(`<div class="forecast-block"><div class="day">TODAY — ${W.wmoDesc(codes[0])}</div>
    <div>High ${W.fmtTemp(maxs[0],unit)} / Low ${W.fmtTemp(mins[0],unit)}. ${forecastNarr(0)}</div></div>`);
  lines.push(`<div class="forecast-block"><div class="day">TONIGHT</div>
    <div>Lows around ${W.fmtTemp(mins[0],unit)}. ${nightNarr(0)}</div></div>`);
  lines.push(`<div class="forecast-block"><div class="day">TOMORROW</div>
    <div>High ${W.fmtTemp(maxs[1]??maxs[0],unit)} / Low ${W.fmtTemp(mins[1]??mins[0],unit)}. ${W.wmoDesc(codes[1]??0)}.</div></div>`);
  // Duplicate for seamless scroll loop.
  const html = lines.join('');
  $('#slide-forecast').innerHTML = `
    <div class="slide-title">${SLIDE_TITLES.forecast}</div>
    <div class="forecast-scroll"><div class="forecast-text">${html}<br><br>${html}</div></div>`;
}
function forecastNarr(i) {
  const c = (DATA.daily.weather_code||[])[i]||0;
  if (c===0) return 'Sunny and bright. A beautiful day to be outside.';
  if (c===1) return 'Mainly sunny with a few afternoon clouds.';
  if (c===2) return 'Partly cloudy with sunny spells all day.';
  if (c===3) return 'Overcast and gray. A dull day ahead.';
  if (c>=61 && c<=82) return 'Rain likely this afternoon. Carry an umbrella.';
  if (c>=71 && c<=86) return 'Snow in the mix. Drive carefully.';
  if (c>=95) return 'Thunderstorms possible. Stay safe.';
  return 'A mix of sun and clouds.';
}
function nightNarr(i) {
  const c = (DATA.daily.weather_code||[])[i]||0;
  if (c===0) return 'Clear skies tonight. Crisp and calm.';
  if (c>=61) return 'Scattered showers after dark.';
  return 'Clouds lingering into the evening.';
}

function renderOutlook() {
  const d = DATA.daily;
  const dayNames = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
  let cols = '';
  for (let i = 0; i < 5; i++) {
    const t = d.time[i];
    const dow = t ? dayNames[new Date(t + 'T00:00').getDay()] : '';
    const code = d.weather_code[i];
    cols += `<div class="outlook-col">
      <div class="outlook-day">${dow}</div>
      ${Icons.iconSVG(code, 1)}
      <div class="outlook-desc">${W.wmoDesc(code)}</div>
      <div class="outlook-high">${W.fmtTemp(d.temperature_2m_max[i],unit)}</div>
      <div class="outlook-low">${W.fmtTemp(d.temperature_2m_min[i],unit)}</div>
    </div>`;
  }
  $('#slide-outlook').innerHTML = `<div class="slide-title">${SLIDE_TITLES.outlook}</div><div class="outlook-grid">${cols}</div>`;
}

function renderRadar() {
  $('#slide-radar').innerHTML = `
    <div class="slide-title">${SLIDE_TITLES.radar}</div>
    <div class="radar-wrap">
      <canvas id="radarCanvas"></canvas>
      <div class="radar-legend"><div class="bar"></div><div class="radar-scale-labels"><span>LIGHT</span><span>HEAVY</span></div></div>
    </div>`;
  initRadar();
}

function renderAlmanac() {
  const d = DATA.daily;
  const now = new Date();
  const mp = W.moonPhase(now);
  const sunrise = W.fmtTime(d.sunrise && d.sunrise[0]);
  const sunset = W.fmtTime(d.sunset && d.sunset[0]);
  // Day length.
  const sunRiseMin = d.sunrise && d.sunrise[0] ? toMin(d.sunrise[0]) : null;
  const sunSetMin = d.sunset && d.sunset[0] ? toMin(d.sunset[0]) : null;
  let dayLen = '--';
  if (sunRiseMin != null && sunSetMin != null) {
    const diff = sunSetMin - sunRiseMin;
    dayLen = `${Math.floor(diff/60)} HRS ${diff%60} MIN`;
  }
  // Historical-ish records (derived from fallback baseline + jitter for demo).
  const baseHigh = 85, baseLow = 32;
  $('#slide-almanac').innerHTML = `
    <div class="slide-title">${SLIDE_TITLES.almanac}</div>
    <div class="almanac-grid">
      <div class="almanac-item">${Icons.ICONS.sun}<span class="lbl">SUNRISE</span><span class="val">${sunrise}</span></div>
      <div class="almanac-item">${Icons.ICONS.cloud}<span class="lbl">SUNSET</span><span class="val">${sunset}</span></div>
      <div class="almanac-item"><span class="lbl">DAY LENGTH</span><span class="val">${dayLen}</span></div>
      <div class="almanac-item">${Icons.moonIcon(mp.icon)}<span class="lbl">MOON: ${mp.name}</span></div>
      <div class="almanac-item"><span class="lbl">RECORD HIGH</span><span class="val">${W.fmtTemp(baseHigh + (now.getMonth()*3|0),unit)}</span></div>
      <div class="almanac-item"><span class="lbl">RECORD LOW</span><span class="val">${W.fmtTemp(baseLow - (now.getMonth()*2|0),unit)}</span></div>
    </div>`;
}
function toMin(iso) { const p = iso.split('T')[1].split(':'); return (+p[0])*60 + (+p[1]); }

// ---------- Ticker ----------
function buildTicker() {
  const items = [];
  const c = DATA.current;
  items.push(`CURRENT: ${W.fmtTemp(c.temperature_2m,unit)} AND ${W.wmoDesc(c.weather_code)}`);
  items.push(`WIND ${Math.round(c.wind_speed_10m)} MPH FROM THE ${W.compass(c.wind_direction_10m)}`);
  // Regional city temps (flavor).
  const cities = [['CHICAGO',71],['DETROIT',68],['INDIANAPOLIS',73],['KANSAS CITY',69],['ST. LOUIS',75]];
  cities.forEach(([n,t]) => items.push(`${n}: ${W.fmtTemp(t,unit)}`));
  items.push('THIS IS THE LOCAL FORECAST — STAY TUNED');
  items.push('THANK YOU FOR WATCHING WEATHERSTAR 4000');
  if (!DATA.live) items.push('OFFLINE MODE — DISPLAYING SAMPLE DATA');
  tickerItems = items;
  const inner = $('#tickerInner');
  inner.innerHTML = tickerItems.map(t => `<span>★ ${t}</span>`).join('');
}

// ---------- Slide machine ----------
function showSlide(i) {
  slideIdx = ((i % SLIDES.length) + SLIDES.length) % SLIDES.length;
  const id = SLIDES[slideIdx];
  document.querySelectorAll('.slide').forEach((s, k) =>
    s.classList.toggle('active', k === slideIdx));
  // Re-render the active slide (radar re-inits, etc.).
  switch (id) {
    case 'current': renderCurrent(); break;
    case 'forecast': renderForecast(); break;
    case 'outlook': renderOutlook(); break;
    case 'radar': renderRadar(); break;
    case 'almanac': renderAlmanac(); break;
  }
  // TTS on forecast slide.
  if (id === 'forecast' && ttsOn) {
    const d = DATA.daily;
    const txt = `Today, ${W.wmoDesc(d.weather_code[0])}, high ${W.fmtTemp(d.temperature_2m_max[0],unit)}, low ${W.fmtTemp(d.temperature_2m_min[0],unit)}. `
      + `Tonight, lows near ${W.fmtTemp(d.temperature_2m_min[0],unit)}. `
      + `Tomorrow, ${W.wmoDesc(d.weather_code[1]||0)}, high ${W.fmtTemp(d.temperature_2m_max[1]||0,unit)}.`;
    announcer.speak(txt);
  }
}
function startTimer() {
clearInterval(timer);
  if (paused) return;
  timer = setInterval(() => showSlide(slideIdx + 1), SLIDE_MS);
}
function next() { showSlide(slideIdx + 1); }
function prev() { showSlide(slideIdx - 1); }
function togglePause() {
  paused = !paused;
  $('#btnPause').textContent = paused ? '▶' : '❚❚';
  $('#btnPause').classList.toggle('active', paused);
  if (paused) { clearInterval(timer); announcer.stop(); }
  else startTimer();
}

// ---------- Audio ----------
let audio = null;
let announcer = null;
function toggleAudio() {
  if (!audio) audio = new window.RetroAudio();
  const on = audio.toggle();
  $('#btnAudio').classList.toggle('active', on);
}
function toggleTts() {
  ttsOn = !ttsOn;
  $('#chkTts').checked = ttsOn;
  $('#btnTts').classList.toggle('active', ttsOn);
  if (!announcer) announcer = new window.RetroAnnouncer();
  announcer.setEnabled(ttsOn);
  if (!ttsOn) announcer.stop();
}

// ---------- Data load + render ----------
async function loadAndRender(loc) {
  $('#locName').textContent = 'LOADING...';
  DATA = await W.loadWeather(loc || { name: 'SPRINGFIELD' });
  $('#locName').textContent = DATA.name + (DATA.admin ? ', ' + DATA.admin : '');
  renderAll();
}
function renderAll() {
  buildTicker();
  // Render every slide so non-active ones reflect the latest data too.
  renderCurrent();
  renderForecast();
  renderOutlook();
  renderRadar();
  renderAlmanac();
  // Keep the active slide highlighted.
  document.querySelectorAll('.slide').forEach((s, k) =>
    s.classList.toggle('active', k === slideIdx));
}

// ---------- Settings ----------
function openDrawer() { $('#drawer').classList.add('open'); }
function closeDrawer() { $('#drawer').classList.remove('open'); }

async function doGeo() {
  if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
  $('#locName').textContent = 'FINDING YOU...';
  navigator.geolocation.getCurrentPosition(async pos => {
    const loc = { name: 'MY LOCATION', admin: '', lat: pos.coords.latitude, lon: pos.coords.longitude };
    await loadAndRender(loc);
    closeDrawer();
  }, () => { alert('Could not get location. Using default.'); });
}
async function doSearch() {
  const q = $('#locInput').value.trim();
  if (!q) return;
  const res = $('#locResults'); res.innerHTML = 'SEARCHING...';
  const results = await W.geocode(q);
  if (!results.length) { res.innerHTML = '<div class="res">NO RESULTS</div>'; return; }
  res.innerHTML = results.map((r, i) =>
    `<div class="res" data-i="${i}">${r.name}${r.admin ? ', '+r.admin : ''} ${r.country ? '— '+r.country : ''}</div>`).join('');
  res.querySelectorAll('.res').forEach(el => el.onclick = async () => {
    const r = results[+el.dataset.i];
    await loadAndRender({ name: r.name, admin: r.admin, lat: r.lat, lon: r.lon });
    closeDrawer();
  });
}
function setUnit(u) {
  unit = u;
  if (DATA) renderAll();
}

// ---------- Wire up ----------
function wire() {
  $('#btnPrev').onclick = prev;
  $('#btnNext').onclick = next;
  $('#btnPause').onclick = togglePause;
  $('#btnAudio').onclick = toggleAudio;
  $('#btnTts').onclick = toggleTts;
  $('#btnSettings').onclick = openDrawer;
  $('#btnCloseDrawer').onclick = closeDrawer;
  $('#btnFullscreen').onclick = () => {
    const el = $('#stage');
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen().catch(()=>{});
  };
  $('#btnGeo').onclick = doGeo;
  $('#btnLocSearch').onclick = doSearch;
  $('#locInput').addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  $('#unitSelect').onchange = e => setUnit(e.target.value);
  $('#chkCrt').onchange = e => $('#crt').classList.toggle('no-crt', !e.target.checked);
  $('#chkCurvature').onchange = e => $('#crt').classList.toggle('curvature', e.target.checked);
  $('#chkBleed').onchange = e => $('#crt').classList.toggle('bleed', e.target.checked);
  $('#chkTts').onchange = e => { ttsOn = e.target.checked; if (!announcer) announcer = new window.RetroAnnouncer(); announcer.setEnabled(ttsOn); };
  $('#volRange').oninput = e => { if (audio) audio.setVolume(e.target.value / 100); };

  // Keyboard.
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key === ' ') { e.preventDefault(); togglePause(); }
    else if (e.key === 'r' || e.key === 'R') {
      if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
      showSlide(3);
    }
  });

  // Start radar only when radar slide is shown (handled in renderRadar).
  // Fullscreen change keeps aspect ratio.
  document.addEventListener('fullscreenchange', () => {
    $('#stage').classList.toggle('fullscreen', !!document.fullscreenElement);
  });
}

// ---------- Init ----------
async function init() {
  wire();
  tickClock();
  setInterval(tickClock, 1000);
  // Apply default CRT classes.
  $('#crt').classList.add('curvature', 'bleed');
  await loadAndRender(null); // default Springdale
  startTimer();
}

// Inject SVG filter defs for color bleed.
function injectDefs() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','defs');
  svg.innerHTML = `<defs>
    <filter id="crt-bleed">
      <feColorMatrix type="matrix" values="1.05 0 0 0 0  0 1.05 0 0 0  0 0 1.05 0 0  0 0 0 1 0"/>
      <feOffset in="SourceGraphic" dx="0.6" dy="0" result="r"/>
      <feBlend in="SourceGraphic" in2="r" mode="screen"/>
    </filter>
  </defs>`;
  document.body.appendChild(svg);
}

document.addEventListener('DOMContentLoaded', () => { injectDefs(); init(); });
})();
