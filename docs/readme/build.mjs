// Draws the README artwork in docs/readme/. Run: node docs/readme/build.mjs
// Text is drawn as rectangles from a small bitmap font, so it looks the same
// everywhere without loading a web font.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));

const C = {
  ink: '#2a1b2e', cocoa: '#4a2f3a', cream: '#fbf5ea', paper: '#f5e3b5', sand: '#e3c28f',
  coral: '#d9765a', rose: '#b04a4a', gold: '#f0c552', leaf: '#86a856', moss: '#5f8a4a',
  plum: '#5b4b8a', sky: '#6a9bc3', white: '#ffffff',
};

// ---------- bitmap font (5 x 7) ----------
const FONT = Object.fromEntries(
  `A 01110 10001 10001 11111 10001 10001 10001
B 11110 10001 10001 11110 10001 10001 11110
C 01110 10001 10000 10000 10000 10001 01110
D 11110 10001 10001 10001 10001 10001 11110
E 11111 10000 10000 11110 10000 10000 11111
F 11111 10000 10000 11110 10000 10000 10000
G 01110 10001 10000 10111 10001 10001 01110
H 10001 10001 10001 11111 10001 10001 10001
I 01110 00100 00100 00100 00100 00100 01110
J 00111 00010 00010 00010 00010 10010 01100
K 10001 10010 10100 11000 10100 10010 10001
L 10000 10000 10000 10000 10000 10000 11111
M 10001 11011 10101 10101 10001 10001 10001
N 10001 11001 10101 10101 10011 10001 10001
O 01110 10001 10001 10001 10001 10001 01110
P 11110 10001 10001 11110 10000 10000 10000
Q 01110 10001 10001 10001 10101 10010 01101
R 11110 10001 10001 11110 10100 10010 10001
S 01111 10000 10000 01110 00001 00001 11110
T 11111 00100 00100 00100 00100 00100 00100
U 10001 10001 10001 10001 10001 10001 01110
V 10001 10001 10001 10001 10001 01010 00100
W 10001 10001 10001 10101 10101 10101 01010
X 10001 10001 01010 00100 01010 10001 10001
Y 10001 10001 01010 00100 00100 00100 00100
Z 11111 00001 00010 00100 01000 10000 11111
0 01110 10001 10011 10101 11001 10001 01110
1 00100 01100 00100 00100 00100 00100 01110
2 01110 10001 00001 00010 00100 01000 11111
3 11110 00001 00001 01110 00001 00001 11110
4 00010 00110 01010 10010 11111 00010 00010
5 11111 10000 11110 00001 00001 10001 01110
6 00110 01000 10000 11110 10001 10001 01110
7 11111 00001 00010 00100 01000 01000 01000
8 01110 10001 10001 01110 10001 10001 01110
9 01110 10001 10001 01111 00001 00010 01100
. 00000 00000 00000 00000 00000 01100 01100
, 00000 00000 00000 00000 01100 00100 01000
: 00000 01100 01100 00000 01100 01100 00000
- 00000 00000 00000 11111 00000 00000 00000
+ 00000 00100 00100 11111 00100 00100 00000
& 01100 10010 10100 01000 10101 10010 01101
/ 00001 00001 00010 00100 01000 10000 10000
( 00010 00100 01000 01000 01000 00100 00010
) 01000 00100 00010 00010 00010 00100 01000
' 00100 00100 01000 00000 00000 00000 00000
· 00000 00000 00000 00100 00000 00000 00000`
    .split('\n')
    .map((line) => [line[0], line.slice(2).split(' ')]),
);

const textWidth = (s, k) => (s.length * 6 - 1) * k;

/** Path data for a string whose top-left corner is (x, y), k px per dot. */
function glyphs(s, x, y, k) {
  let d = '';
  [...s.toUpperCase()].forEach((ch, i) => {
    if (ch === ' ') return;
    const rows = FONT[ch];
    if (!rows) throw new Error(`No glyph for "${ch}" in "${s}"`);
    rows.forEach((row, r) => {
      for (const m of row.matchAll(/1+/g)) d += `M${x + (i * 6 + m.index) * k} ${y + r * k}h${m[0].length * k}v${k}h-${m[0].length * k}z`;
    });
  });
  return d;
}

