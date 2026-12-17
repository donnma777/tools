// GIF を作る（Worker の中で動かす。ページからは new Worker('gif-enc.js')）
// 受け取る：{ id, w, h, frames: [ArrayBuffer(RGBA)], delays: [ms], colors, dither, loop }
//   loop：0 ＝ずっと、1 ＝ 1 回だけ、n ＝ n 回
// 返す：{ id, buf: ArrayBuffer, frames: 書いたコマの数, colors: パレットの色の数 }
'use strict';

// ── 色を選ぶ（はじめに全部のコマから 1 つのパレットを作る。コマごとに色が変わってちらつかない） ──
function buildPalette(frames, max) {
  // 色の数が max 以下なら、その色をそのまま使う（ドット絵・イラストがにじまない）
  const exact = new Map();
  let over = false;
  // 15 ビット（各 5 ビット）の箱ごとの数と合計
  const cnt = new Uint32Array(32768), sr = new Float64Array(32768), sg = new Float64Array(32768), sb = new Float64Array(32768);
  let total = 0;
  for (const d of frames) {
    // とても大きいときは間引いて数える
    const step = Math.max(1, Math.floor(d.length / 4 / 2000000 * frames.length)) * 4;
    for (let i = 0; i < d.length; i += step) {
      if (d[i + 3] < 128) continue;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (!over) {
        const c = (r << 16) | (g << 8) | b;
        if (!exact.has(c)) { exact.set(c, exact.size); if (exact.size > max) over = true; }
      }
      const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      cnt[k]++; sr[k] += r; sg[k] += g; sb[k] += b; total++;
    }
  }
  if (!over) {
    const pal = [];
    for (const c of exact.keys()) pal.push([(c >> 16) & 255, (c >> 8) & 255, c & 255]);
    return { pal, exact: true };
  }
  // メディアンカット：色の入った箱を、いちばん広がった向きで、数の真ん中で分ける
  const keys = [];
  for (let k = 0; k < 32768; k++) if (cnt[k]) keys.push(k);
  const ch = (k, a) => a === 0 ? k >> 10 : a === 1 ? (k >> 5) & 31 : k & 31;
  const box = (list) => {
    let n = 0, lo = [31, 31, 31], hi = [0, 0, 0];
    for (const k of list) {
      n += cnt[k];
      for (let a = 0; a < 3; a++) { const v = ch(k, a); if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
    }
    const rg = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
    // 人の目は緑の違いに敏感、青に鈍い
    const wr = rg[0] * 1.0, wg = rg[1] * 1.2, wb = rg[2] * 0.8;
    const axis = wg >= wr && wg >= wb ? 1 : wr >= wb ? 0 : 2;
    return { list, n, axis, score: Math.max(wr, wg, wb) * Math.sqrt(n) };
  };
  const boxes = [box(keys)];
  while (boxes.length < max) {
    let bi = -1, best = 0;
    for (let i = 0; i < boxes.length; i++) if (boxes[i].list.length > 1 && boxes[i].score > best) { best = boxes[i].score; bi = i; }
    if (bi < 0) break;
    const b = boxes[bi], a = b.axis;
    b.list.sort((x, y) => ch(x, a) - ch(y, a));
    let acc = 0, cut = 1;
    for (let i = 0; i < b.list.length; i++) { acc += cnt[b.list[i]]; if (acc * 2 >= b.n) { cut = Math.min(b.list.length - 1, Math.max(1, i + 1)); break; } }
    boxes.splice(bi, 1, box(b.list.slice(0, cut)), box(b.list.slice(cut)));
  }
  const pal = boxes.map(b => {
    let n = 0, r = 0, g = 0, bl = 0;
    for (const k of b.list) { n += cnt[k]; r += sr[k]; g += sg[k]; bl += sb[k]; }
    return [Math.round(r / n), Math.round(g / n), Math.round(bl / n)];
  });
  return { pal, exact: false };
}

// ── 色を、パレットの番号に置き換える ──
function makeMapper(pal, exact, base) {
  const n = pal.length;
  const near = (r, g, b) => {
    let bi = 0, bd = Infinity;
    for (let i = 0; i < n; i++) {
      const p = pal[i], dr = p[0] - r, dg = p[1] - g, db = p[2] - b;
      const d = dr * dr * 2 + dg * dg * 4 + db * db * 3;
      if (d < bd) { bd = d; bi = i; }
    }
    return bi + base;
  };
  if (exact) {
    const m = new Map();
    pal.forEach((p, i) => m.set((p[0] << 16) | (p[1] << 8) | p[2], i + base));
    return (r, g, b) => { const v = m.get((r << 16) | (g << 8) | b); return v != null ? v : near(r, g, b); };
  }
  // 各 6 ビットの箱ごとに覚えておく
  const cache = new Int16Array(262144).fill(-1);
  return (r, g, b) => {
    const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    let v = cache[k];
    if (v < 0) { v = near(r, g, b); cache[k] = v; }
    return v;
  };
}

function indexFrame(d, w, h, map, pal, base, dither, transIdx) {
  const out = new Uint8Array(w * h);
  if (!dither) {
    for (let p = 0, i = 0; p < w * h; p++, i += 4) out[p] = d[i + 3] < 128 ? transIdx : map(d[i], d[i + 1], d[i + 2]);
    return out;
  }
  // Floyd–Steinberg（ずれた分をまわりに分ける。透明なところには分けない）
  let cur = new Float32Array((w + 2) * 3), nxt = new Float32Array((w + 2) * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x, i = p * 4, e = (x + 1) * 3;
      if (d[i + 3] < 128) { out[p] = transIdx; continue; }
      const r = Math.min(255, Math.max(0, d[i] + cur[e])), g = Math.min(255, Math.max(0, d[i + 1] + cur[e + 1])), b = Math.min(255, Math.max(0, d[i + 2] + cur[e + 2]));
      const v = map(r | 0, g | 0, b | 0);
      out[p] = v;
      const q = pal[v - base], er = r - q[0], eg = g - q[1], eb = b - q[2];
      cur[e + 3] += er * 7 / 16; cur[e + 4] += eg * 7 / 16; cur[e + 5] += eb * 7 / 16;
      nxt[e - 3] += er * 3 / 16; nxt[e - 2] += eg * 3 / 16; nxt[e - 1] += eb * 3 / 16;
      nxt[e] += er * 5 / 16; nxt[e + 1] += eg * 5 / 16; nxt[e + 2] += eb * 5 / 16;
      nxt[e + 3] += er / 16; nxt[e + 4] += eg / 16; nxt[e + 5] += eb / 16;
    }
    const t = cur; cur = nxt; nxt = t; nxt.fill(0);
  }
  return out;
}

