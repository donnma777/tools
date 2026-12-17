/*
  ビンゴの共通部品（作るページ・OBS の表示・参加者のカードで使う）
  window.BingoCore

  カードは「合言葉（seed）＋設定＋カード番号」から毎回同じものを作る（保存しない）。
  なので、番号さえ分かれば、作るページでいつでも同じカードを出して確かめられる。
*/
(() => {
  'use strict';
  const STORE_KEY = 'donnma-bingo-v1';
  const LIMITS = { words: 200, word: 40, count: 500, max: 99, title: 40 };
  const SEED_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const THEMES = [
    { id: 'pop', name: 'ポップ' },
    { id: 'neon', name: 'ネオン' },
    { id: 'simple', name: 'シンプル' },
    { id: 'wa', name: '和' },
  ];
  // B・I・N・G・O の玉の色（数字のとき、列ごと）
  const BALL = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7'];

  const clamp = (v, a, b, d) => { v = Math.round(+v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
  const str = (v, n) => String(v == null ? '' : v).slice(0, n);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function newSeed() {
    const a = new Uint32Array(6);
    crypto.getRandomValues(a);
    return Array.from(a, x => SEED_CHARS[x % SEED_CHARS.length]).join('');
  }
  function defaults() {
    return {
      v: 1, title: 'ビンゴ大会', mode: 'num', size: 5, max: 75, free: true,
      words: [], seed: newSeed(), count: 30,
      drawn: [], at: 0, hand: false,
      theme: 'pop', accent: '#ff85a1', show: 'both', sound: true, anim: true,
    };
  }
  // 言葉：空・重なりを除いて、長さをそろえる
  function cleanWords(list) {
    const out = [], seen = new Set();
    for (const w of Array.isArray(list) ? list : []) {
      const t = str(w, LIMITS.word).trim();
      if (!t || seen.has(t)) continue;
      seen.add(t); out.push(t);
      if (out.length >= LIMITS.words) break;
    }
    return out;
  }
  function normalize(src) {
    const d = defaults();
    const s = src && typeof src === 'object' ? src : {};
    const o = { ...d };
    o.title = str(s.title ?? d.title, LIMITS.title);
    o.mode = s.mode === 'word' ? 'word' : 'num';
    o.size = [3, 4, 5].includes(+s.size) ? +s.size : 5;
    o.max = clamp(s.max ?? d.max, o.size * o.size, LIMITS.max, 75);
    o.free = s.free !== false;
    o.words = cleanWords(s.words);
    o.seed = /^[A-Z2-9]{4,12}$/.test(s.seed || '') ? s.seed : d.seed;
    o.count = clamp(s.count ?? d.count, 1, LIMITS.count, 30);
    const vals = new Set(values(o).map(String));
    const seen = new Set();
    o.drawn = (Array.isArray(s.drawn) ? s.drawn : []).filter(v => {
      const k = String(v);
      if (!vals.has(k) || seen.has(k)) return false;
      seen.add(k); return true;
    }).map(v => o.mode === 'num' ? +v : String(v));
    o.at = Number.isFinite(+s.at) ? +s.at : 0;
    o.hand = !!s.hand;
    o.theme = THEMES.some(t => t.id === s.theme) ? s.theme : 'pop';
    o.accent = /^#[0-9a-f]{6}$/i.test(s.accent || '') ? s.accent : d.accent;
    o.show = ['both', 'ball', 'board'].includes(s.show) ? s.show : 'both';
    o.sound = s.sound !== false;
    o.anim = s.anim !== false;
    return o;
  }
  function load() {
    try { return normalize(JSON.parse(localStorage.getItem(STORE_KEY) || 'null')); } catch (e) { return normalize(null); }
  }
  function save(st) { try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { } }

  // 引けるもの全部（数字は 1〜max、言葉は言葉の一覧）
  function values(st) {
    if (st.mode === 'word') return st.words.slice();
    return Array.from({ length: st.max }, (_, i) => i + 1);
  }
  const cellsNeeded = st => st.size * st.size - (hasFree(st) ? 1 : 0);
  const hasFree = st => st.free && st.size % 2 === 1;
  // カードが作れないとき、その理由
  function problem(st) {
    if (st.mode === 'word' && st.words.length < cellsNeeded(st))
      return `言葉が足りません（${cellsNeeded(st)} 個いります。あと ${cellsNeeded(st) - st.words.length} 個）`;
    return '';
  }

  // ── くり返し同じ並びを作る乱数 ──
  function fnv(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, r) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // 設定の目印（カードの下に小さく出す。設定や合言葉が変わると変わる）
  function sig(st) {
    return [st.seed, st.mode, st.size, st.max, hasFree(st) ? 1 : 0, st.mode === 'word' ? st.words.join('\n') : ''].join('|');
  }
  function code(st) {
    let h = fnv(sig(st)), s = '';
    for (let i = 0; i < 4; i++) { s += SEED_CHARS[h % 32]; h = Math.floor(h / 32); }
    return s;
  }
  // 数字の列の範囲（5×5・75 なら B 1〜15、I 16〜30 …）
  function colRange(st, c) {
    const lo = Math.floor(c * st.max / st.size) + 1, hi = Math.floor((c + 1) * st.max / st.size);
    return [lo, hi];
  }
  // 数字がどの列か（玉の色に使う）
  function colOf(st, v) {
    if (st.mode !== 'num') return -1;
    for (let c = 0; c < st.size; c++) { const [lo, hi] = colRange(st, c); if (v >= lo && v <= hi) return c; }
    return -1;
  }
  function ballColor(st, v) {
    const c = colOf(st, v);
    if (c < 0) return st.accent;
    return st.size === 5 ? BALL[c] : BALL[(c * 2) % 5];
  }
  // カード（size×size の配列。null は FREE）
  function card(st, no) {
    if (problem(st)) return null;
    const n = st.size, r = rng(fnv(sig(st) + '#' + no));
    const cells = [];
    if (st.mode === 'num') {
      const cols = [];
      for (let c = 0; c < n; c++) {
        const [lo, hi] = colRange(st, c);
        const pool = [];
        for (let v = lo; v <= hi; v++) pool.push(v);
        cols.push(shuffle(pool, r).slice(0, n));
      }
      for (let i = 0; i < n; i++) for (let c = 0; c < n; c++) cells.push(cols[c][i]);
    } else {
      const pick = shuffle(st.words.slice(), r).slice(0, n * n);
      cells.push(...pick);
    }
    if (hasFree(st)) cells[Math.floor(n * n / 2)] = null;
    return cells;
  }
  // 1つのカードを、引いたものと突き合わせる
  function lines(n) {
    const L = [];
    for (let i = 0; i < n; i++) { L.push(Array.from({ length: n }, (_, c) => i * n + c)); L.push(Array.from({ length: n }, (_, r) => r * n + i)); }
    L.push(Array.from({ length: n }, (_, i) => i * n + i));
    L.push(Array.from({ length: n }, (_, i) => i * n + (n - 1 - i)));
    return L;
  }
  function check(st, cells, drawnList) {
    const set = new Set((drawnList || st.drawn).map(String));
    const marks = cells.map(v => v === null || set.has(String(v)));
    let bingo = 0, reach = 0;
    const hit = new Set();
    for (const l of lines(st.size)) {
      const k = l.filter(i => marks[i]).length;
      if (k === l.length) { bingo++; l.forEach(i => hit.add(i)); }
      else if (k === l.length - 1) reach++;
    }
    return { marks, bingo, reach, hit };
  }
  // 配ったカード（1〜count）のうち、ビンゴ・リーチのもの
  function summary(st) {
    const out = { bingo: [], reach: [] };
    if (problem(st)) return out;
    for (let no = 1; no <= st.count; no++) {
      const r = check(st, card(st, no));
      if (r.bingo) out.bingo.push({ no, lines: r.bingo });
      else if (r.reach) out.reach.push({ no, reach: r.reach });
    }
    return out;
  }
  // まだ引いていないものから1つ
  function draw(st) {
    const done = new Set(st.drawn.map(String));
    const left = values(st).filter(v => !done.has(String(v)));
    if (!left.length) return null;
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return left[a[0] % left.length];
  }
  // 参加者のカードの URL に入れる中身（引いた記録や見た目は入れない）
  function shareData(st) {
    const o = { t: st.title, m: st.mode, s: st.size, x: st.max, f: st.free ? 1 : 0, e: st.seed };
    if (st.mode === 'word') o.w = st.words;
    const bytes = new TextEncoder().encode(JSON.stringify(o));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromShare(s) {
    try {
      const bin = atob(String(s).replace(/-/g, '+').replace(/_/g, '/'));
      const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
      return normalize({ title: o.t, mode: o.m, size: o.s, max: o.x, free: !!o.f, seed: o.e, words: o.w });
    } catch (e) { return null; }
  }
  const header = st => st.mode === 'num' && st.size === 5 ? ['B', 'I', 'N', 'G', 'O'] : null;
  const label = (v) => v === null ? 'FREE' : String(v);

  // カードの HTML（印刷・参加者のカード・確かめるときに使う）
  function cardHtml(st, no, opt = {}) {
    const cells = card(st, no);
    if (!cells) return '';
    const n = st.size;
    const res = opt.marks ? null : (opt.check ? check(st, cells) : null);
    const marks = opt.marks || (res && res.marks) || [];
    const hit = res ? res.hit : new Set();
    const hd = header(st);
    let h = `<div class="bc bc-${n}" data-no="${no}">`;
    if (opt.title !== false) h += `<div class="bc-title">${esc(st.title)}</div>`;
    h += `<div class="bc-grid" style="--n:${n}">`;
    if (hd) h += hd.map((t, i) => `<div class="bc-hd" style="--c:${BALL[i]}">${t}</div>`).join('');
    cells.forEach((v, i) => {
      const cls = ['bc-cell'];
      if (v === null) cls.push('free');
      if (marks[i]) cls.push('on');
      if (hit.has(i)) cls.push('line');
      const t = label(v);
      const len = [...t].length;
      const fs = st.mode === 'word' ? (len <= 2 ? 1 : len <= 3 ? 0.84 : len <= 4 ? 0.66 : len <= 6 ? 0.54 : len <= 9 ? 0.45 : len <= 12 ? 0.39 : 0.32) : 1;
      h += `<div class="${cls.join(' ')}" data-i="${i}" style="--fs:${fs}"><span>${esc(t)}</span></div>`;
    });
    h += `</div><div class="bc-foot"><span>No.${no}</span><span>${code(st)}</span></div></div>`;
    return h;
  }

  window.BingoCore = {
    STORE_KEY, LIMITS, THEMES, BALL,
    defaults, normalize, load, save, newSeed, cleanWords,
    values, problem, card, check, summary, draw, code, colOf, ballColor, hasFree, cellsNeeded,
    shareData, fromShare, cardHtml, header, label, esc,
  };
})();