function text(s, x, y, k, fill, { anchor = 'start', shadow } = {}) {
  const left = Math.round(anchor === 'middle' ? x - textWidth(s, k) / 2 : anchor === 'end' ? x - textWidth(s, k) : x);
  const back = shadow ? `<path fill="${shadow}" d="${glyphs(s, left + k / 2, y + k / 2, k)}"/>` : '';
  return `${back}<path fill="${fill}" d="${glyphs(s, left, y, k)}"/>`;
}

// ---------- shared pieces ----------
const svg = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" role="img" aria-label="${label.replace(/&/g, '&amp;')}">${body}</svg>\n`;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
/** A game-style panel: hard drop shadow, ink border, notched corners. */
function panel(x, y, w, h, fill = C.cream, border = C.ink) {
  const box = (dx, dy, color) => rect(x + 4 + dx, y + dy, w - 8, h, color) + rect(x + dx, y + 4 + dy, w, h - 8, color);
  return box(0, 6, C.ink) + box(0, 0, border) + rect(x + 4, y + 4, w - 8, h - 8, fill);
}
const bob = (body, dy = 4, dur = 3, begin = 0) =>
  `<g>${body}<animateTransform attributeName="transform" type="translate" values="0 0;0 -${dy};0 0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></g>`;
const blink = (body, dur, begin = 0, values = '0.2;1;0.2') =>
  `<g>${body}<animate attributeName="opacity" values="${values}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></g>`;

/** The favicon's open book, k px per dot. */
function book(x, y, k) {
  return `<g transform="translate(${x} ${y}) scale(${k})"><rect width="16" height="16" rx="3" fill="${C.ink}"/><path fill="#ffb703" d="M1 4h6v1h2V4h6v9H9v1H7v-1H1z"/><path fill="#fff4dc" d="M2 3h5v1h1v8H7v-1H2zM9 3h5v8H9v1H8V4h1z"/><path fill="${C.plum}" d="M3 5h4v1H3zM3 7h4v1H3zM3 9h3v1H3zM9 7h4v1H9zM9 9h3v1H9z"/><path fill="#ff6b6b" d="M10 2h2v4h-1V5h-1z"/></g>`;
}

// ---------- characters, sampled from the game's own art ----------
const lineup = PNG.sync.read(readFileSync(here('../images/character_lineup.png')));
/** Column `col`, row `row` of the lineup (32 x 48 art pixels, drawn 4x in the PNG). */
function sprite(col, row, x, y, k) {
  const paths = new Map();
  const at = (i, j) => {
    const o = ((row * 192 + j * 4 + 1) * lineup.width + col * 128 + i * 4 + 1) * 4;
    return '#' + lineup.data.subarray(o, o + 3).toString('hex');
  };
  const background = at(0, 0);
  for (let j = 0; j < 48; j++) {
    for (let i = 0; i < 32; ) {
      const color = at(i, j);
      let n = 1;
      while (i + n < 32 && at(i + n, j) === color) n++;
      if (color !== background) paths.set(color, (paths.get(color) ?? '') + `M${x + i * k} ${y + j * k}h${n * k}v${k}h-${n * k}z`);
      i += n;
    }
  }
  return [...paths].map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('');
}

