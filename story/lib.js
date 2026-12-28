const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const F = __dirname + '/../node_modules/@fontsource/poppins/files/poppins-latin-';
GlobalFonts.registerFromPath(F + '600-normal.woff2', 'P6');
GlobalFonts.registerFromPath(F + '700-normal.woff2', 'P7');
GlobalFonts.registerFromPath(F + '900-normal.woff2', 'P8');
const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
const { sin, cos, abs, max, min, pow, floor, sqrt, exp } = Math;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const pr = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  out: x => 1 - pow(1 - x, 3), in: x => x * x * x, io: x => x < .5 ? 4 * x * x * x : 1 - pow(-2 * x + 2, 3) / 2,
  back: x => 1 + 2.70158 * pow(x - 1, 3) + 1.70158 * pow(x - 1, 2), expo: x => x >= 1 ? 1 : 1 - pow(2, -10 * x),
  elastic: x => x <= 0 ? 0 : x >= 1 ? 1 : pow(2, -10 * x) * sin((x * 10 - .75) * TAU / 3) + 1,
};
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + [0, 1, 2].map(i => Math.round(lerp(x[i], y[i], clamp(t))).toString(16).padStart(2, '0')).join(''); };
const circ = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fill(); };
const ell = (c, x, y, rx, ry, rot, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, max(0, rx), max(0, ry), rot, 0, TAU); c.fill(); };
const ring = (c, x, y, r, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.stroke(); };
const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
function glow(c, x, y, r, col, a = 1, op = 'lighter') {
  if (r <= 0 || a <= 0) return; c.save(); c.globalCompositeOperation = op;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(.35, rgba(col, a * .42)); g.addColorStop(.7, rgba(col, a * .1)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}
function halo(c, x, y, r, col, n = 3, step = .28, a = .14, t = 0) { for (let i = n; i > 0; i--) circ(c, x, y, r * (1 + i * step + .03 * sin(t * 3 + i)), rgba(col, a * (1 - (i - 1) / (n + .5)))); }
function vgrad(c, stops, y0 = 0, y1 = H) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s)); return g; }
const bg = (c, ...s) => { c.fillStyle = vgrad(c, s); c.fillRect(-300, -300, W + 600, H + 600); };
function smooth(c, p, closed = true, k = 1) {
  const n = p.length, g = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  c.beginPath(); c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6 * k, b[1] + (d[1] - a[1]) / 6 * k, d[0] - (e[0] - b[0]) / 6 * k, d[1] - (e[1] - b[1]) / 6 * k, d[0], d[1]); }
  if (closed) c.closePath();
}
function blob(c, x, y, r, amp, n, ph, f, sy = 1) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * (1 + amp * (sin(a * 3 + ph) + .6 * sin(a * 5 - ph * 1.3) + .4 * sin(a * 2 + ph * .7))); p.push([x + cos(a) * q, y + sin(a) * q * sy]); } smooth(c, p); c.fillStyle = f; c.fill(); }
function star4(c, x, y, r, f, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = f; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 2; c.lineTo(cos(a) * r, sin(a) * r); c.quadraticCurveTo(0, 0, cos(a + PI / 2) * r, sin(a + PI / 2) * r); } c.fill(); c.restore(); }
function text(c, s, x, y, size, o = {}) { c.save(); c.font = `${size}px ${o.f || 'P7'}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.globalAlpha *= o.a ?? 1; c.translate(x, y); if (o.rot) c.rotate(o.rot); const k = o.k ?? 1; c.scale(k, k); if (o.sp) c.letterSpacing = o.sp + 'px'; if (o.st) { c.lineJoin = 'round'; c.strokeStyle = o.st; c.lineWidth = o.sw || size * .22; if (o.sh) { c.strokeText(s, 0, o.sh); } c.strokeText(s, 0, 0); } c.fillStyle = o.c || '#fff'; c.fillText(s, 0, 0); c.restore(); }
module.exports = { createCanvas, W, H, PI, TAU, clamp, lerp, pr, E, rng, rgba, mix, circ, ell, ring, rr, glow, halo, vgrad, bg, smooth, blob, star4, text, sin, cos, abs, max, min, pow, floor, sqrt, exp };
