// Retro 16-bit pixel-art weather icons as inline SVG.
// Each icon is built from a grid of rects; image-rendering:pixelated keeps them crisp.
// WMO weather codes -> icon key.
const ICON_W = 16, ICON_H = 16;

// Helper: build an SVG from a 2D array of color keys.
function pxGrid(rows, palette) {
  let cells = '';
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const c = palette[ch];
      if (c) cells += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`;
    });
  });
  return `<svg viewBox="0 0 ${ICON_W} ${ICON_H}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">${cells}</svg>`;
}

// Palette keys: W white, Y yellow, O orange, C cyan, G green, R red, K black/none
const P = {
  W: '#ffffff', Y: '#ffee55', O: '#ff8822', C: '#7fe0ff', B: '#5599ff', G: '#55cc55', R: '#ff5533', S: '#99aacc'
};

const ICONS = {
  sun: pxGrid([
    '................',
    '................',
    '.......WW.......',
    '......WYYW......',
    '..W...WYYW...W..',
    '......WYYW......',
    '.......WW.......',
    '......WYYW......',
    '..W...WYYW...W..',
    '......WYYW......',
    '.......WW.......',
    '......WYYW......',
    '..W...WYYW...W..',
    '......WYYW......',
    '.......WW.......',
    '................',
  ], P),

  cloud: pxGrid([
    '................',
    '................',
    '................',
    '....WWWWWW......',
    '..WWWWWWWWWWW...',
    '.WWWWWWWWWWWWWW.',
    'WWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWW.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], P),

  partcloud: pxGrid([
    '................',
    '....WYYW........',
    '...WYYYYW.......',
    '....WYYW........',
    '..WWWWWWWW......',
    '.WWWWWWWWWWW....',
    'WWWWWWWWWWWWWW..',
    'WWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWW.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], P),

  rain: pxGrid([
    '................',
    '....WWWWWW......',
    '..WWWWWWWWWWW...',
    '.WWWWWWWWWWWWWW.',
    'WWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWW.',
    '................',
    '.C...C...C..C...',
    '..C..C..C..C.....',
    '..C..C..C..C.....',
    '.C...C...C..C...',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], P),

  storm: pxGrid([
    '................',
    '....WWWWWW......',
    '..WWWWWWWWWWW...',
    '.WWWWWWWWWWWWWW.',
    'WWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWW.',
    '................',
    '....YYYY........',
    '...YYYRRY....C..',
    '....YYYYY..C....',
    '.....YYY..C.....',
    '.....YY.........',
    '....Y....C......',
    '................',
    '................',
    '................',
  ], P),

  snow: pxGrid([
    '................',
    '....WWWWWW......',
    '..WWWWWWWWWWW...',
    '.WWWWWWWWWWWWWW.',
    'WWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWW.',
    '................',
    '.W...W...W..W...',
    '..W..W..W..W.....',
    '.W...W...W..W...',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], P),

  fog: pxGrid([
    '................',
    '....WWWWWW......',
    '..WWWWWWWWWWW...',
    '.WWWWWWWWWWWWWW.',
    'WWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWW.',
    '................',
    '.SSSSSSSSSSSS...',
    '..SSSSSSSSSSS...',
    '.SSSSSSSSSSSS...',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], P),

  clear: pxGrid([
    '................',
    '.......WW.......',
    '......WYYW......',
    '..W...WYYW...W..',
    '......WYYW......',
    '.......WW.......',
    '......WYYW......',
    '..W...WYYW...W..',
    '......WYYW......',
    '.......WW.......',
    '......WYYW......',
    '..W...WYYW...W..',
    '......WYYW......',
    '.......WW.......',
    '................',
    '................',
  ], P),

  // Moon phases: new, waxing-crescent, first-quarter, waxing-gibbous, full, waning-gibbous, last-quarter, waning-crescent
  'moon-new': pxGrid([
    '................',
    '................',
    '.....KKKKKK.....',
    '....KKKKKKKK....',
    '...KKKKKKKKKK...',
    '...KKKKKKKKKK...',
    '..KKKKKKKKKKKK..',
    '..KKKKKKKKKKKK..',
    '..KKKKKKKKKKKK..',
    '..KKKKKKKKKKKK..',
    '...KKKKKKKKKK...',
    '...KKKKKKKKKK...',
    '....KKKKKKKK....',
    '.....KKKKKK.....',
    '................',
    '................',
  ], { K: '#223' }),

  'moon-full': pxGrid([
    '................',
    '................',
    '.....YYYYYY.....',
    '....YYYYYYYY....',
    '...YYYYYYYYYY...',
    '...YYYYYYYYYY...',
    '..YYYYYYYYYYYY..',
    '..YYYYYYYYYYYY..',
    '..YYYYYYYYYYYY..',
    '..YYYYYYYYYYYY..',
    '...YYYYYYYYYY...',
    '...YYYYYYYYYY...',
    '....YYYYYYYY....',
    '.....YYYYYY.....',
    '................',
    '................',
  ], P),

  'moon-quarter': pxGrid([
    '................',
    '................',
    '.....YYYYKKK....',
    '....YYYYYKKK....',
    '...YYYYYYKKK....',
    '...YYYYYYKKK....',
    '..YYYYYYYKKK....',
    '..YYYYYYYKKK....',
    '..YYYYYYYKKK....',
    '..YYYYYYYKKK....',
    '...YYYYYYKKK....',
    '...YYYYYYKKK....',
    '....YYYYYKKK....',
    '.....YYYYKKK....',
    '................',
    '................',
  ], { Y: P.Y, K: '#223' }),

  'moon-crescent': pxGrid([
    '................',
    '................',
    '......YYYY......',
    '.....YYYYY.....',
    '....YYYYYY.....',
    '....YYYYYY.....',
    '...YYYYYYY.....',
    '...YYYYYYY.....',
    '...YYYYYYY.....',
    '...YYYYYYY.....',
    '....YYYYYY.....',
    '....YYYYYY.....',
    '.....YYYYY.....',
    '......YYYY......',
    '................',
    '................',
  ], P),
};

// Map WMO code + night flag to an icon key.
function iconFor(code, isDay) {
  if (code === 0 || code === 1) return isDay ? 'clear' : 'moon-full';
  if (code === 2) return isDay ? 'partcloud' : 'moon-quarter';
  if (code === 3) return 'cloud';
  if (code === 45 || code === 48) return 'fog';
  if (code === 51 || code === 53 || code === 55 || code === 56 || code === 57) return 'rain';
  if (code === 61 || code === 63 || code === 65 || code === 66 || code === 67) return 'rain';
  if (code === 71 || code === 73 || code === 75 || code === 77) return 'snow';
  if (code >= 80 && code <= 82) return 'rain';
  if (code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return isDay ? 'sun' : 'moon-quarter';
}

// Return the SVG markup for a WMO code + day flag.
function iconSVG(code, isDay) {
  return ICONS[iconFor(code, isDay)] || ICONS.cloud;
}

// Moon phase icon by name.
function moonIcon(name) {
  return ICONS[name] || ICONS['moon-full'];
}

window.WeatherIcons = { iconFor, iconSVG, moonIcon, ICONS };