// ---------- hero banner ----------
function banner(night) {
  const W = 840;
  const H = 372;
  let b = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#171a3d' : '#8ec5e8'}"/><stop offset="1" stop-color="${night ? C.plum : '#f7e6c4'}"/></linearGradient><clipPath id="round"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><g clip-path="url(#round)">`;
  b += rect(0, 0, W, H, 'url(#sky)');
  if (night) {
    const stars = [[40, 34], [96, 118], [150, 22], [216, 74], [300, 18], [388, 44], [470, 14], [552, 36], [640, 90], [676, 20], [800, 110], [760, 146], [58, 170], [180, 150]];
    stars.forEach(([x, y], i) => (b += blink(rect(x, y, 4, 4, C.white), 2.4 + (i % 4) * 0.5, i * 0.3)));
    b += `<g transform="translate(778 26)">${rect(8, 0, 24, 40, C.paper)}${rect(0, 8, 40, 24, C.paper)}${rect(4, 4, 32, 32, C.paper)}${rect(20, 4, 20, 20, '#1d1f45')}</g>`;
  } else {
    b += bob(rect(782, 26, 32, 48, C.gold) + rect(774, 34, 48, 32, C.gold), 3, 6);
  }
  const cloud = (y, dur, begin, opacity) =>
    `<g opacity="${night ? opacity * 0.35 : opacity}">${rect(0, y, 88, 14, C.white)}${rect(18, y - 10, 46, 10, C.white)}<animateTransform attributeName="transform" type="translate" values="-100 0;880 0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></g>`;
  b += cloud(70, 38, 0, 0.8) + cloud(140, 52, -26, 0.55) + cloud(30, 46, -12, 0.6);

  b += book(40, 40, 4.5);
  b += bob(text('STUDY SPACE', 450, 44, 9, night ? C.gold : C.ink, { anchor: 'middle', shadow: night ? C.ink : C.white }), 4, 4);
  b += text('A cozy pixel-art world for studying together', 450, 126, 2, night ? C.cream : C.cocoa, { anchor: 'middle' });
  b += text('Take a seat · Start a timer · Focus', 450, 152, 2, night ? C.sand : C.rose, { anchor: 'middle' });

  // Ground, desks and four students.
  b += rect(0, 324, W, 48, night ? '#2f5940' : C.leaf) + rect(0, 324, W, 6, night ? '#3d7452' : '#9dbf68');
  for (let x = 14; x < W; x += 58) b += rect(x, 342 + ((x * 7) % 19), 4, 4, night ? '#4a8560' : C.moss);
  const students = [
    { col: 3, x: 72, time: '25:00' },
    { col: 2, x: 252, time: '18:42' },
    { col: 5, x: 492, time: '49:10' },
    { col: 6, x: 672, time: null },
  ];
  students.forEach(({ col, x, time }, i) => {
    b += rect(x + 14, 326, 68, 8, C.ink, 'opacity="0.25"');
    if (time) {
      b += bob(sprite(col, 0, x, 188, 3), 2, 2.6, i * 0.4);
      b += bob(panel(x + 12, 180, 72, 26) + text(time, x + 48, 186, 2, C.ink, { anchor: 'middle' }), 5, 3, i * 0.5);
    } else {
      // The last one waves hello.
      b += `<g>${sprite(col, 0, x, 188, 3)}<animate attributeName="opacity" values="1;0;1;0;1" keyTimes="0;0.6;0.7;0.8;0.9" calcMode="discrete" dur="3s" repeatCount="indefinite"/></g>`;
      b += `<g opacity="0">${sprite(col, 5, x, 188, 3)}<animate attributeName="opacity" values="0;1;0;1;0" keyTimes="0;0.6;0.7;0.8;0.9" calcMode="discrete" dur="3s" repeatCount="indefinite"/></g>`;
    }
  });
  b += `</g>`;
  return svg(W, H, 'Study Space: a cozy pixel-art world for studying together', b);
}

