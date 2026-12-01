// Generates one 64x64 app-icon style SVG logo per project.
// Usage: node scripts/gen-logos.mjs assets/logos
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2];
mkdirSync(out, { recursive: true });

const icon = (from, to, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect width="64" height="64" rx="15" fill="url(#bg)"/>
<rect width="64" height="64" rx="15" fill="url(#sheen)"/>
${body}
</svg>
`;

// CODEMOTION: a photo rebuilt from coloured squares, two still flying in
const mosaic = (() => {
  const hex = (h, s, l) => {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
    return '#' + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('');
  };
  let s = '';
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
    if ((r === 0 && c === 5) || (r === 0 && c === 4) || (r === 1 && c === 5)) continue;
    if ((r === 5 && c === 0) || (r === 0 && c === 0)) continue;
    const t = (r + c) / 10, d = Math.hypot(r - 2.5, c - 2.5);
    s += `<rect x="${11 + c * 7}" y="${11 + r * 7}" width="6" height="6" rx="1.2" fill="${hex(330 - t * 150, 85, 62 - d * 4)}"/>`;
  }
  s += `<rect x="47" y="6" width="6" height="6" rx="1.2" fill="${hex(205, 85, 62)}" transform="rotate(18 50 9)"/>`;
  s += `<rect x="55" y="15" width="4.5" height="4.5" rx="1" fill="${hex(190, 85, 66)}" opacity=".85" transform="rotate(-14 57 17)"/>`;
  return s;
})();

// Living ASCII Portrait: a head and shoulders drawn with characters
const ascii = (() => {
  const chars = '@#%W$@#*+=@%#M@$#%*';
  let rows = '';
  for (let i = 0; i < 9; i++) {
    const line = Array.from({ length: 12 }, (_, j) => chars[(i * 5 + j * 3) % chars.length]).join('');
    rows += `<text x="9" y="${15 + i * 5.6}" opacity="${(0.65 + (i % 3) * 0.15).toFixed(2)}">${line}</text>`;
  }
  return `<clipPath id="who"><circle cx="32" cy="24" r="11.5"/><path d="M11 60c0-12 9.5-19.5 21-19.5S53 48 53 60z"/></clipPath>
<g clip-path="url(#who)" font-family="Consolas,'DejaVu Sans Mono',Menlo,monospace" font-size="7" font-weight="700" fill="#431407" letter-spacing=".3">${rows}</g>`;
})();

const logos = {
  // TripMate AI: map pin with a flight path and an AI sparkle
  'tripmate-ai': icon('#38bdf8', '#4f46e5', `
<path d="M10 52c9-7 18-9 27-6" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2.5 3" stroke-linecap="round" opacity=".7"/>
<ellipse cx="30" cy="51" rx="8" ry="2.2" fill="#0b1b4d" opacity=".3"/>
<path fill="#fff" fill-rule="evenodd" d="M30 11c-7.9 0-14.2 6.2-14.2 13.9C15.8 35.3 30 50 30 50s14.2-14.7 14.2-25.1C44.2 17.2 37.9 11 30 11zm0 8.6a5.4 5.4 0 1 0 0 10.8 5.4 5.4 0 1 0 0-10.8z"/>
<path fill="#fde68a" d="M48 8l1.8 4.9L54.7 14.7l-4.9 1.8L48 21.4l-1.8-4.9-4.9-1.8 4.9-1.8z"/>
<path fill="#fde68a" opacity=".85" d="M53 24l.9 2.4 2.4.9-2.4.9L53 30.6l-.9-2.4-2.4-.9 2.4-.9z"/>`),

  // Indoor Academy: cricket bat and ball
  'indoor-academy': icon('#22c55e', '#166534', `
<g transform="rotate(38 30 32)">
<rect x="27.5" y="7" width="5" height="15" rx="2.5" fill="#fef3c7"/>
<rect x="27.5" y="9" width="5" height="2" fill="#92400e" opacity=".5"/><rect x="27.5" y="13" width="5" height="2" fill="#92400e" opacity=".5"/><rect x="27.5" y="17" width="5" height="2" fill="#92400e" opacity=".5"/>
<rect x="24" y="21" width="12" height="32" rx="5.5" fill="#fde68a"/>
<rect x="30" y="23" width="4" height="27" rx="2" fill="#f59e0b" opacity=".45"/>
</g>
<circle cx="46.5" cy="47.5" r="8.5" fill="#ef4444"/>
<path d="M39.8 43.3c4.3 1.8 9.2 6.7 11 11" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="1.8 1.5"/>
<circle cx="43.8" cy="44.3" r="2" fill="#fff" opacity=".45"/>`),

  // MY JARVIS: a listening ring with a voice wave inside
  'my-jarvis': icon('#0b1120', '#1e3a8a', `
<circle cx="32" cy="32" r="21" fill="none" stroke="#22d3ee" stroke-width="2.5" opacity=".95"/>
<circle cx="32" cy="32" r="15.5" fill="#22d3ee" fill-opacity=".08" stroke="#22d3ee" stroke-width="1.2" opacity=".55"/>
<path d="M32 9.5v3M32 51.5v3M9.5 32h3M51.5 32h3" stroke="#67e8f9" stroke-width="2" stroke-linecap="round" opacity=".7"/>
<g fill="#a5f3fc"><rect x="21" y="28" width="3" height="8" rx="1.5"/><rect x="26" y="24" width="3" height="16" rx="1.5"/><rect x="30.5" y="20.5" width="3" height="23" rx="1.5"/><rect x="35" y="24" width="3" height="16" rx="1.5"/><rect x="40" y="28" width="3" height="8" rx="1.5"/></g>`),

  // MailPilot: envelope with a schedule clock
  'mailpilot-app': icon('#fb923c', '#e11d48', `
<rect x="9" y="17" width="35" height="26" rx="4.5" fill="#fff"/>
<path d="M11 20l15.5 12L42 20" fill="none" stroke="#fb7185" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="46" cy="44" r="11" fill="#9f1239" stroke="#fff" stroke-width="2.6"/>
<path d="M46 37.5V44l4.5 3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`),

  // Quirex: a house with a door and window
  quirex: icon('#c084fc', '#7e22ce', `
<path fill="#fff" d="M32 12.5L10.5 31H16v18.5h32V31h5.5z"/>
<rect x="40" y="15" width="5" height="9" rx="1" fill="#fff"/>
<rect x="27.5" y="36" width="9" height="13.5" rx="1.5" fill="#7e22ce"/>
<circle cx="34.3" cy="43" r="1" fill="#f0abfc"/>
<rect x="20" y="34" width="5" height="5" rx="1" fill="#a855f7"/>
<rect x="39" y="34" width="5" height="5" rx="1" fill="#a855f7"/>`),

  codemotion: icon('#18181b', '#3f3f46', mosaic),

  // Collaborative Code Editor: code brackets with two live cursors
  'collaborative-code-editor': icon('#2dd4bf', '#0f766e', `
<path d="M23 21L12 32l11 11M41 21l11 11-11 11" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M35.5 17l-7 30" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/>
<path d="M44 44v12l3.2-3.1 2.4 5 2.3-1.1-2.4-4.9h4.5z" fill="#fde047" stroke="#134e4a" stroke-width="1" stroke-linejoin="round"/>
<path d="M9 7v10l2.7-2.6 2 4.2 1.9-.9-2-4.1h3.8z" fill="#f9a8d4" stroke="#134e4a" stroke-width="1" stroke-linejoin="round"/>`),

  // TradingView MCP Server: candlesticks with a connector plug
  tradingview: icon('#1e293b', '#0f172a', `
<path d="M10 49h44" stroke="#475569" stroke-width="1.5"/>
<path d="M19 17v28M31 22v24M43 11v26" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>
<rect x="15.5" y="24" width="7" height="15" rx="1.5" fill="#22c55e"/>
<rect x="27.5" y="27" width="7" height="13" rx="1.5" fill="#ef4444"/>
<rect x="39.5" y="15" width="7" height="16" rx="1.5" fill="#22c55e"/>
<path d="M12 36c8-3 14-14 20-12s8 4 21-13" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>
<g transform="translate(46 47)"><circle r="8" fill="#38bdf8"/><path d="M-3-5v3M3-5v3M-4.5-2h9v2.5a4.5 4.5 0 0 1-9 0zM0 4.5V7" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`),

  'living-ascii-portrait': icon('#fcd34d', '#ea580c', ascii),

  // codesoft: a terminal window with a prompt
  codesoft: icon('#60a5fa', '#1d4ed8', `
<rect x="9" y="14" width="46" height="37" rx="5.5" fill="#fff"/>
<path d="M9 19.5a5.5 5.5 0 0 1 5.5-5.5h35a5.5 5.5 0 0 1 5.5 5.5V23H9z" fill="#dbeafe"/>
<circle cx="15" cy="18.6" r="1.7" fill="#f87171"/><circle cx="20.5" cy="18.6" r="1.7" fill="#fbbf24"/><circle cx="26" cy="18.6" r="1.7" fill="#34d399"/>
<path d="M17 30l7 5.5-7 5.5" fill="none" stroke="#1d4ed8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M28 42h11" stroke="#1d4ed8" stroke-width="3.4" stroke-linecap="round"/>`),
};

for (const [name, svg] of Object.entries(logos)) writeFileSync(join(out, `${name}.svg`), svg);
console.log(`wrote ${Object.keys(logos).length} logos to ${out}`);