// ── バイトを書きためる ──
class Bytes {
  constructor() { this.a = new Uint8Array(1 << 16); this.n = 0; }
  grow(k) { if (this.n + k <= this.a.length) return; let s = this.a.length * 2; while (s < this.n + k) s *= 2; const b = new Uint8Array(s); b.set(this.a.subarray(0, this.n)); this.a = b; }
  byte(v) { this.grow(1); this.a[this.n++] = v; }
  u16(v) { this.grow(2); this.a[this.n++] = v & 255; this.a[this.n++] = (v >> 8) & 255; }
  str(s) { for (let i = 0; i < s.length; i++) this.byte(s.charCodeAt(i)); }
  bytes(b) { this.grow(b.length); this.a.set(b, this.n); this.n += b.length; }
  done() { return this.a.slice(0, this.n).buffer; }
}

// ── LZW（GIF の圧縮）。辞書は「何回目か」の印で使い回し、毎回の消去をしない ──
const dictCode = new Int32Array(4096 * 256), dictGen = new Int32Array(4096 * 256);
let gen = 0;
function lzw(out, idx, minCode) {
  out.byte(minCode);
  const clear = 1 << minCode, eoi = clear + 1;
  let size = minCode + 1, next = eoi + 1;
  const blk = new Uint8Array(255);
  let bn = 0, cur = 0, bits = 0;
  const flush = () => { if (!bn) return; out.byte(bn); out.bytes(blk.subarray(0, bn)); bn = 0; };
  const emit = c => {
    cur |= c << bits; bits += size;
    while (bits >= 8) { blk[bn++] = cur & 255; cur >>>= 8; bits -= 8; if (bn === 255) flush(); }
  };
  gen++;
  emit(clear);
  let pre = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const k = idx[i], key = (pre << 8) | k;
    if (dictGen[key] === gen) { pre = dictCode[key]; continue; }
    emit(pre);
    if (next === 4096) { emit(clear); size = minCode + 1; next = eoi + 1; gen++; }
    else { if (next >= (1 << size)) size++; dictCode[key] = next++; dictGen[key] = gen; }
    pre = k;
  }
  emit(pre);
  emit(eoi);
  if (bits > 0) { blk[bn++] = cur & 255; if (bn === 255) flush(); }
  flush();
  out.byte(0);
}