// ---------- icons (16 x 16) ----------
const px = (list) => list.map(([x, y, w, h, c]) => rect(x, y, w, h, c)).join('');
const ICONS = {
  timer: px([[5, 0, 6, 2, C.ink], [7, 2, 2, 2, C.ink], [3, 4, 10, 12, C.ink], [1, 6, 14, 8, C.ink], [4, 5, 8, 10, C.cream], [2, 7, 12, 6, C.cream], [7, 6, 2, 5, C.coral], [9, 9, 3, 2, C.coral]]),
  people: px([[2, 2, 5, 5, C.coral], [1, 8, 7, 7, C.rose], [9, 2, 5, 5, C.gold], [8, 8, 7, 7, C.moss]]),
  map: px([[1, 2, 4, 13, C.leaf], [5, 0, 5, 13, C.paper], [10, 2, 5, 13, C.sky], [7, 4, 2, 2, C.rose], [3, 7, 2, 2, C.moss], [12, 9, 2, 2, C.cream]]),
  home: px([[7, 1, 2, 2, C.rose], [5, 3, 6, 2, C.rose], [3, 5, 10, 2, C.rose], [1, 7, 14, 2, C.rose], [3, 9, 10, 6, C.sand], [7, 11, 3, 4, C.cocoa], [4, 10, 2, 2, C.sky]]),
  talk: px([[1, 1, 11, 8, C.plum], [3, 9, 3, 2, C.plum], [3, 4, 2, 2, C.cream], [6, 4, 2, 2, C.cream], [9, 4, 2, 2, C.cream], [8, 10, 7, 4, C.coral], [11, 14, 2, 2, C.coral]]),
  world: px([[2, 1, 4, 6, C.gold], [1, 2, 6, 4, C.gold], [6, 6, 7, 4, C.sky], [3, 8, 12, 4, C.sky], [5, 13, 1, 2, C.plum], [9, 13, 1, 2, C.plum], [13, 13, 1, 2, C.plum]]),
};

// ---------- feature cards ----------
const CARDS = [
  ['timer', 'Focus timer', ['Pomodoro or stopwatch,', 'server-owned sessions,', 'streaks, stats and coins']],
  ['people', 'Study together', ['Buddy desks, shared trees,', 'question boards and', 'invite codes']],
  ['map', 'Nine places', ['Town, library, cafe,', 'garden, riverside,', 'sky island and more']],
  ['home', 'Homes & shop', ['Spend focus coins on', 'furniture, wallpapers,', 'floors and bigger rooms']],
  ['talk', 'Talk if you like', ['Nearby chat, emotes,', 'peer-to-peer voice', 'and video calls']],
  ['world', 'Living world', ['Shared day and night,', 'changing weather,', 'synthesised ambience']],
];
function card([icon, title, lines], i) {
  let b = panel(3, 6, 404, 162);
  b += rect(7, 10, 396, 52, C.paper);
  b += bob(`<g transform="translate(22 20) scale(2)">${ICONS[icon]}</g>`, 3, 3, i * 0.4);
  b += text(title, 68, 25, 3, C.ink);
  lines.forEach((line, n) => (b += text(line, 24, 84 + n * 26, 2, C.cocoa)));
  return svg(410, 178, `${title}: ${lines.join(' ')}`, b);
}

// ---------- tech stack ----------
const STACK = [
  ['TS', 'TypeScript', 'Language', '#3178c6'], ['PH', 'Phaser 3', 'Game engine', C.plum],
  ['VI', 'Vite', 'Client build', '#7c5cd6'], ['NO', 'Node.js', 'Runtime', C.moss],
  ['CO', 'Colyseus', 'Multiplayer', C.coral], ['EX', 'Express', 'REST API', C.cocoa],
  ['PR', 'Prisma', 'Database ORM', '#2f4f6f'], ['PG', 'Postgres', 'Accounts', '#40679a'],
  ['RT', 'WebRTC', 'Voice & video', C.rose], ['DK', 'Docker', 'Deployment', '#2d7fc1'],
];
function stack() {
  let b = '';
  STACK.forEach(([mono, name, role, color], i) => {
    const x = 6 + (i % 5) * 167;
    const y = 6 + Math.floor(i / 5) * 142;
    b += panel(x, y, 160, 126);
    b += bob(panel(x + 56, y + 14, 48, 44, color) + text(mono, x + 80, y + 29, 2, C.cream, { anchor: 'middle' }), 3, 3.2, (i % 5) * 0.3);
    b += text(name, x + 80, y + 74, 2, C.ink, { anchor: 'middle' });
    b += text(role, x + 80, y + 100, 1.5, C.rose, { anchor: 'middle' });
  });
  return svg(840, 290, `Technology stack: ${STACK.map((s) => s[1]).join(', ')}`, b);
}

