(() => {
'use strict';
// ───────────────────────────── data ─────────────────────────────
const D = window.DATA;
const N = D.months.length;
const T = D.techs;
const FAM = D.families;
const byKey = Object.fromEntries(T.map(t => [t.key, t]));
const famColor = Object.fromEntries(FAM.map(f => [f.name, f.color]));
const C = { ink: '#0F172A', ink2: '#334155', mute: '#64748B', grid: '#E2DFD7', bg: '#FAF9F6', other: '#D8D4C9' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const sum = a => a.reduce((s, v) => s + v, 0);
const avg = a => sum(a) / a.length;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmtMonth = i => MON[+D.months[i].slice(5) - 1] + ' ' + D.months[i].slice(0, 4);
const fmtMonthShort = i => MON[+D.months[i].slice(5) - 1] + ' ’' + D.months[i].slice(2, 4);
const pct = (v, d = 1) => v.toFixed(d) + '%';
const yearIdx = Y => (Y - 2019) * 12 - 5;            // index of January of year Y (months[0] = Jun 2019)
const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];

T.forEach(t => {
  let p = 0;
  t.share.forEach((v, i) => { if (v > t.share[p]) p = i; });
  t.peakIdx = p; t.peak = t.share[p]; t.mean = avg(t.share);
});
// rank of every modality at every month (1 = largest share)
const RANKM = D.months.map((_, i) => T.slice().sort((a, b) => b.share[i] - a.share[i]).map(t => t.key));
T.forEach(t => { t.rm = RANKM.map(r => r.indexOf(t.key) + 1); });

// fixed lanes: grouped by family, sorted by peak date inside each family
const LANES = FAM.flatMap(f => T.filter(t => t.family === f.name).sort((a, b) => a.peakIdx - b.peakIdx));

// quarterly snapshots (mean of the monthly shares inside the quarter)
const Q = [];
D.months.forEach((mo, i) => {
  const y = +mo.slice(0, 4), q = Math.floor((+mo.slice(5) - 1) / 3) + 1, id = y + 'Q' + q;
  if (!Q.length || Q[Q.length - 1].id !== id) Q.push({ id, y, q, idx: [] });
  Q[Q.length - 1].idx.push(i);
});
Q.shift();                                            // 2019 Q2 holds June only
const NQ = Q.length;
const qLabel = j => `Q${Q[j].q} ${Q[j].y}`;
T.forEach(t => { t.q = Q.map(o => avg(o.idx.map(i => t.share[i]))); });
const RANKQ = Q.map((_, j) => T.slice().sort((a, b) => b.q[j] - a.q[j]).map(t => t.key));
T.forEach(t => { t.rq = RANKQ.map(r => r.indexOf(t.key) + 1); });

// ───────────────────────────── helpers ─────────────────────────────
const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, parent, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
function mk(host, W, H) { return el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H }, host); }
function txt(parent, x, y, s, o = {}) {
  const a = {
    x, y, 'font-size': o.size || 11, 'text-anchor': o.anchor || 'start', 'dominant-baseline': o.base || 'central',
    fill: o.fill || C.ink2, 'font-weight': o.weight || 400,
  };
  if (o.halo) { a['paint-order'] = 'stroke'; a.stroke = o.haloColor || C.bg; a['stroke-width'] = o.haloW || 3.5; a['stroke-linejoin'] = 'round'; }
  if (o.rot != null) a.transform = `rotate(${o.rot} ${x} ${y})`;
  if (o.k) a['data-k'] = o.k;
  const t = el('text', a, parent);
  if (Array.isArray(s)) s.forEach(([str, at]) => el('tspan', at || {}, t, str)); else t.textContent = s;
  return t;
}
const line = (parent, x1, y1, x2, y2, o = {}) => el('line', { x1, y1, x2, y2, stroke: o.stroke || C.grid, 'stroke-width': o.w || 1, 'stroke-dasharray': o.dash, opacity: o.opacity }, parent);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = rgb(h); return 0.299 * r + 0.587 * g + 0.114 * b; };
const onFill = h => (lum(h) < 146 ? '#FFFFFF' : '#141414');
const edgeOf = t => mix(famColor[t.family], '#000000', 0.28);       // outline so pale shades hold against the page
function spread(ys, gap) {
  const order = ys.map((_, i) => i).sort((a, b) => ys[a] - ys[b]);
  const out = ys.slice();
  for (let n = 1; n < order.length; n++) if (out[order[n]] - out[order[n - 1]] < gap) out[order[n]] = out[order[n - 1]] + gap;
  return out;
}
// keeps direct labels from landing on each other (text width is estimated from its length)
function placer() {
  const boxes = [];
  const box = (x, y, s, size, anchor) => {
    const w = s.length * size * 0.56 + 6, x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return [x0, y - size * 0.62, x0 + w, y + size * 0.62];
  };
  const free = b => !boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  return {
    add(x, y, s, size, anchor) { boxes.push(box(x, y, s, size, anchor)); },
    tryAdd(x, y, s, size, anchor) { const b = box(x, y, s, size, anchor); if (!free(b)) return false; boxes.push(b); return true; },
  };
}
const poly = (xs, tops, bots) => 'M' + xs.map((x, i) => `${x.toFixed(1)},${tops[i].toFixed(1)}`).join('L')
  + 'L' + xs.map((x, i) => `${x.toFixed(1)},${bots[i].toFixed(1)}`).reverse().join('L') + 'Z';
const path = (xs, ys) => 'M' + xs.map((x, i) => `${x.toFixed(1)},${ys[i].toFixed(1)}`).join('L');