function encode(m) {
  const { w, h, colors, dither } = m;
  const frames = m.frames.map(b => new Uint8ClampedArray(b));
  const delays = m.delays.slice();
  let hasAlpha = false;
  outer: for (const d of frames) for (let i = 3; i < d.length; i += 4) if (d[i] < 128) { hasAlpha = true; break outer; }
  // 透明の番号（0）は、透明があるときか、コマが 2 つ以上（変わらないところを透明にして軽くする）のときに取っておく
  const useTrans = hasAlpha || frames.length > 1;
  const base = useTrans ? 1 : 0;
  const { pal, exact } = buildPalette(frames, Math.max(2, colors - base));
  const map = makeMapper(pal, exact, base);
  const nColors = pal.length + base;
  let bitsN = 1; while ((1 << bitsN) < nColors) bitsN++;
  const tableSize = 1 << bitsN;
  const minCode = Math.max(2, bitsN);

  const out = new Bytes();
  out.str('GIF89a');
  out.u16(w); out.u16(h);
  out.byte(0x80 | ((bitsN - 1) << 4) | (bitsN - 1));
  out.byte(0); out.byte(0);
  for (let i = 0; i < tableSize; i++) {
    const p = i < base ? [0, 0, 0] : pal[i - base] || [0, 0, 0];
    out.byte(p[0]); out.byte(p[1]); out.byte(p[2]);
  }
  // くり返し（NETSCAPE2.0）。1 回だけのときは書かない
  if (frames.length > 1 && m.loop !== 1) {
    out.byte(0x21); out.byte(0xff); out.byte(11); out.str('NETSCAPE2.0');
    out.byte(3); out.byte(1); out.u16(m.loop === 0 ? 0 : Math.min(65535, m.loop - 1)); out.byte(0);
  }
  let prev = null, written = 0;
  // 変わらないコマは前のコマの時間に足す
  const items = [];
  for (let f = 0; f < frames.length; f++) {
    const idx = indexFrame(frames[f], w, h, map, pal, base, dither, 0);
    let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1, data = idx, disposal = hasAlpha ? 2 : 1;
    if (prev && !hasAlpha) {
      // 前と違うところだけを囲む
      x0 = w; y0 = h; x1 = -1; y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const p = y * w + x;
        if (idx[p] !== prev[p]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0) { items[items.length - 1].delay += delays[f]; continue; }
      const cw = x1 - x0 + 1, chh = y1 - y0 + 1;
      data = new Uint8Array(cw * chh);
      for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) {
        const p = (y + y0) * w + x + x0;
        data[y * cw + x] = idx[p] === prev[p] ? 0 : idx[p];
      }
    }
    items.push({ x0, y0, cw: x1 - x0 + 1, ch: y1 - y0 + 1, data, disposal, delay: delays[f] });
    prev = idx;
  }
  for (const it of items) {
    // 時間は 1/100 秒。0.01 秒以下は、多くのブラウザで 0.1 秒にされるので 0.02 秒より短くしない
    const cs = Math.max(2, Math.round(it.delay / 10));
    out.byte(0x21); out.byte(0xf9); out.byte(4);
    out.byte((it.disposal << 2) | (useTrans ? 1 : 0));
    out.u16(items.length > 1 ? cs : 0); out.byte(0); out.byte(0);
    out.byte(0x2c); out.u16(it.x0); out.u16(it.y0); out.u16(it.cw); out.u16(it.ch); out.byte(0);
    lzw(out, it.data, minCode);
    written++;
  }
  out.byte(0x3b);
  return { buf: out.done(), frames: written, colors: nColors };
}

self.onmessage = e => {
  const m = e.data;
  try {
    const r = encode(m);
    self.postMessage({ id: m.id, ...r }, [r.buf]);
  } catch (err) {
    self.postMessage({ id: m.id, error: String(err && err.message || err) });
  }
};