// ---------- architecture ----------
function architecture() {
  let b = panel(3, 3, 834, 494);
  const node = (x, y, w, h, title, lines, color) => {
    let n = panel(x, y, w, h, C.cream) + rect(x + 4, y + 4, w - 8, 30, color);
    n += text(title, x + w / 2, y + 12, 2, C.cream, { anchor: 'middle' });
    lines.forEach((l, i) => (n += text(l, x + w / 2, y + 46 + i * 20, 1.5, C.cocoa, { anchor: 'middle' })));
    return n;
  };
  // A wire with little packets travelling along it.
  const wire = (d, color, { dur = 2, both = false } = {}) => {
    const dot = (rev, begin) =>
      `<rect x="-4" y="-4" width="8" height="8" fill="${color}"><animateMotion path="${d}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" ${rev ? 'keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}/></rect>`;
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="6 6"/>` + dot(false, 0) + dot(both, dur / 2);
  };
  const tag = (s, x, y) => rect(x - textWidth(s, 1.5) / 2 - 6, y - 5, textWidth(s, 1.5) + 12, 21, C.cream) + text(s, x, y, 1.5, C.ink, { anchor: 'middle' });

  b += wire('M262 76H578', C.rose, { dur: 3, both: true });
  b += wire('M210 150V238H320V264', C.moss, { both: true });
  b += wire('M630 150V238H520V264', C.moss, { both: true });
  b += wire('M580 322H624', C.plum, { dur: 1.4, both: true });
  b += wire('M140 416V440H420V398', C.coral, { dur: 3 });

  b += node(30, 30, 232, 120, 'Player A', ['Phaser 3 game', 'HTML interface', 'Built with Vite'], C.plum);
  b += node(578, 30, 232, 120, 'Player B', ['Phaser 3 game', 'HTML interface', 'Built with Vite'], C.plum);
  b += tag('WebRTC voice & video', 420, 58);
  b += tag('peer to peer', 420, 86);
  b += text('(TURN relay if needed)', 420, 108, 1.5, C.rose, { anchor: 'middle' });
  b += node(260, 264, 320, 130, 'Game server', ['Express REST API', 'Colyseus WorldRoom', 'Timers, movement, chat', 'Voice signalling'], C.moss);
  b += tag('HTTP + WebSocket', 210, 190);
  b += tag('HTTP + WebSocket', 630, 190);
  b += node(624, 264, 186, 112, 'Postgres', ['Via Prisma', 'Accounts, coins,', 'homes, friends'], '#40679a');
  b += node(30, 300, 180, 116, 'tools/', ['Draws sprites,', 'maps and sound', 'at build time'], C.coral);
  b += tag('generated assets', 320, 434);
  b += text('shared/ holds the protocol, timer and pathfinding used by both sides', 420, 468, 1.5, C.plum, { anchor: 'middle' });
  return svg(840, 506, 'Architecture: two browser clients talk to the game server over HTTP and WebSocket, exchange voice and video peer to peer, and the server stores accounts in Postgres through Prisma', b);
}

// ---------- divider ----------
function divider() {
  let b = '';
  for (let x = 0; x < 840; x += 20) b += rect(x + 4, 22, 10, 4, C.coral, 'opacity="0.55"');
  b += `<g>${bob(book(0, 3, 2), 3, 0.8)}<animateTransform attributeName="transform" type="translate" values="0 0;808 0;0 0" dur="24s" repeatCount="indefinite"/></g>`;
  return svg(840, 40, '', b);
}

const out = (name, content) => writeFileSync(here(`./${name}`), content);
out('banner-dark.svg', banner(true));
out('banner-light.svg', banner(false));
CARDS.forEach((c, i) => out(`card-${c[0]}.svg`, card(c, i)));
out('stack.svg', stack());
out('architecture.svg', architecture());
out('divider.svg', divider());