const tip = document.getElementById('tip');
function showTip(e, html) {
  tip.innerHTML = html; tip.style.display = 'block';
  const r = tip.getBoundingClientRect();
  let x = e.clientX + 14, y = e.clientY + 14;
  if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14;
  if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
const hideTip = () => { tip.style.display = 'none'; };
const sw = c => `<i style="background:${c}"></i>`;
function pt(svg, e) {
  const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
  return [(e.clientX - r.left) / r.width * vb.width, (e.clientY - r.top) / r.height * vb.height];
}
function setHL(svg, k) {
  svg.classList.toggle('hl', !!k);
  svg.querySelectorAll('[data-k]').forEach(n => n.classList.toggle('on', n.dataset.k === k));
}
function bindHL(svg) {
  svg.addEventListener('mouseover', e => { const t = e.target.closest('[data-k]'); setHL(svg, t ? t.dataset.k : null); });
  svg.addEventListener('mouseleave', () => setHL(svg, null));
}
// crosshair + tooltip for charts whose x axis is the monthly index
function monthHover(svg, x0, pw, y0, y1, fn) {
  const cross = line(svg, 0, y0, 0, y1, { stroke: C.ink, opacity: 0.45 });
  cross.setAttribute('visibility', 'hidden'); cross.setAttribute('pointer-events', 'none');
  svg.addEventListener('mousemove', e => {
    const [px, py] = pt(svg, e);
    const i = Math.round((px - x0) / pw * (N - 1));
    if (i < 0 || i >= N || py < y0 - 12 || py > y1 + 12) { cross.setAttribute('visibility', 'hidden'); hideTip(); return; }
    const x = x0 + i / (N - 1) * pw;
    cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('visibility', 'visible');
    const html = fn(i, px, py, e);
    if (html) showTip(e, html); else hideTip();
  });
  svg.addEventListener('mouseleave', () => { cross.setAttribute('visibility', 'hidden'); hideTip(); });
}
// tooltip for the quarterly charts: nearest quarter under the pointer, entity from the hovered mark
function quarterHover(svg, X) {
  svg.addEventListener('mousemove', e => {
    const hit = e.target.closest('[data-k]');
    if (!hit) { hideTip(); return; }
    const [px] = pt(svg, e);
    const j = clamp(Math.round((px - X(0)) / (X(NQ - 1) - X(0)) * (NQ - 1)), 0, NQ - 1);
    const k = hit.dataset.k;
    if (k === '_other') {
      const top = sum(RANKQ[j].slice(0, 8).map(q => byKey[q].q[j]));
      showTip(e, `<b>The other 18 modalities</b><br><span class="m">${qLabel(j)}</span><br>${pct(100 - top)} of voices combined`);
      return;
    }
    const t = byKey[k];
    showTip(e, `${sw(t.color)}<b>${t.label}</b><br><span class="m">${qLabel(j)} · ${t.family}</span><br>rank ${t.rq[j]} of ${T.length} · ${pct(t.q[j])} of voices`);
  });
  svg.addEventListener('mouseleave', hideTip);
}
function legend(host, items) {
  const d = document.createElement('div'); d.className = 'legend';
  d.innerHTML = items.map(([c, label]) => `<span>${sw(c)}${label}</span>`).join('');
  host.appendChild(d);
}
function techLegend(host, techs) {
  const d = document.createElement('div'); d.className = 'legend';
  d.innerHTML = FAM.map(f => {
    const ms = techs.filter(t => t.family === f.name);
    return ms.length ? `<div class="row"><span class="fam">${f.name}</span>${ms.map(t => `<span>${sw(t.color)}${t.short}</span>`).join('')}</div>` : '';
  }).join('');
  host.appendChild(d);
}
function yearTicks(svg, xOf, yTop, yBot, o = {}) {
  YEARS.forEach(Y => {
    const x = xOf(yearIdx(Y) - 0.5);
    if (o.grid) line(svg, x, yTop, x, yBot, { stroke: C.grid });
    line(svg, x, yBot, x, yBot + 6, { stroke: C.ink2 });
    txt(svg, x, yBot + 17, String(Y), { anchor: 'middle', size: 11, fill: C.ink2 });
    if (o.top) txt(svg, x, yTop - 10, String(Y), { anchor: 'middle', size: 11, fill: C.ink2 });
  });
}
function quarterTicks(svg, X, y) {
  Q.forEach((o, j) => {
    const major = o.q === 1;
    line(svg, X(j), y, X(j), y + (major ? 7 : 4), { stroke: major ? C.ink2 : '#B6B2A8' });
    if (major) txt(svg, X(j), y + 18, String(o.y), { anchor: 'middle', size: 11, fill: C.ink2 });
  });
  txt(svg, X(0), y + 18, 'Q3 ’19', { anchor: 'middle', size: 10, fill: C.mute });
  txt(svg, X(NQ - 1), y + 18, 'Q3 ’26', { anchor: 'middle', size: 10, fill: C.mute });
}
// consecutive runs of quarters in which a modality is inside the top K
function runsTopK(t, K) {
  const out = [];
  let j = 0;
  while (j < NQ) {
    if (t.rq[j] > K) { j++; continue; }
    const a = j;
    while (j < NQ && t.rq[j] <= K) j++;
    out.push([a, j - 1]);
  }
  return out;
}

// ───────────────────────────── 1 · ribbon ─────────────────────────────
function drawRibbon(plot, leg) {
  const W = 1180, H = 664, m = { l: 168, r: 160, t: 30, b: 40 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
  const K = 8, gap = 3, cw = 12, s = (ph - gap * K) / 100, place = placer();
  legend(leg, FAM.map(f => [f.color, f.name]));
  const svg = mk(plot, W, H);
  const X = j => m.l + j / (NQ - 1) * pw;
  const cols = Q.map((_, j) => {
    let y = m.t; const ns = [];
    RANKQ[j].slice(0, K).forEach((k, r) => { const v = byKey[k].q[j]; ns.push({ k, r: r + 1, v, y0: y, y1: y + v * s }); y += v * s + gap; });
    const rest = 100 - sum(ns.map(n => n.v));
    ns.push({ k: '_other', r: 0, v: rest, y0: y, y1: y + rest * s });
    return ns;
  });
  const fill = k => (k === '_other' ? C.other : byKey[k].color);
  const gR = el('g', {}, svg), gC = el('g', {}, svg), gL = el('g', { 'pointer-events': 'none' }, svg);

  const ribs = [];
  for (let j = 0; j < NQ - 1; j++) for (const a of cols[j]) { const b = cols[j + 1].find(n => n.k === a.k); if (b) ribs.push({ a, b, j }); }
  const weight = r => (r.a.k === '_other' ? 1e9 : r.a.v + r.b.v);
  ribs.sort((p, q) => weight(q) - weight(p));           // thin ribbons drawn last, so they stay visible at crossings
  for (const { a, b, j } of ribs) {
    const x0 = X(j) + cw / 2, x1 = X(j + 1) - cw / 2, xm = (x0 + x1) / 2;
    el('path', {
      d: `M${x0},${a.y0}C${xm},${a.y0} ${xm},${b.y0} ${x1},${b.y0}L${x1},${b.y1}C${xm},${b.y1} ${xm},${a.y1} ${x0},${a.y1}Z`,
      fill: fill(a.k), 'fill-opacity': a.k === '_other' ? 0.5 : 0.8, stroke: C.bg, 'stroke-width': 0.8, 'data-k': a.k,
    }, gR);
  }
  cols.forEach((ns, j) => ns.forEach(n => el('rect', {
    x: X(j) - cw / 2, y: n.y0, width: cw, height: Math.max(0.5, n.y1 - n.y0), fill: fill(n.k),
    stroke: n.k === '_other' ? 'none' : edgeOf(byKey[n.k]), 'stroke-width': 0.5, 'data-k': n.k,
  }, gC)));

  // labels at both edges
  const edge = (j, side) => {
    const ns = cols[j], ys = spread(ns.map(n => (n.y0 + n.y1) / 2), 14);
    ns.forEach((n, i) => {
      const name = n.k === '_other' ? `${T.length - K} others` : byKey[n.k].short;
      const parts = [[name, { 'font-weight': 600, fill: C.ink }], [n.v.toFixed(1) + '%', { dx: 7, fill: C.mute }]];
      txt(gL, X(j) + side * (cw / 2 + 9), ys[i], parts, { anchor: side < 0 ? 'end' : 'start', size: 11.5 });
    });
  };
  edge(0, -1); edge(NQ - 1, 1);
  txt(gL, X(0) - cw / 2 - 9, m.t - 14, 'Rank 1 at top', { anchor: 'end', size: 10.5, fill: C.mute });
  txt(gL, X(NQ - 1) + cw / 2 + 9, m.t - 14, 'Thickness = share', { size: 10.5, fill: C.mute });

  // one label inside each run of top-8 membership
  const node = (t, j) => cols[j].find(n => n.k === t.key);
  const th = (t, j) => { const n = node(t, j); return n.y1 - n.y0; };
  // long level stretches get a label inside the ribbon; short stays get a haloed one where there is room
  const loose = [];
  T.forEach(t => runsTopK(t, K).forEach(([a, b]) => {
    let best = null;
    for (let j = a + 1; j <= b - 1; j++) {
      if (t.rq[j - 1] !== t.rq[j] || t.rq[j + 1] !== t.rq[j]) continue;
      if ((a === 0 && j < 7) || (b === NQ - 1 && j > NQ - 8)) continue;
      const h = Math.min(th(t, j - 1), th(t, j), th(t, j + 1));
      if (h >= 15 && (!best || h > best.h)) best = { j, h };
    }
    if (!best) { if (a > 0 && b < NQ - 1) loose.push({ t, a, b }); return; }
    const n = node(t, best.j), y = (n.y0 + n.y1) / 2, size = best.h >= 28 ? 12.5 : 11;
    txt(gL, X(best.j), y, t.short, { anchor: 'middle', size, weight: 600, fill: onFill(mix(C.bg, t.color, 0.8)) });
    place.add(X(best.j), y, t.short, size, 'middle');
  }));
  loose.forEach(({ t, a, b }) => {
    const js = [];
    for (let j = a; j <= b; j++) js.push(j);
    js.sort((p, q) => th(t, q) - th(t, p));
    for (const j of js) {
      if (th(t, j) < 11) break;
      const n = node(t, j), y = (n.y0 + n.y1) / 2;
      if (!place.tryAdd(X(j), y, t.short, 10.5, 'middle')) continue;
      txt(gL, X(j), y, t.short, { anchor: 'middle', size: 10.5, weight: 600, fill: C.ink, halo: true, haloW: 3 });
      break;
    }
  });

  quarterTicks(svg, X, H - m.b + 4);
  bindHL(svg); quarterHover(svg, X);
}

// ───────────────────────────── 2 · spindle ─────────────────────────────
function drawSpindle(plot) {
  const W = 1180, m = { l: 156, r: 168, t: 30, b: 86 }, pw = W - m.l - m.r, s = 2.4, pad = 10, famH = 30;
  let y = m.t; const lanes = [], heads = []; let prev = null;
  LANES.forEach(t => {
    if (t.family !== prev) { y += famH; heads.push({ name: t.family, y: y - 13 }); prev = t.family; }
    const h = Math.max(t.peak * s, 6);
    lanes.push({ t, yc: y + h / 2, h });
    y += h + pad;
  });
  const yEnd = y, H = yEnd + m.b;
  const svg = mk(plot, W, H);
  const mx = i => m.l + i / (N - 1) * pw;
  yearTicks(svg, mx, m.t + 6, yEnd, { grid: true, top: true });
  heads.forEach(h => {
    el('rect', { x: 0, y: h.y - 6, width: 11, height: 11, fill: famColor[h.name] }, svg);
    txt(svg, 17, h.y, h.name, { size: 12, weight: 700, fill: C.ink, halo: true });
    txt(svg, W - m.r + 12, h.y, 'peak share · month', { size: 10, fill: C.mute });
  });
  const xs = D.months.map((_, i) => mx(i));
  lanes.forEach(({ t, yc, h }) => {
    line(svg, m.l, yc, m.l + pw, yc, { stroke: '#D5D1C7', w: 0.75 });
    // draw the spindle only where there is a share to show, so months at zero stay an empty lane
    let d = '';
    for (let i = 0; i < N;) {
      if (t.share[i] < 0.05) { i++; continue; }
      const a = i;
      while (i < N && t.share[i] >= 0.05) i++;
      const idx = []; for (let n = Math.max(0, a - 1); n <= Math.min(N - 1, i); n++) idx.push(n);
      d += poly(idx.map(n => xs[n]), idx.map(n => yc - t.share[n] * s / 2), idx.map(n => yc + t.share[n] * s / 2));
    }
    el('path', { d, fill: t.color, stroke: edgeOf(t), 'stroke-width': 0.8, 'stroke-linejoin': 'round', 'data-k': t.key }, svg);
    const px = mx(t.peakIdx);
    if (t.peak < 4) el('circle', { cx: px, cy: yc - h / 2 - 4, r: 2, fill: C.ink }, svg);      // a bar would swamp a hairline lane
    else line(svg, px, yc - h / 2 - 3, px, yc + h / 2 + 3, { stroke: C.ink, w: 1.1 });
    txt(svg, m.l - 10, yc, t.short, { anchor: 'end', size: 11.5, fill: C.ink, weight: 500 });
    txt(svg, W - m.r + 12, yc, [[pct(t.peak), { 'font-weight': 600, fill: C.ink }], [' · ' + fmtMonth(t.peakIdx), { fill: C.mute }]], { size: 11 });
  });
  // thickness key
  const ky = yEnd + 58;
  txt(svg, m.l, ky, 'Band thickness = share of voices, same scale in every lane:', { size: 11, fill: C.ink2 });
  let kx = m.l + 332;
  [2, 5, 10, 20].forEach(v => {
    el('rect', { x: kx, y: ky - v * s / 2, width: 26, height: v * s, fill: '#B9B4A7' }, svg);
    txt(svg, kx + 32, ky, v + '%', { size: 11, fill: C.ink2 });
    kx += 76;
  });
  txt(svg, kx + 10, ky, [['│', { fill: C.ink, 'font-weight': 700 }], [' or ', {}], ['●', { fill: C.ink }], [' marks each lane’s peak', {}]], { size: 11, fill: C.ink2 });
  monthHover(svg, m.l, pw, m.t + 6, yEnd, (i, px, py) => {
    let best = lanes[0];
    lanes.forEach(l => { if (Math.abs(py - l.yc) - l.h / 2 < Math.abs(py - best.yc) - best.h / 2) best = l; });
    const t = best.t; setHL(svg, t.key);
    return `${sw(t.color)}<b>${t.label}</b><br><span class="m">${fmtMonth(i)} · ${t.family}</span><br>${pct(t.share[i])} of voices · rank ${t.rm[i]} of ${T.length}<br><span class="m">${t.authors[i]} unique authors that month (unsmoothed)</span>`;
  });
  svg.addEventListener('mouseleave', () => setHL(svg, null));
}

// ───────────────────────────── 3a · share lines ─────────────────────────────
const TRIO = ['ifs', 'metta', 'jhanas'];
function drawLines(plot, leg) {
  const W = 1180, H = 470, m = { l: 46, r: 150, t: 26, b: 36 }, pw = W - m.l - m.r, ph = H - m.t - m.b, YM = 25;
  legend(leg, [...TRIO.map(k => [byKey[k].color, byKey[k].short]), ['#D3CFC5', 'the other 23 modalities (hover to identify)']]);
  const svg = mk(plot, W, H);
  const mx = i => m.l + i / (N - 1) * pw, yv = v => m.t + ph * (1 - v / YM);
  for (let v = 0; v <= YM; v += 5) {
    line(svg, m.l, yv(v), m.l + pw, yv(v), { stroke: v ? C.grid : C.ink2 });
    txt(svg, m.l - 8, yv(v), v + (v === YM ? '%' : ''), { anchor: 'end', size: 11, fill: C.mute });
  }
  yearTicks(svg, mx, m.t, m.t + ph);
  const xs = D.months.map((_, i) => mx(i));
  T.filter(t => !TRIO.includes(t.key)).forEach(t => {
    el('path', { d: path(xs, t.share.map(yv)), fill: 'none', stroke: '#D3CFC5', 'stroke-width': 1.1, 'stroke-linejoin': 'round', class: 'ghost', 'data-g': t.key }, svg);
  });
  const trio = TRIO.map(k => byKey[k]);
  // largest overall outside the trio: the first one and any that was largest for three months or more get a name
  [...new Set(RANKM.map(r => r[0]))].filter(k => !TRIO.includes(k)).forEach(k => {
    const t = byKey[k], tops = D.months.map((_, i) => i).filter(i => RANKM[i][0] === k);
    if (tops[0] !== 0 && tops.length < 3) return;
    el('path', { d: path(xs, t.share.map(yv)), fill: 'none', stroke: '#A29D90', 'stroke-width': 1.5, 'stroke-linejoin': 'round', 'pointer-events': 'none' }, svg);
    const i = tops[Math.min(1, tops.length - 1)], last = tops[tops.length - 1];
    txt(svg, mx(i) + 5, yv(t.share[i]) - 10, `${t.short} largest ${tops.length === 1 ? 'in' : 'until'} ${fmtMonth(last)}`, { size: 10.5, fill: C.ink2, halo: true });
  });
  trio.forEach(t => el('path', { d: path(xs, t.share.map(yv)), fill: 'none', stroke: C.bg, 'stroke-width': 5, 'stroke-linejoin': 'round' }, svg));
  trio.forEach(t => el('path', { d: path(xs, t.share.map(yv)), fill: 'none', stroke: t.color, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg));
  // every crossing among the three
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) for (let i = 0; i < N - 1; i++) {
    const d0 = trio[a].share[i] - trio[b].share[i], d1 = trio[a].share[i + 1] - trio[b].share[i + 1];
    if (d0 * d1 >= 0) continue;
    const u = d0 / (d0 - d1), v = trio[a].share[i] + (trio[a].share[i + 1] - trio[a].share[i]) * u;
    el('circle', { cx: mx(i + u), cy: yv(v), r: 3.6, fill: C.bg, stroke: C.ink, 'stroke-width': 1.3 }, svg);
  }
  // peaks
  trio.forEach(t => {
    const x = mx(t.peakIdx), y = yv(t.peak);
    el('circle', { cx: x, cy: y, r: 3.2, fill: t.color, stroke: C.bg, 'stroke-width': 1.5 }, svg);
    txt(svg, x, y - 13, `${t.short} peaks at ${pct(t.peak)}, ${fmtMonth(t.peakIdx)}`, { anchor: 'middle', size: 11, fill: C.ink, halo: true });
  });
  // changes in which of the three is largest (lasting at least two months)
  const biggest = D.months.map((_, i) => trio.slice().sort((p, q) => q.share[i] - p.share[i])[0]);
  const changes = [];
  for (let i = 1; i < N - 1; i++) if (biggest[i] !== biggest[i - 1] && biggest[i + 1] === biggest[i]) changes.push({ i, t: biggest[i] });
  const late = changes.filter(c => c.i > 12);
  if (late.length) {
    const xa = mx(avg(late.map(c => c.i)) - 0.5), ya = yv(avg(late.map(c => c.t.share[c.i])));
    line(svg, xa, yv(24.5), xa, ya - 8, { stroke: C.ink2, w: 0.9 });
    let since = late[0].i - 1;
    while (since > 0 && RANKM[since - 1][0] === 'ifs') since--;
    txt(svg, xa - 7, yv(24.1), `IFS is the largest from ${fmtMonth(since)}`, { anchor: 'end', size: 11, weight: 600, fill: C.ink, halo: true });
    txt(svg, xa - 7, yv(23.0), 'then ' + late.map(c => `${c.t.short} from ${fmtMonth(c.i)}`).join(', '), { anchor: 'end', size: 11, fill: C.ink, halo: true });
  }
  // end labels
  const ys = spread(trio.map(t => yv(t.share[N - 1])), 15);
  trio.forEach((t, n) => {
    el('circle', { cx: mx(N - 1), cy: yv(t.share[N - 1]), r: 3.6, fill: t.color, stroke: C.bg, 'stroke-width': 1.5 }, svg);
    txt(svg, mx(N - 1) + 10, ys[n], [[t.short, { 'font-weight': 600, fill: C.ink }], [pct(t.share[N - 1]), { dx: 7, fill: C.mute }]], { size: 12 });
  });
  txt(svg, mx(N - 1) + 10, m.t - 12, 'Aug 2026', { size: 10.5, fill: C.mute });
  let ghost = null;
  svg.addEventListener('mouseover', e => {
    if (ghost) { ghost.setAttribute('stroke', '#D3CFC5'); ghost.setAttribute('stroke-width', 1.1); ghost = null; }
    const g = e.target.closest('.ghost');
    if (g) { ghost = g; g.setAttribute('stroke', byKey[g.dataset.g].color); g.setAttribute('stroke-width', 2); }
  });
  monthHover(svg, m.l, pw, m.t, m.t + ph, i => {
    const rows = trio.slice().sort((p, q) => q.share[i] - p.share[i]);
    if (ghost) rows.push(byKey[ghost.dataset.g]);
    return `<b>${fmtMonth(i)}</b><table>` + rows.map(t => `<tr><td>${sw(t.color)}${t.short}</td><td class="n">${pct(t.share[i])}</td><td class="n m">rank ${t.rm[i]}</td></tr>`).join('') + '</table>';
  });
}

// ───────────────────────────── 3b · small multiples ─────────────────────────────
function drawMultiples(plot) {
  const W = 1180, cols = 4, cellW = W / cols, m = { l: 30, r: 26, t: 34, b: 20 }, pw = cellW - m.l - m.r, ph = 66, YM = 25;
  const rowH = m.t + ph + m.b + 6, famH = 28;
  const famRows = FAM.map(f => Math.ceil(LANES.filter(t => t.family === f.name).length / cols));
  const H = sum(famRows) * rowH + FAM.length * famH + 4;
  const svg = mk(plot, W, H);
  const panels = [];
  FAM.forEach((f, fi) => {
    const top = sum(famRows.slice(0, fi)) * rowH + fi * famH;
    el('rect', { x: 0, y: top + 6, width: 11, height: 11, fill: f.color }, svg);
    txt(svg, 17, top + 12, f.name, { size: 12, weight: 700, fill: C.ink });
    line(svg, 0, top + 24, W, top + 24, { stroke: C.grid });
    LANES.filter(t => t.family === f.name).forEach((t, n) => {
      const ci = n % cols, x0 = ci * cellW + m.l, y0 = top + famH + Math.floor(n / cols) * rowH + m.t;
      const mx = i => x0 + i / (N - 1) * pw, yv = v => y0 + ph * (1 - v / YM);
      txt(svg, x0, y0 - 21, t.short, { size: 11.5, weight: 600, fill: C.ink });
      [10, 20].forEach(v => {
        line(svg, x0, yv(v), x0 + pw, yv(v), { stroke: C.grid, w: 0.8 });
        if (ci === 0) txt(svg, x0 - 5, yv(v), v + '%', { anchor: 'end', size: 9, fill: C.mute });
      });
      const xs = D.months.map((_, i) => mx(i));
      el('path', { d: poly(xs, t.share.map(yv), t.share.map(() => yv(0))), fill: t.color, 'data-k': t.key }, svg);
      el('path', { d: path(xs, t.share.map(yv)), fill: 'none', stroke: edgeOf(t), 'stroke-width': 1.2, 'stroke-linejoin': 'round', 'data-k': t.key }, svg);
      line(svg, x0, yv(0), x0 + pw, yv(0), { stroke: C.ink2, w: 0.9 });
      YEARS.forEach(Y => {
        const x = mx(yearIdx(Y) - 0.5);
        line(svg, x, yv(0), x, yv(0) + 3, { stroke: C.ink2, w: 0.8 });
        txt(svg, x, yv(0) + 11, '’' + String(Y).slice(2), { anchor: 'middle', size: 9, fill: C.mute });
      });
      const px = mx(t.peakIdx), py = yv(t.peak);
      el('circle', { cx: px, cy: py, r: 2.3, fill: C.ink }, svg);
      const anchor = t.peakIdx < N * 0.3 ? 'start' : (t.peakIdx > N * 0.7 ? 'end' : 'middle');
      const peakLbl = txt(svg, px + (anchor === 'start' ? -2 : anchor === 'end' ? 2 : 0), Math.max(y0 - 1, py - 9), [[pct(t.peak), { 'font-weight': 600, fill: C.ink }], [' ' + fmtMonthShort(t.peakIdx), { fill: C.mute }]], { anchor, size: 10, halo: true, haloW: 2.5 });
      const cross = line(svg, 0, y0, 0, yv(0), { stroke: C.ink, opacity: 0.5 });
      cross.setAttribute('visibility', 'hidden');
      const val = txt(svg, x0 + pw, y0 - 21, '', { anchor: 'end', size: 11, weight: 600, fill: C.ink, halo: true });
      panels.push({ t, x0, y0, mx, cross, val, peakLbl });
    });
  });
  const clear = () => { panels.forEach(p => { p.cross.setAttribute('visibility', 'hidden'); p.val.textContent = ''; }); hideTip(); };
  svg.addEventListener('mousemove', e => {
    const [px, py] = pt(svg, e);
    const p = panels.find(q => px >= q.x0 - 6 && px <= q.x0 + pw + 6 && py >= q.y0 - 30 && py <= q.y0 + ph + 14);
    if (!p) { clear(); return; }
    const i = clamp(Math.round((px - p.x0) / pw * (N - 1)), 0, N - 1);
    panels.forEach(q => {
      q.cross.setAttribute('x1', q.mx(i)); q.cross.setAttribute('x2', q.mx(i)); q.cross.setAttribute('visibility', 'visible');
      q.val.textContent = pct(q.t.share[i]);
    });
    showTip(e, `${sw(p.t.color)}<b>${p.t.label}</b><br><span class="m">${fmtMonth(i)}</span><br>${pct(p.t.share[i])} of voices · rank ${p.t.rm[i]} of ${T.length}`);
  });
  svg.addEventListener('mouseleave', clear);
}

// ───────────────────────────── 4 · fixed-order stack ─────────────────────────────
function drawStack(plot, leg) {
  const W = 1180, H = 650, m = { l: 52, r: 178, t: 62, b: 36 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
  const famMean = f => sum(T.filter(t => t.family === f.name).map(t => t.mean));
  const famOrder = FAM.slice().sort((a, b) => famMean(b) - famMean(a));       // largest family on the baseline
  const order = famOrder.flatMap(f => T.filter(t => t.family === f.name).sort((a, b) => b.mean - a.mean));
  techLegend(leg, order);
  const svg = mk(plot, W, H);
  const mx = i => m.l + i / (N - 1) * pw, yv = v => m.t + ph * (1 - v / 100);
  const lo = {}, hi = {}, cum = new Array(N).fill(0);
  order.forEach(t => { lo[t.key] = cum.slice(); t.share.forEach((v, i) => { cum[i] += v; }); hi[t.key] = cum.slice(); });
  const xs = D.months.map((_, i) => mx(i));
  [0, 25, 50, 75, 100].forEach(v => txt(svg, m.l - 8, yv(v), v + (v === 100 ? '%' : ''), { anchor: 'end', size: 11, fill: C.mute }));
  order.forEach(t => el('path', { d: poly(xs, hi[t.key].map(yv), lo[t.key].map(yv)), fill: t.color, stroke: C.bg, 'stroke-width': 0.7, 'stroke-linejoin': 'round', 'data-k': t.key }, svg));
  const gL = el('g', { 'pointer-events': 'none' }, svg);
  [25, 50, 75].forEach(v => line(gL, m.l, yv(v), m.l + pw, yv(v), { stroke: '#FFFFFF', w: 0.8, opacity: 0.45, dash: '2 4' }));
  famOrder.forEach((f, fi) => {
    const ms = order.filter(t => t.family === f.name), first = ms[0], last = ms[ms.length - 1];
    if (fi < famOrder.length - 1) el('path', { d: path(xs, hi[last.key].map(yv)), fill: 'none', stroke: C.bg, 'stroke-width': 3 }, gL);
    const yb0 = yv(lo[first.key][N - 1]), yb1 = yv(hi[last.key][N - 1]), xb = m.l + pw + 9;
    line(gL, xb, yb1 + 3, xb, yb0 - 3, { stroke: f.color, w: 4 });
    const a = hi[last.key][0] - lo[first.key][0], b = hi[last.key][N - 1] - lo[first.key][N - 1];
    txt(gL, xb + 10, (yb0 + yb1) / 2 - 8, f.name, { size: 12, weight: 700, fill: C.ink });
    txt(gL, xb + 10, (yb0 + yb1) / 2 + 8, `${a.toFixed(0)}% → ${b.toFixed(0)}%`, { size: 11, fill: C.mute });
  });
  txt(gL, m.l + pw + 19, m.t - 12, 'Family share, Jun ’19 → Aug ’26', { size: 10, fill: C.mute });
  // direct labels where a band stays thick enough
  // (the label must fit a flat rectangle inside the band, so sloping bands do not clip it)
  const step = pw / (N - 1);
  order.forEach(t => {
    for (const size of [13, 11.5, 10]) {
      const half = Math.ceil((t.short.length * size * 0.56 / 2 + 4) / step);
      let best = null;
      for (let i = half + 1; i < N - half - 1; i++) {
        let top = Infinity, bot = -Infinity;
        for (let d = -half; d <= half; d++) { top = Math.min(top, hi[t.key][i + d]); bot = Math.max(bot, lo[t.key][i + d]); }
        if (!best || top - bot > best.free) best = { i, free: top - bot, mid: (top + bot) / 2 };
      }
      if (!best || best.free * ph / 100 < size * (size > 12 ? 2.2 : 1.35)) continue;
      txt(gL, mx(best.i), yv(best.mid), t.short, { anchor: 'middle', size, weight: 600, fill: onFill(t.color) });
      break;
    }
  });
  // strip naming the largest modality in each period
  const sy = m.t - 38, sh = 17, half = pw / (N - 1) / 2;
  txt(svg, m.l - 8, sy + sh / 2, 'Largest', { anchor: 'end', size: 10.5, fill: C.mute });
  const gStrip = el('g', {}, svg), gStripL = el('g', { 'pointer-events': 'none' }, svg);
  let a = 0;
  const runKeys = [];                                    // a modality back on the strip right after a one-off blip is not named twice
  for (let i = 1; i <= N; i++) {
    if (i < N && RANKM[i][0] === RANKM[a][0]) continue;
    const t = byKey[RANKM[a][0]], x0 = Math.max(m.l, mx(a) - half), x1 = Math.min(m.l + pw, mx(i - 1) + half);
    runKeys.push(t.key);
    el('rect', { x: x0, y: sy, width: x1 - x0, height: sh, fill: t.color, stroke: C.bg, 'stroke-width': 1, 'data-k': t.key }, gStrip);
    if (x1 - x0 > 60) txt(gStripL, (x0 + x1) / 2, sy + sh / 2 + 0.5, t.short, { anchor: 'middle', size: 10.5, weight: 600, fill: onFill(t.color) });
    else if (runKeys[runKeys.length - 3] !== t.key) {    // brief runs are named above the strip
      line(gStripL, (x0 + x1) / 2, sy - 5, (x0 + x1) / 2, sy - 1, { stroke: C.ink2, w: 0.9 });
      txt(gStripL, (x0 + x1) / 2, sy - 12, `${t.short}, ${i - a} mo`, { anchor: a === 0 ? 'start' : 'middle', size: 10, fill: C.ink2 });
    }
    a = i;
  }
  yearTicks(svg, mx, m.t, m.t + ph);
  line(svg, m.l, m.t + ph, m.l + pw, m.t + ph, { stroke: C.ink2 });
  bindHL(svg);
  monthHover(svg, m.l, pw, sy, m.t + ph, (i, px, py) => {
    const v = (m.t + ph - py) / ph * 100;
    const t = order.find(q => v >= lo[q.key][i] && v < hi[q.key][i]);
    const fams = famOrder.slice().reverse().map(f => `<tr><td>${sw(f.color)}${f.name}</td><td class="n">${pct(sum(T.filter(q => q.family === f.name).map(q => q.share[i])))}</td></tr>`).join('');
    const big = byKey[RANKM[i][0]];
    return `<b>${fmtMonth(i)}</b>` + (t ? `<br>${sw(t.color)}<b>${t.label}</b>: ${pct(t.share[i])} · rank ${t.rm[i]}` : '')
      + `<br><span class="m">Largest: ${big.short} (${pct(big.share[i])})</span><table style="margin-top:4px">${fams}</table>`;
  });
}

// ───────────────────────────── 5 · variable-width bump ─────────────────────────────
function drawBump(plot, leg) {
  const W = 1180, K = 8, rowH = 58, m = { l: 196, r: 158, t: 50, b: 82 }, pw = W - m.l - m.r, ph = rowH * (K + 1), H = m.t + ph + m.b, s = 1.85;
  legend(leg, FAM.map(f => [f.color, f.name]));
  const svg = mk(plot, W, H), place = placer();
  const X = j => m.l + j / (NQ - 1) * pw, Y = r => m.t + rowH * (Math.min(r, K + 1) - 0.5);
  el('rect', { x: m.l - 16, y: m.t + rowH * K, width: pw + 32, height: rowH, fill: '#F0EDE5' }, svg);
  txt(svg, 6, Y(K + 1), 'outside top 8', { size: 10.5, fill: C.mute });
  txt(svg, 6, m.t - 16, 'Rank', { size: 10.5, fill: C.mute });
  for (let r = 1; r <= K; r++) {
    line(svg, m.l - 16, Y(r), m.l + pw + 16, Y(r), { stroke: C.grid });
    txt(svg, 10, Y(r), String(r), { size: 13, weight: 700, fill: C.mute });
  }
  const band = P => {
    const top = [], bot = [];
    for (let i = 0; i < P.length - 1; i++) for (let n = 0; n <= 14; n++) {
      const u = n / 14, e = u * u * (3 - 2 * u), x = P[i].x + (P[i + 1].x - P[i].x) * u;
      const y = P[i].y + (P[i + 1].y - P[i].y) * e, w = P[i].w + (P[i + 1].w - P[i].w) * u;
      top.push(`${x.toFixed(1)},${(y - w / 2).toFixed(1)}`); bot.push(`${x.toFixed(1)},${(y + w / 2).toFixed(1)}`);
    }
    return 'M' + top.join('L') + 'L' + bot.reverse().join('L') + 'Z';
  };
  const shapes = [];
  T.forEach(t => runsTopK(t, K).forEach(([a, b]) => {
    const P = [];
    // tails keep the modality's real share as their width while it sits outside the top eight
    if (a > 0) P.push({ x: X(a - 1), y: Y(K + 1), w: Math.max(1.5, t.q[a - 1] * s) });
    for (let j = a; j <= b; j++) P.push({ x: X(j), y: Y(t.rq[j]), w: Math.max(1.5, t.q[j] * s) });
    if (b < NQ - 1) P.push({ x: X(b + 1), y: Y(K + 1), w: Math.max(1.5, t.q[b + 1] * s) });
    shapes.push({ t, a, b, P });
  }));
  shapes.sort((p, q) => q.t.mean - p.t.mean);
  const g = el('g', {}, svg), gL = el('g', { 'pointer-events': 'none' }, svg);
  shapes.forEach(sh => el('path', { d: band(sh.P), fill: sh.t.color, stroke: edgeOf(sh.t), 'stroke-width': 0.8, 'stroke-linejoin': 'round', 'data-k': sh.t.key }, g));
  const name = (t, j, side) => (side < 0
    ? [[t.short, { 'font-weight': 600, fill: C.ink }], [t.q[j].toFixed(1) + '%', { dx: 7, fill: C.mute }]]
    : [[t.short, { 'font-weight': 600, fill: C.ink }], [t.q[j].toFixed(1) + '%', { dx: 7, fill: C.mute }]]);
  T.forEach(t => {
    if (t.rq[0] <= K) txt(gL, X(0) - 14, Y(t.rq[0]), name(t, 0, -1), { anchor: 'end', size: 11.5 });
    if (t.rq[NQ - 1] <= K) txt(gL, X(NQ - 1) + 14, Y(t.rq[NQ - 1]), name(t, NQ - 1, 1), { size: 11.5 });
  });
  // changes at rank 1: a tick at the exact quarter, the label centred on it unless two changes are adjacent
  const shifts = [];
  for (let j = 1; j < NQ; j++) if (RANKQ[j][0] !== RANKQ[j - 1][0]) shifts.push(j);
  shifts.forEach((j, n) => {
    const t = byKey[RANKQ[j][0]], top = Y(1) - t.q[j] * s / 2, label = `${t.short} moves to rank 1 at ${t.q[j].toFixed(0)}%`;
    const nearNext = n + 1 < shifts.length && X(shifts[n + 1]) - X(j) < 150, nearPrev = n > 0 && X(j) - X(shifts[n - 1]) < 150;
    const anchor = nearNext ? 'end' : nearPrev ? 'start' : 'middle', ly = top - 13 - (nearPrev ? 14 : 0);
    line(gL, X(j), ly + (anchor === 'middle' ? 7 : -5), X(j), top - 2, { stroke: C.ink, w: 1 });
    txt(gL, X(j) + (anchor === 'end' ? -5 : anchor === 'start' ? 5 : 0), ly, label, { anchor, size: 11, fill: C.ink, weight: 600, halo: true });
    place.add(X(j), ly, label, 11, anchor);
  });
  // name each entry into the top eight where the name does not collide with another one
  shapes.filter(sh => sh.a > 0).sort((p, q) => (q.b - q.a) - (p.b - p.a)).forEach(sh => {
    const t = sh.t, opts = [];
    for (let j = sh.a; j <= Math.min(sh.b, sh.a + 2); j++) {
      const w = t.q[j] * s;
      opts.push([X(j) + 2, Y(t.rq[j]) - w / 2 - 8], [X(j) + 2, Y(t.rq[j]) + w / 2 + 9]);
    }
    for (const [x, y] of opts) {
      if (!place.tryAdd(x, y, t.short, 10.5, 'middle')) continue;
      txt(gL, x, y, t.short, { anchor: 'middle', size: 10.5, fill: C.ink, weight: 500, halo: true, haloW: 3 });
      break;
    }
  });
  const base = m.t + ph;
  quarterTicks(svg, X, base + 4);
  const ky = H - 26;
  txt(svg, m.l, ky, 'Line width = share of voices:', { size: 11, fill: C.ink2 });
  let kx = m.l + 172;
  [5, 10, 20].forEach(v => {
    el('rect', { x: kx, y: ky - v * s / 2, width: 34, height: v * s, fill: '#B9B4A7' }, svg);
    txt(svg, kx + 40, ky, v + '%', { size: 11, fill: C.ink2 });
    kx += 84;
  });
  txt(svg, kx + 8, ky, 'Tails run to and from the shaded strip when a modality enters or leaves the top eight.', { size: 11, fill: C.mute });
  bindHL(svg); quarterHover(svg, X);
}

// ───────────────────────────── 6 · lasagna ─────────────────────────────
// zero keeps the empty-cell colour; any share above zero starts at a visibly tinted step
const RAMP_ZERO = '#F5F2EA';
const RAMP = [[0, '#DCEBED'], [0.2, '#C2DDE2'], [0.45, '#8FC0CC'], [0.68, '#3F8AA3'], [0.86, '#1B6B85'], [1, '#0A3442']];
const RAMP_MAX = 24;
function ramp(v) {
  if (v < 0.05) return RAMP_ZERO;
  const u = Math.sqrt(clamp(v / RAMP_MAX, 0, 1));
  for (let n = 1; n < RAMP.length; n++) if (u <= RAMP[n][0]) return mix(RAMP[n - 1][1], RAMP[n][1], (u - RAMP[n - 1][0]) / (RAMP[n][0] - RAMP[n - 1][0]));
  return RAMP[RAMP.length - 1][1];
}
function laneRows(m, rh, rowGap, famH) {
  let y = m.t; const rows = [], heads = []; let prev = null;
  LANES.forEach(t => {
    if (t.family !== prev) { y += famH; heads.push({ name: t.family, y: y - 12 }); prev = t.family; }
    rows.push({ t, y });
    y += rh + rowGap;
  });
  return { rows, heads, yEnd: y - rowGap };
}
function drawLasagna(plot) {
  const W = 1180, m = { l: 156, r: 168, t: 26, b: 84 }, pw = W - m.l - m.r, cw = pw / N, rh = 17;
  const { rows, heads, yEnd } = laneRows(m, rh, 2, 28);
  const H = yEnd + m.b;
  const svg = mk(plot, W, H);
  const cx = i => m.l + i * cw;
  heads.forEach(h => {
    el('rect', { x: 0, y: h.y - 6, width: 11, height: 11, fill: famColor[h.name] }, svg);
    txt(svg, 17, h.y, h.name, { size: 12, weight: 700, fill: C.ink });
    txt(svg, W - m.r + 12, h.y, 'peak share · month', { size: 10, fill: C.mute });
  });
  const g = el('g', { 'shape-rendering': 'crispEdges' }, svg);
  rows.forEach(({ t, y }) => {
    t.share.forEach((v, i) => el('rect', { x: cx(i), y, width: cw + 0.4, height: rh, fill: ramp(v) }, g));
    el('circle', { cx: cx(t.peakIdx) + cw / 2, cy: y + rh / 2, r: 2.4, fill: lum(ramp(t.peak)) < 146 ? '#FFFFFF' : C.ink }, svg);
    txt(svg, m.l - 10, y + rh / 2, t.short, { anchor: 'end', size: 11.5, fill: C.ink, weight: 500 });
    txt(svg, W - m.r + 12, y + rh / 2, [[pct(t.peak), { 'font-weight': 600, fill: C.ink }], [' · ' + fmtMonth(t.peakIdx), { fill: C.mute }]], { size: 11 });
  });
  YEARS.forEach(Y => {
    const x = cx(yearIdx(Y));
    line(svg, x, m.t + 14, x, yEnd, { stroke: C.bg, w: 1.4 });
    line(svg, x, yEnd, x, yEnd + 6, { stroke: C.ink2 });
    txt(svg, x, yEnd + 17, String(Y), { anchor: 'middle', size: 11, fill: C.ink2 });
  });
  // colour key
  const ky = yEnd + 50, kw = 300, kx = m.l + 200;
  txt(svg, m.l, ky + 6, 'Share of voices (√ scale):', { size: 11, fill: C.ink2 });
  el('rect', { x: kx - 44, y: ky, width: 22, height: 12, fill: RAMP_ZERO, stroke: '#CFCBC0', 'stroke-width': 0.8 }, svg);
  txt(svg, kx - 33, ky + 24, 'none', { anchor: 'middle', size: 10, fill: C.mute });
  for (let n = 0; n < 150; n++) el('rect', { x: kx + n * kw / 150, y: ky, width: kw / 150 + 0.4, height: 12, fill: ramp(Math.max(0.05, (n / 149) ** 2 * RAMP_MAX)), 'shape-rendering': 'crispEdges' }, svg);
  [0.1, 1, 2, 5, 10, 15, 20].forEach(v => {
    const x = kx + Math.sqrt(v / RAMP_MAX) * kw;
    line(svg, x, ky + 12, x, ky + 16, { stroke: C.ink2 });
    txt(svg, x, ky + 24, v + '%', { anchor: 'middle', size: 10, fill: C.mute });
  });
  el('circle', { cx: kx + kw + 36, cy: ky + 6, r: 2.4, fill: C.ink }, svg);
  txt(svg, kx + kw + 44, ky + 6, 'peak month of each row', { size: 11, fill: C.ink2 });
  const box = el('rect', { width: cw, height: rh, fill: 'none', stroke: C.ink, 'stroke-width': 1.5, visibility: 'hidden', 'pointer-events': 'none' }, svg);
  svg.addEventListener('mousemove', e => {
    const [px, py] = pt(svg, e);
    const i = Math.floor((px - m.l) / cw), row = rows.find(r => py >= r.y - 1 && py <= r.y + rh + 1);
    if (!row || i < 0 || i >= N) { box.setAttribute('visibility', 'hidden'); hideTip(); return; }
    box.setAttribute('x', cx(i)); box.setAttribute('y', row.y); box.setAttribute('visibility', 'visible');
    const t = row.t;
    showTip(e, `${sw(famColor[t.family])}<b>${t.label}</b><br><span class="m">${fmtMonth(i)} · ${t.family}</span><br>${pct(t.share[i])} of voices · rank ${t.rm[i]} of ${T.length}<br><span class="m">${t.authors[i]} unique authors that month (unsmoothed)</span>`);
  });
  svg.addEventListener('mouseleave', () => { box.setAttribute('visibility', 'hidden'); hideTip(); });
}

// ───────────────────────────── 7 · horizon ─────────────────────────────
function drawHorizon(plot) {
  const W = 1180, m = { l: 156, r: 168, t: 26, b: 84 }, pw = W - m.l - m.r, rh = 25, B = 6, NB = 4;
  const { rows, heads, yEnd } = laneRows(m, rh, 5, 28);
  const H = yEnd + m.b;
  const svg = mk(plot, W, H);
  const mx = i => m.l + i / (N - 1) * pw;
  const shades = c => [mix(C.bg, c, 0.3), mix(C.bg, c, 0.58), mix(C.bg, c, 0.86), mix(c, '#000000', 0.42)];
  YEARS.forEach(Y => line(svg, mx(yearIdx(Y) - 0.5), m.t + 14, mx(yearIdx(Y) - 0.5), yEnd, { stroke: C.grid }));
  yearTicks(svg, mx, m.t, yEnd);
  heads.forEach(h => {
    el('rect', { x: 0, y: h.y - 6, width: 11, height: 11, fill: famColor[h.name] }, svg);
    txt(svg, 17, h.y, h.name, { size: 12, weight: 700, fill: C.ink, halo: true });
    txt(svg, W - m.r + 12, h.y, 'peak share · month', { size: 10, fill: C.mute });
  });
  const xs = D.months.map((_, i) => mx(i));
  rows.forEach(({ t, y }) => {
    const base = y + rh, sh = shades(famColor[t.family]);
    el('rect', { x: m.l, y, width: pw, height: rh, fill: '#F3F0E8' }, svg);
    for (let b = 0; b < NB; b++) {
      if (t.peak <= b * B) break;
      el('path', { d: poly(xs, t.share.map(v => base - clamp(v - b * B, 0, B) / B * rh), xs.map(() => base)), fill: sh[b], 'data-k': t.key }, svg);
    }
    line(svg, m.l, base, m.l + pw, base, { stroke: '#8E8A80', w: 0.8 });
    el('circle', { cx: mx(t.peakIdx), cy: y - 2.4, r: 2, fill: C.ink }, svg);          // peak month, in the gap above the row
    txt(svg, m.l - 10, y + rh / 2, t.short, { anchor: 'end', size: 11.5, fill: C.ink, weight: 500 });
    txt(svg, W - m.r + 12, y + rh / 2, [[pct(t.peak), { 'font-weight': 600, fill: C.ink }], [' · ' + fmtMonth(t.peakIdx), { fill: C.mute }]], { size: 11 });
  });
  // key: how the bands fold
  const ky = yEnd + 50;
  txt(svg, m.l, ky + 7, 'Each row folds four 6-point bands on top of each other:', { size: 11, fill: C.ink2 });
  let kx = m.l + 312;
  FAM.forEach(f => {
    shades(f.color).forEach((c, b) => el('rect', { x: kx + b * 17, y: ky, width: 17, height: 14, fill: c }, svg));
    kx += 76;
  });
  kx = m.l + 312;
  txt(svg, m.l + 312 + 4 * 76 + 6, ky + 7, 'lightest = 0–6%, then 6–12%, 12–18%, darkest = 18–24%; hue = family; ● = peak month', { size: 11, fill: C.mute });
  const ex = byKey.metta, full = Math.floor(ex.peak / B);
  txt(svg, m.l, ky + 27, `Worked example: ${ex.short}’s ${pct(ex.peak)} peak fills ${full} whole band${full === 1 ? '' : 's'} (${full * B} points) and reaches ${(ex.peak - full * B).toFixed(1)} points into the next, so shade ${full + 1} of 4 rises ${Math.round((ex.peak - full * B) / B * 100)}% of the way up the row.`, { size: 11, fill: C.mute });
  monthHover(svg, m.l, pw, m.t + 14, yEnd, (i, px, py) => {
    const row = rows.find(r => py >= r.y - 3 && py <= r.y + rh + 3);
    if (!row) return null;
    const t = row.t, band = Math.min(NB - 1, Math.floor(t.share[i] / B));
    return `${sw(famColor[t.family])}<b>${t.label}</b><br><span class="m">${fmtMonth(i)} · ${t.family}</span><br>${pct(t.share[i])} of voices · rank ${t.rm[i]} of ${T.length}<br><span class="m">band ${band + 1} of ${NB} (${band * B}–${band * B + B}%)</span>`;
  });
}

// ───────────────────────────── 8 · braided ─────────────────────────────
const BRAIDED = ['ifs', 'jhanas', 'metta', 'felt_sense'];
function drawBraid(plot, leg) {
  const W = 1180, H = 490, m = { l: 46, r: 150, t: 26, b: 36 }, pw = W - m.l - m.r, ph = H - m.t - m.b, YM = 25;
  const R = BRAIDED.map(k => byKey[k]);
  legend(leg, R.map(t => [t.color, t.short]));
  const svg = mk(plot, W, H);
  const mx = i => m.l + i / (N - 1) * pw, yv = v => m.t + ph * (1 - v / YM);
  for (let v = 0; v <= YM; v += 5) {
    line(svg, m.l, yv(v), m.l + pw, yv(v), { stroke: C.grid });
    txt(svg, m.l - 8, yv(v), v + (v === YM ? '%' : ''), { anchor: 'end', size: 11, fill: C.mute });
  }
  // breakpoints: every month plus every crossing between two curves
  const at = (t, p) => { const i = Math.min(N - 2, Math.floor(p)), u = p - i; return t.share[i] + (t.share[i + 1] - t.share[i]) * u; };
  const cuts = [];
  for (let a = 0; a < R.length; a++) for (let b = a + 1; b < R.length; b++) for (let i = 0; i < N - 1; i++) {
    const d0 = R[a].share[i] - R[b].share[i], d1 = R[a].share[i + 1] - R[b].share[i + 1];
    if (d0 * d1 < 0) cuts.push(i + d0 / (d0 - d1));
  }
  cuts.sort((p, q) => p - q);
  const ps = [...D.months.map((_, i) => i), ...cuts].sort((p, q) => p - q);
  const env = R.map(() => []);
  ps.forEach(p => R.map(t => at(t, p)).sort((u, v) => v - u).forEach((v, r) => env[r].push(v)));
  const xs = ps.map(mx), defs = el('defs', {}, svg);
  const bounds = [0, ...cuts, N - 1];
  R.forEach((_, r) => {
    // layer r sits between the r-th and (r+1)-th largest curve; its colour is whoever is r-th there
    const grad = el('linearGradient', { id: 'braid' + r, gradientUnits: 'userSpaceOnUse', x1: mx(0), x2: mx(N - 1), y1: 0, y2: 0 }, defs);
    for (let n = 0; n < bounds.length - 1; n++) {
      if (bounds[n + 1] - bounds[n] < 1e-9) continue;
      const mid = (bounds[n] + bounds[n + 1]) / 2;
      const who = R.slice().sort((p, q) => at(q, mid) - at(p, mid))[r];
      el('stop', { offset: bounds[n] / (N - 1), 'stop-color': who.color }, grad);
      el('stop', { offset: bounds[n + 1] / (N - 1), 'stop-color': who.color }, grad);
    }
    el('path', { d: poly(xs, env[r].map(yv), (env[r + 1] || xs.map(() => 0)).map(yv)), fill: `url(#braid${r})`, 'fill-opacity': 0.72 }, svg);
  });
  // a continuous, heavier edge per modality keeps each curve traceable across the seams in the fill
  const mxs = D.months.map((_, i) => mx(i));
  R.forEach(t => el('path', { d: path(mxs, t.share.map(yv)), fill: 'none', stroke: C.bg, 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg));
  R.forEach(t => el('path', { d: path(mxs, t.share.map(yv)), fill: 'none', stroke: mix(t.color, '#000000', 0.3), 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, svg));
  line(svg, m.l, yv(0), m.l + pw, yv(0), { stroke: C.ink2 });
  yearTicks(svg, mx, m.t, m.t + ph);
  const ys = spread(R.map(t => yv(t.share[N - 1])), 15);
  R.forEach((t, n) => {
    el('rect', { x: mx(N - 1) + 8, y: ys[n] - 5, width: 10, height: 10, fill: t.color }, svg);
    txt(svg, mx(N - 1) + 24, ys[n], [[t.short, { 'font-weight': 600, fill: C.ink }], [pct(t.share[N - 1]), { dx: 7, fill: C.mute }]], { size: 12 });
  });
  txt(svg, mx(N - 1) + 8, m.t - 12, 'Aug 2026', { size: 10.5, fill: C.mute });
  R.forEach(t => {
    // a peak that is not the highest curve sits inside the area of whichever curve is next above it
    const above = R.filter(o => o.share[t.peakIdx] > t.peak).sort((p, q) => p.share[t.peakIdx] - q.share[t.peakIdx])[0];
    const atEdge = t.peakIdx < 3;
    txt(svg, mx(t.peakIdx) + (atEdge ? 4 : 0), yv(t.peak) - 11, `${t.short} ${pct(t.peak)}`, { anchor: atEdge ? 'start' : 'middle', size: 11, weight: 600, fill: above ? onFill(mix(C.bg, above.color, 0.72)) : C.ink, halo: !above });
  });
  monthHover(svg, m.l, pw, m.t, m.t + ph, i => `<b>${fmtMonth(i)}</b><table>`
    + R.slice().sort((p, q) => q.share[i] - p.share[i]).map(t => `<tr><td>${sw(t.color)}${t.short}</td><td class="n">${pct(t.share[i])}</td><td class="n m">rank ${t.rm[i]}</td></tr>`).join('') + '</table>');
}

// ───────────────────────────── 9 · RankExplorer ─────────────────────────────
function drawRankExplorer(plot, leg) {
  const W = 1180, H = 640, m = { l: 52, r: 178, t: 108, b: 40 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
  const G = [{ name: 'Top 3', lo: 1, hi: 3, fill: '#C9C4B7' }, { name: 'Ranks 4–8', lo: 4, hi: 8, fill: '#DEDAD0' }, { name: 'Ranks 9–26', lo: 9, hi: 26, fill: '#EEEBE3' }];
  const UP = '#2F6DB5', DOWN = '#C2410C', STAY = '#7C8088';
  legend(leg, [[STAY, 'in the same rank group as last quarter'], [UP, 'moved up into the group from a lower rank group'], [DOWN, 'moved down into the group from a higher rank group']]);
  const svg = mk(plot, W, H);
  const X = j => m.l + 14 + j / (NQ - 1) * (pw - 28), yv = v => m.t + ph * (1 - v / 100);
  const gi = r => G.findIndex(g => r >= g.lo && r <= g.hi);
  const members = (g, j) => RANKQ[j].slice(g.lo - 1, g.hi).map(k => byKey[k]);
  const tot = G.map(g => Q.map((_, j) => sum(members(g, j).map(t => t.q[j]))));
  const base = G.map((_, n) => Q.map((__, j) => sum(tot.slice(0, n).map(a => a[j]))));
  const xs = Q.map((_, j) => X(j)), xsE = [m.l, ...xs, m.l + pw], ext = a => [a[0], ...a, a[a.length - 1]];
  [0, 25, 50, 75, 100].forEach(v => txt(svg, m.l - 8, yv(v), v + (v === 100 ? '%' : ''), { anchor: 'end', size: 11, fill: C.mute }));
  G.forEach((g, n) => el('path', { d: poly(xsE, ext(base[n].map((b, j) => yv(b + tot[n][j]))), ext(base[n].map(yv))), fill: g.fill }, svg));
  [25, 50, 75].forEach(v => line(svg, m.l, yv(v), m.l + pw, yv(v), { stroke: '#FFFFFF', w: 0.9, opacity: 0.7, dash: '2 4' }));
  [0, 1].forEach(n => el('path', { d: path(xsE, ext(base[n].map((b, j) => yv(b + tot[n][j])))), fill: 'none', stroke: C.ink, 'stroke-width': 1.3 }, svg));
  // change bars
  const bw = 15;
  for (let j = 1; j < NQ; j++) G.forEach((g, n) => {
    const ms = members(g, j).map(t => ({ t, from: gi(t.rq[j - 1]) }));
    const segs = [];
    const push = (list, c, single) => {
      if (!list.length) return;
      if (single) list.forEach(o => segs.push({ v: o.t.q[j], c, k: o.t.key }));
      else segs.push({ v: sum(list.map(o => o.t.q[j])), c, k: null, n: list.length });
    };
    // bottom of the bar touches the higher-ranked group, top touches the lower-ranked one
    push(ms.filter(o => o.from < n), DOWN, true);
    push(ms.filter(o => o.from === n), STAY, n < 2);
    push(ms.filter(o => o.from > n), UP, true);
    let v0 = base[n][j];
    const inset = 3.5, y1 = yv(base[n][j]) - inset, y0 = yv(base[n][j] + tot[n][j]) + inset, sc = (y1 - y0) / tot[n][j];
    let y = y1;
    segs.forEach(sg => {
      const h = sg.v * sc;
      el('rect', { x: X(j) - bw / 2, y: y - h, width: bw, height: Math.max(0.6, h - (sg.k ? 1 : 0)), fill: sg.c, 'fill-opacity': sg.c === STAY ? 0.55 : 1, 'data-k': sg.k || undefined, 'data-j': j, 'data-n': n }, svg);
      y -= h; v0 += sg.v;
    });
  });
  // right-hand labels
  G.forEach((g, n) => {
    const j = NQ - 1, mid = yv(base[n][j] + tot[n][j] / 2);
    txt(svg, m.l + pw + 12, mid - 8, g.name, { size: 12, weight: 700, fill: C.ink });
    txt(svg, m.l + pw + 12, mid + 8, `${tot[n][0].toFixed(0)}% → ${tot[n][j].toFixed(0)}% of voices`, { size: 11, fill: C.mute });
  });
  const j8 = NQ - 1;
  txt(svg, m.l + pw + 12, yv(base[1][j8] + tot[1][j8]), '← top-8 total', { size: 10.5, fill: C.ink2 });
  txt(svg, m.l + pw + 12, yv(tot[0][j8]), '← top-3 total', { size: 10.5, fill: C.ink2 });
  // who entered / left the top three
  txt(svg, m.l, 12, 'Changes to the top three:', { size: 11, weight: 600, fill: C.ink });
  for (let j = 1; j < NQ; j++) {
    const now = RANKQ[j].slice(0, 3), was = RANKQ[j - 1].slice(0, 3);
    const ins = now.filter(k => !was.includes(k)), outs = was.filter(k => !now.includes(k));
    if (!ins.length) continue;
    line(svg, X(j), m.t - 4, X(j), yv(100) + 2, { stroke: C.ink2, w: 0.8 });
    txt(svg, X(j) + 3, m.t - 9, [[ins.map(k => byKey[k].short).join(', '), { fill: C.ink, 'font-weight': 600 }], [' in · ', { fill: C.mute }], [outs.map(k => byKey[k].short).join(', '), { fill: C.ink2 }], [' out', { fill: C.mute }]],
      X(j) > m.l + pw - 140 ? { size: 10.5, rot: 20, anchor: 'end' } : { size: 10.5, rot: -32 });   // lean left, and flatter, at the right edge so a long label stays inside the frame
  }
  quarterTicks(svg, X, m.t + ph + 4);
  line(svg, m.l, m.t + ph, m.l + pw, m.t + ph, { stroke: C.ink2 });
  svg.addEventListener('mousemove', e => {
    const [px, py] = pt(svg, e);
    if (py < m.t || py > m.t + ph) { hideTip(); return; }
    const j = clamp(Math.round((px - X(0)) / (X(NQ - 1) - X(0)) * (NQ - 1)), 0, NQ - 1);
    const hit = e.target.closest('[data-k]');
    let head = '';
    if (hit) {
      const t = byKey[hit.dataset.k], jj = +hit.dataset.j;
      head = `${sw(t.color)}<b>${t.label}</b>: rank ${t.rq[jj]} (was ${t.rq[jj - 1]}) · ${pct(t.q[jj])}<br>`;
    }
    showTip(e, head + `<b>${qLabel(j)}</b><table>` + G.map((g, n) => `<tr><td><b>${g.name}</b> <span class="m">${n < 2 ? members(g, j).map(t => t.short).join(', ') : '18 modalities'}</span></td><td class="n">${pct(tot[n][j], 0)}</td></tr>`).join('') + '</table>');
  });
  svg.addEventListener('mouseleave', hideTip);
}

// facts used in subtitles
const QNOTE = 'Quarters run from Q3 2019 (June 2019 alone is left out) to Q3 2026 (July and August only). Colour is family.';
const everTop8 = T.filter(t => t.rq.some(r => r <= 8));
const alwaysTop8 = T.filter(t => t.rq.every(r => r <= 8));
const top8Tot = Q.map((_, j) => sum(RANKQ[j].slice(0, 8).map(k => byKey[k].q[j])));
let slotChanges = 0;
for (let j = 1; j < NQ; j++) slotChanges += RANKQ[j].slice(0, 8).filter(k => !RANKQ[j - 1].slice(0, 8).includes(k)).length;

// ───────────────────────────── page ─────────────────────────────
const CHARTS = [
  {
    id: 'original', nav: 'Original', title: 'The original: dynamically ranked top-eight stacked area',
    sub: 'Band thickness is share, vertical order is rank, and the top edge is the combined share of whichever eight modalities are on show. Every rank change cuts a band and restarts it elsewhere.',
    draw: plot => { const i = document.createElement('img'); i.src = 'original.png'; i.alt = 'Original ranked stacked area chart'; plot.appendChild(i); },
    good: 'who is largest at any moment, and the combined weight of the top eight.',
    cost: 'no modality can be followed through a rank change: Jhanas ends mid-stack in late 2023 and resumes at the top.',
  },
  {
    id: 'ribbon', nav: '1 Ribbon', title: '1 · Ribbon chart',
    sub: 'Top eight modalities in each quarter, stacked largest first; a ribbon ties each modality to itself in the next quarter. Thickness is share of voices; the grey block is the other 18 combined. ' + QNOTE,
    draw: drawRibbon,
    good: 'when one practice grows past another. Rank order and share are both readable at every quarter, and a modality stays one continuous shape while it is in the top eight.',
    cost: 'quarterly columns blur exact timing; a modality still vanishes when it leaves the eight, and crossings near ties get busy.',
  },
  {
    id: 'spindle', nav: '2 Spindle', title: '2 · Spindle diagram',
    sub: 'One permanent lane per modality, all 26. Each band swells symmetrically around its centre line in proportion to its monthly share, on one thickness scale. Lanes are grouped by family and ordered by peak date.',
    draw: drawSpindle,
    good: 'the life story of each practice: a brief craze, a long plateau, a revival. Nothing appears or disappears, and small modalities get the same treatment as large ones.',
    cost: 'comparing sizes across distant lanes is approximate, and nothing shows rank or how the shares add up.',
  },
  {
    id: 'lines', nav: '3a Share lines', title: '3a · Share lines for IFS, Metta and Jhanas',
    sub: 'IFS, Metta and Jhanas on a single percentage axis; the other 23 modalities sit behind in grey, with the ones that were largest early on named. Open circles mark every point where two of the three cross.',
    draw: drawLines,
    good: 'exactly when two lines cross and how far apart they are; the gap between two lines is the difference in share.',
    cost: 'works for a handful of series only. Everything else becomes context.',
  },
  {
    id: 'multiples', nav: '3b Small multiples', title: '3b · Small multiples, common scale',
    sub: 'All 26 modalities, each in its own panel on the same 0 to 25% axis, grouped by family and ordered by peak date. The dot marks each peak.',
    draw: drawMultiples,
    good: 'the true shape and size of every curve, measured from a flat baseline. Hovering one panel reads the same month in all of them.',
    cost: 'crossovers between panels have to be worked out by reading numbers; small modalities are near-flat on the shared scale.',
  },
  {
    id: 'stack', nav: '4 Fixed stack', title: '4 · Fixed-order, family-grouped stack',
    sub: 'All 26 modalities stacked to 100% in a permanent order: families together, largest family on the baseline, largest modality at the bottom of each family. The strip above names the largest modality in each period.',
    draw: drawStack,
    good: 'how the whole divides between the four families over time, while keeping the landscape look of the original with no breaks.',
    cost: 'only the bottom band has a flat baseline, so individual trends above it are distorted by what lies beneath; which modality is largest has to be read off the strip.',
  },
  {
    id: 'bump', nav: '5 Bump', title: '5 · Variable-width bump chart',
    sub: 'Ranks 1 to 8 are fixed rows. Each modality traces its quarterly rank, and the line is as wide as its share. ' + QNOTE,
    draw: drawBump,
    good: 'rank over time: a move from fifth to first is one obvious diagonal, and the quarters when a modality enters or leaves the top eight are explicit.',
    cost: 'width gives only a rough sense of magnitude, and near-ties swap rows for trivial differences.',
  },
  {
    id: 'lasagna', nav: '6 Lasagna', title: '6 · Lasagna plot',
    sub: 'One fixed row per modality, one cell per month, colour intensity for share (square-root scale so small modalities register). Grouped by family, ordered by peak date.',
    draw: drawLasagna,
    good: 'scanning all 26 at once for eras, absences and revivals in the least space.',
    cost: 'small differences in share are hard to judge from colour; reading a value needs the hover.',
  },
  {
    id: 'horizon', nav: '7 Horizon', title: '7 · Horizon chart',
    sub: 'One thin row per modality. Each row is an area chart cut into four 6-point bands that are folded on top of one another, with darker shades for higher bands.',
    draw: drawHorizon,
    good: 'more of each curve’s shape than a heatmap in almost the same space; large modalities get dark cores, small ones stay pale.',
    cost: 'readers have to learn how height and shade combine before the chart makes sense.',
  },
  {
    id: 'braid', nav: '8 Braided', title: '8 · Braided graph',
    sub: 'IFS, Jhanas, Metta and Felt Sense drawn as filled curves from a shared zero baseline. Wherever curves overlap, the smaller one is in front, so every upper edge is that modality’s actual share.',
    draw: drawBraid,
    good: 'a few series compared on a true baseline, with the weight of filled areas rather than thin lines.',
    cost: 'near-ties leave only a sliver of the larger area showing, and it does not scale past four or five series.',
  },
  {
    id: 'rankexplorer', nav: '9 RankExplorer', title: '9 · RankExplorer-style rank groups',
    sub: `Bands are rank groups, not modalities: the top three, ranks 4 to 8, and the remaining 18. Bars show, quarter by quarter, how much of each group’s share belongs to members that were already in the group, moved up into it or moved down into it. The top-eight total stays between ${Math.min(...top8Tot).toFixed(0)}% and ${Math.max(...top8Tot).toFixed(0)}%, yet ${everTop8.length} of 26 modalities were in the top eight at some point and only ${alwaysTop8.length} (${alwaysTop8.map(t => t.short).join(', ')}) were there in every quarter. Q3 2019 is the baseline quarter, so its column has no bars.`,
    draw: drawRankExplorer,
    good: 'the question the original raises but cannot answer: is a steady top-eight total the same eight practices, or constant churn underneath?',
    cost: 'individual histories are hard to follow, because the bands are rank groups.',
  },
];

const params = new URLSearchParams(location.search);
const only = params.get('only');
if (params.get('shot')) document.body.classList.add('shot');
const main = document.getElementById('main'), nav = document.getElementById('nav');
CHARTS.forEach(c => {
  if (only && c.id !== only) return;
  const a = document.createElement('a'); a.href = '#' + c.id; a.textContent = c.nav; nav.appendChild(a);
  const s = document.createElement('section'); s.className = 'chart'; s.id = c.id;
  s.innerHTML = `<h2></h2><p class="sub"></p><div class="leg"></div><div class="plot"></div><div class="notes"><div><b>Easiest to see: </b><span class="g"></span></div><div><b>Tradeoff: </b><span class="c"></span></div></div>`;
  s.querySelector('h2').textContent = c.title;
  s.querySelector('.sub').textContent = c.sub;
  s.querySelector('.g').textContent = c.good;
  s.querySelector('.c').textContent = c.cost;
  main.appendChild(s);
  try { c.draw(s.querySelector('.plot'), s.querySelector('.leg')); }
  catch (err) { console.error(c.id, err); s.querySelector('.plot').textContent = 'Failed to draw: ' + err.message; }
});
if (only) nav.style.display = 'none';
document.body.dataset.h = Math.ceil(main.getBoundingClientRect().bottom + scrollY);   // read by shots.py
})();
