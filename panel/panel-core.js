/*
 * 配信パネルメーカーの共通部分（index.html の見本と view.html の OBS 表示で使う）
 *
 *   PanelCore.load() / save(data)      localStorage（STORE_KEY）
 *   PanelCore.normalize(src)           読み込んだ中身を、使える形にそろえる
 *   PanelCore.newPanel(type)           新しいパネル（table・check・counter・telop・timer・memo・fx）
 *   PanelCore.mount(host, opts)        host の中にパネルを出す。.update(data, panelId) で描き直す
 *   PanelCore.mountAll(host, opts)     全部のパネルを、それぞれの位置にまとめて出す。.update(data)
 *   PanelCore.applyAction(data, act)   ホットキーの操作（カウンター＋1 など）を data に当てる。変わったら true
 *
 * 描画は canvas ではなく HTML（表の幅・行の高さを文字に合わせて決めるため）。
 * 外枠の種類のクラスは dp-type-○○（dp-telop・dp-check・dp-table は中身の要素の名前なので、外枠に付けると CSS がぶつかる）。
 * 変わったところ（カウンターの数・チェック・表のマス）は、短いアニメーションで目立たせる。
 */
(function (global) {
  'use strict';

  const STORE_KEY = 'donnma-panel-v1';
  const TYPES = {
    table: { name: '表', icon: '▦' },
    check: { name: 'チェックリスト', icon: '☑' },
    counter: { name: 'カウンター', icon: '#' },
    telop: { name: 'テロップ', icon: '💬' },
    timer: { name: 'タイマー', icon: '⏱' },
    memo: { name: 'メモ', icon: '📝' },
    fx: { name: '演出', icon: '🎆' },
  };
  const THEMES = {
    simple: { name: 'シンプル', font: 'Zen Kaku Gothic New', title: 'Zen Kaku Gothic New', tw: 900, bw: 700, bg: '#14141c', fg: '#ffffff', sub: 'rgba(255,255,255,0.62)', line: 'rgba(255,255,255,0.14)', head: 'rgba(255,255,255,0.08)', accent: '#4f8cff', radius: 0.45, border: '1px solid rgba(255,255,255,0.12)', shadow: '0 8px 30px rgba(0,0,0,0.35)' },
    light: { name: 'ライト', font: 'Zen Kaku Gothic New', title: 'Zen Kaku Gothic New', tw: 900, bw: 700, bg: '#ffffff', fg: '#1d1d24', sub: '#6b6b78', line: 'rgba(0,0,0,0.1)', head: 'rgba(0,0,0,0.045)', accent: '#2f6fed', radius: 0.45, border: '1px solid rgba(0,0,0,0.08)', shadow: '0 8px 30px rgba(0,0,0,0.18)' },
    pop: { name: 'ポップ', font: 'Zen Maru Gothic', title: 'Zen Maru Gothic', tw: 900, bw: 700, bg: '#fff7fa', fg: '#4a2338', sub: '#a06a85', line: '#ffd3e1', head: '#ffe8ef', accent: '#ff7aa2', radius: 0.75, border: '0.12em solid var(--dp-accent)', shadow: '0 0.25em 0 var(--dp-accent-dark)' },
    neon: { name: 'ネオン', font: 'Zen Kaku Gothic New', title: 'Dela Gothic One', tw: 400, bw: 700, bg: '#0b0820', fg: '#f2f6ff', sub: '#9aa3c7', line: 'rgba(57,225,255,0.22)', head: 'rgba(57,225,255,0.1)', accent: '#39e1ff', radius: 0.4, border: '0.08em solid var(--dp-accent)', shadow: '0 0 0.6em var(--dp-accent-glow), inset 0 0 0.6em var(--dp-accent-glow)' },
    wa: { name: '和風', font: 'Shippori Mincho B1', title: 'Shippori Mincho B1', tw: 800, bw: 800, bg: '#f6efdd', fg: '#2b1d14', sub: '#7d6650', line: 'rgba(80,50,30,0.2)', head: 'rgba(200,71,58,0.1)', accent: '#c8473a', radius: 0.15, border: '0.08em solid rgba(80,50,30,0.35)', shadow: '0 6px 20px rgba(40,20,10,0.25)' },
    text: { name: '文字だけ', font: 'Zen Kaku Gothic New', title: 'Zen Kaku Gothic New', tw: 900, bw: 900, bg: '', fg: '#ffffff', sub: 'rgba(255,255,255,0.85)', line: 'rgba(255,255,255,0.35)', head: 'rgba(0,0,0,0.25)', accent: '#ffd84d', radius: 0.3, border: 'none', shadow: 'none' },
    // bg2（・bg3）があれば、bg からのグラデーション。a は背景の濃さに掛ける数。keep は、背景をうすくしても影（枠の代わり）を残す
    rpg: { name: 'メッセージ窓', font: 'DotGothic16', title: 'DotGothic16', tw: 400, bw: 400, bg: '#1d3a3a', bg2: '#0d1c22', fg: '#fdf6e0', sub: '#b9c6b4', line: 'rgba(232,200,122,0.24)', head: 'rgba(232,200,122,0.1)', accent: '#f0c96a', radius: 0.3, border: '0.1em solid var(--dp-accent)', shadow: 'inset 0 0 0 0.12em #0b1418, inset 0 0 0 0.17em var(--dp-accent-glow), 0 8px 24px rgba(0,0,0,0.4)' },
    dot: { name: 'ドット絵', font: 'DotGothic16', title: 'DotGothic16', tw: 400, bw: 400, bg: '#2a2b55', fg: '#ffffff', sub: '#b6b9ea', line: 'rgba(182,185,234,0.3)', head: 'rgba(255,255,255,0.08)', accent: '#7cf2a4', radius: 0, border: 'none', shadow: '0 -0.14em 0 0 var(--dp-accent), 0 0.14em 0 0 var(--dp-accent-dark), -0.14em 0 0 0 var(--dp-accent), 0.14em 0 0 0 var(--dp-accent-dark)', keep: true },
    board: { name: '黒板', font: 'Yomogi', title: 'Yomogi', tw: 400, bw: 400, bg: '#2a4f40', bg2: '#1f3d32', fg: '#f7f7ee', sub: '#bcd0c2', line: 'rgba(247,247,238,0.28)', head: 'rgba(247,247,238,0.07)', accent: '#ffe37d', radius: 0.18, border: '0.22em solid #94633a', shadow: 'inset 0 0 0 0.05em rgba(0,0,0,0.35), 0 8px 24px rgba(0,0,0,0.35)' },
    note: { name: '手帳', font: 'Klee One', title: 'Klee One', tw: 600, bw: 600, bg: '#fffdf3', fg: '#3b3a44', sub: '#7c7987', line: 'rgba(90,110,150,0.25)', head: 'rgba(90,110,150,0.08)', accent: '#e2574c', radius: 0.12, border: '1px solid rgba(90,80,60,0.18)', shadow: '0 0.14em 0.5em rgba(50,40,20,0.28)' },
    yume: { name: 'ゆめかわ', font: 'Zen Maru Gothic', title: 'Mochiy Pop One', tw: 400, bw: 700, bg: '#ffe3f1', bg2: '#eadfff', bg3: '#d9f0ff', fg: '#5a4580', sub: '#8a76b0', line: 'rgba(150,110,210,0.24)', head: 'rgba(255,255,255,0.5)', accent: '#b05ad6', radius: 0.9, border: '0.14em solid #ffffff', shadow: '0 0 0 0.07em var(--dp-accent-glow), 0 0.3em 0.9em rgba(150,110,210,0.35)' },
    cyber: { name: 'サイバー', font: 'M PLUS 1 Code', title: 'M PLUS 1 Code', tw: 700, bw: 500, bg: '#04090d', bg2: '#0c1a1f', fg: '#eafff4', sub: '#86a79b', line: 'rgba(190,255,70,0.2)', head: 'rgba(190,255,70,0.08)', accent: '#c4ff45', radius: 0, border: '1px solid var(--dp-accent-soft)', shadow: '0 0 1em rgba(0,0,0,0.45)' },
    lux: { name: '高級感', font: 'Shippori Mincho B1', title: 'Shippori Mincho B1', tw: 800, bw: 800, bg: '#1d1813', bg2: '#0a0806', fg: '#f8f0dd', sub: '#b9a988', line: 'rgba(217,181,102,0.26)', head: 'rgba(217,181,102,0.09)', accent: '#dcb968', radius: 0.08, border: '0.05em solid var(--dp-accent)', shadow: 'inset 0 0 0 0.14em rgba(0,0,0,0.5), inset 0 0 0 0.17em var(--dp-accent-glow), 0 8px 30px rgba(0,0,0,0.45)' },
    glass: { name: 'すりガラスふう', font: 'Zen Kaku Gothic New', title: 'Zen Kaku Gothic New', tw: 900, bw: 700, bg: '#6f819f', bg2: '#2c3750', a: 0.72, fg: '#ffffff', sub: 'rgba(255,255,255,0.78)', line: 'rgba(255,255,255,0.26)', head: 'rgba(255,255,255,0.12)', accent: '#9fe0ff', radius: 0.6, border: '1px solid rgba(255,255,255,0.5)', shadow: 'inset 0 0.06em 0 rgba(255,255,255,0.45), 0 8px 30px rgba(10,20,40,0.3)' },
  };
  const FONTS = {
    '': 'テーマに合わせる',
    'Zen Kaku Gothic New': '角ゴシック',
    'Zen Maru Gothic': '丸ゴシック',
    'Shippori Mincho B1': '明朝',
    'Dela Gothic One': '太いゴシック',
    'DotGothic16': 'ドット文字',
    'Yomogi': '手書き（チョーク）',
    'Klee One': '手書き（ペン）',
    'M PLUS 1 Code': '機械ふう',
  };
  // 太さが1つしかないフォント（太くすると、にじんで読みにくい）
  const THIN = ['Dela Gothic One', 'DotGothic16', 'Yomogi'];
  // ページの <link> に入れていないフォント。使うときだけ読む
  const LAZY = { 'DotGothic16': 'DotGothic16', 'Yomogi': 'Yomogi', 'Klee One': 'Klee+One:wght@600', 'M PLUS 1 Code': 'M+PLUS+1+Code:wght@500;700' };
  const lazied = {};
  function needFont(name) {
    if (!LAZY[name]) return null;
    return lazied[name] || (lazied[name] = new Promise(ok => {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.onload = l.onerror = () => ok();
      l.href = `https://fonts.googleapis.com/css2?family=${LAZY[name]}&display=swap`;
      document.head.appendChild(l);
    }));
  }
  // 表のマスの色
  const CELL_COLORS = {
    a: { name: 'テーマの色', rgb: null },
    r: { name: '赤', rgb: [255, 82, 82] },
    o: { name: 'オレンジ', rgb: [255, 150, 50] },
    y: { name: '黄', rgb: [255, 212, 59] },
    g: { name: '緑', rgb: [64, 200, 120] },
    b: { name: '青', rgb: [70, 140, 255] },
    p: { name: '紫', rgb: [170, 110, 255] },
    k: { name: 'グレー', rgb: [140, 140, 150] },
  };
  const POS = ['tl', 'tc', 'tr', 'cl', 'cc', 'cr', 'bl', 'bc', 'br'];
  const LIMITS = { panels: 30, rows: 60, cols: 20, cell: 200, items: 100, counters: 12, lines: 30, laps: 50, memo: 4000, img: 60000, fx: 24 };

  const newId = () => 'p' + Math.random().toString(36).slice(2, 8) + (Date.now() % 1296).toString(36);
  const str = (v, max) => (typeof v === 'string' ? v : v == null ? '' : String(v)).slice(0, max);
  const num = (v, def, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
  const pick = (v, list, def) => (list.includes(v) ? v : def);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 小さな画像（アイコン）。data URL だけ
  const img = v => (typeof v === 'string' && /^data:image\/(png|webp|jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= LIMITS.img ? v : '');

  // ── 演出（絵と音は fx-core.js） ──
  const F = global.FxCore;
  function newFx(k) {
    const d = F.KINDS[k] || F.KINDS.ok;
    return { k: F.KINDS[k] ? k : 'ok', name: d.name, t: d.t, ...(d.t2 != null ? { t2: d.t2 } : {}), c: '', se: d.se };
  }
  function normFx(src) {
    const d = newFx(src && src.k);
    if (!src) return d;
    const o = { k: d.k, name: str(src.name == null ? d.name : src.name, 20), t: str(src.t == null ? d.t : src.t, 40), c: /^#[0-9a-f]{6}$/i.test(src.c || '') ? src.c.toLowerCase() : '', se: src.se === '' || F.SE[src.se] ? src.se : d.se };
    if (d.t2 != null) o.t2 = str(src.t2 == null ? d.t2 : src.t2, 40);
    return o;
  }
  // 流す合図。中身と一緒に保存・送信され、OBS のページは id が変わったら1回だけ流す。i が -1 なら止める
  const fireFx = (p, i, now) => { p.fire = { i, id: newId(), at: now || Date.now() }; };

  // ── 新しいパネル ──
  function newPanel(type) {
    const base = { id: newId(), type, title: '', showTitle: true, fs: 30, width: 0, pos: 'tl' };
    if (type === 'table') {
      return {
        ...base, title: '戦績',
        cols: [{ align: 'left' }, { align: 'center' }, { align: 'center' }],
        rows: [
          [{ t: 'キャラ' }, { t: '勝ち' }, { t: '負け' }],
          [{ t: '' }, { t: '0' }, { t: '0' }],
          [{ t: '' }, { t: '0' }, { t: '0' }],
        ],
        head: true, headCol: false, lines: 'rows', stripe: true,
      };
    }
    if (type === 'check') {
      return { ...base, title: 'やること', items: [{ t: '', done: false }], done: 'strike', count: true, bar: true };
    }
    if (type === 'counter') {
      return { ...base, title: '', showTitle: false, fs: 40, items: [{ label: 'デス', value: 0, step: 1, goal: '', unit: '' }], layout: 'row', rate: false, rateLabel: '勝率' };
    }
    if (type === 'timer') {
      return { ...base, title: '', showTitle: false, fs: 48, pos: 'tc', mode: 'up', dur: 300, target: '21:00', run: false, at: 0, acc: 0, laps: [], ms: false, endText: '' };
    }
    if (type === 'memo') {
      return { ...base, title: 'メモ', text: '', private: false };
    }
    if (type === 'fx') {
      return { ...base, title: '演出', showTitle: false, pos: 'cc', items: Object.keys(F.KINDS).map(newFx), font: 'Mochiy Pop One', size: 100, dim: 100, amt: 100, vol: 70 };
    }
    return { ...base, title: '', showTitle: false, fs: 30, width: -1, pos: 'bl', lines: ['ここにお知らせを書きます'], badge: 'INFO', mode: 'scroll', speed: 120, interval: 6 };
  }

  function defaults() {
    return { v: 1, theme: 'simple', accent: '', font: '', alpha: 85, panels: [] };
  }

  function normPanel(p) {
    if (!p || typeof p !== 'object' || !TYPES[p.type]) return null;
    const d = newPanel(p.type);
    const o = {
      id: typeof p.id === 'string' && /^[\w-]{1,20}$/.test(p.id) ? p.id : d.id,
      type: p.type,
      title: str(p.title, 60),
      showTitle: p.showTitle == null ? d.showTitle : !!p.showTitle,
      fs: num(p.fs, d.fs, 10, 160),
      width: num(p.width, d.width, -1, 3840),
      pos: pick(p.pos, POS, d.pos),
    };
    if (p.hidden) o.hidden = true;
    if (p.look && typeof p.look === 'object') o.look = normLook(p.look);
    if (p.type === 'table') {
      let rows = Array.isArray(p.rows) ? p.rows.slice(0, LIMITS.rows) : d.rows;
      const nCols = Math.min(LIMITS.cols, Math.max(1, ...rows.map(r => (Array.isArray(r) ? r.length : 0)), Array.isArray(p.cols) ? p.cols.length : 0));
      if (!rows.length) rows = [[]];
      o.rows = rows.map(r => Array.from({ length: nCols }, (_, c) => {
        const x = Array.isArray(r) ? r[c] : null;
        const cell = { t: str(x && x.t, LIMITS.cell) };
        if (x && CELL_COLORS[x.c]) cell.c = x.c;
        if (x && x.b) cell.b = true;
        const im = img(x && x.img);
        if (im) cell.img = im;
        return cell;
      }));
      o.cols = Array.from({ length: nCols }, (_, c) => ({ align: pick(Array.isArray(p.cols) && p.cols[c] && p.cols[c].align, ['left', 'center', 'right'], 'left') }));
      o.head = p.head == null ? true : !!p.head;
      o.headCol = !!p.headCol;
      o.lines = pick(p.lines, ['all', 'rows', 'none'], 'rows');
      o.stripe = p.stripe == null ? true : !!p.stripe;
    } else if (p.type === 'check') {
      o.items = (Array.isArray(p.items) ? p.items : d.items).slice(0, LIMITS.items).map(x => {
        const it = { t: str(x && x.t, LIMITS.cell), done: !!(x && x.done) };
        const im = img(x && x.img);
        if (im) it.img = im;
        return it;
      });
      if (!o.items.length) o.items = [{ t: '', done: false }];
      o.done = pick(p.done, ['strike', 'dim', 'hide'], 'strike');
      o.count = p.count == null ? true : !!p.count;
      o.bar = p.bar == null ? true : !!p.bar;
      o.now = !!p.now;
    } else if (p.type === 'counter') {
      o.items = (Array.isArray(p.items) ? p.items : d.items).slice(0, LIMITS.counters).map(x => {
        const it = {
          label: str(x && x.label, 40),
          value: Math.round(num(x && x.value, 0, -999999999, 999999999)),
          step: Math.round(num(x && x.step, 1, 1, 1000000)),
          goal: str(x && x.goal, 12).replace(/[^\d-]/g, ''),
          unit: str(x && x.unit, 10),
        };
        const im = img(x && x.img);
        if (im) it.img = im;
        return it;
      });
      if (!o.items.length) o.items = d.items;
      o.layout = pick(p.layout, ['row', 'col'], 'row');
      o.rate = !!p.rate;
      o.rateLabel = p.rateLabel == null ? d.rateLabel : str(p.rateLabel, 20);
      o.pop = p.pop == null ? true : !!p.pop;
    } else if (p.type === 'timer') {
      o.mode = pick(p.mode, ['up', 'down', 'clock'], 'up');
      o.dur = Math.round(num(p.dur, d.dur, 1, 360000));
      o.target = /^([01]?\d|2[0-3]):[0-5]\d$/.test(p.target || '') ? p.target : d.target;
      o.run = !!p.run;
      o.at = num(p.at, 0, 0, 1e14);
      o.acc = num(p.acc, 0, -1e12, 1e12); // −1分（残りを増やす）でマイナスになる
      o.laps = (Array.isArray(p.laps) ? p.laps : []).slice(-LIMITS.laps).map(x => ({ t: str(x && x.t, 40), ms: num(x && x.ms, 0, 0, 1e12) }));
      o.ms = !!p.ms;
      o.endText = str(p.endText, 40);
    } else if (p.type === 'memo') {
      o.text = str(p.text, LIMITS.memo);
      o.private = !!p.private;
    } else if (p.type === 'fx') {
      o.items = (Array.isArray(p.items) ? p.items : d.items).slice(0, LIMITS.fx).map(normFx);
      o.font = F.FONTS[p.font] ? p.font : d.font;
      o.size = Math.round(num(p.size, d.size, 50, 130));
      o.dim = Math.round(num(p.dim, d.dim, 0, 100));
      o.amt = Math.round(num(p.amt, d.amt, 20, 100));
      o.vol = Math.round(num(p.vol, d.vol, 0, 100));
      if (p.fire && typeof p.fire === 'object') o.fire = { i: Math.round(num(p.fire.i, -1, -1, LIMITS.fx)), id: str(p.fire.id, 20), at: num(p.fire.at, 0, 0, 1e14) };
    } else {
      o.lines = (Array.isArray(p.lines) ? p.lines : d.lines).slice(0, LIMITS.lines).map(t => str(t, LIMITS.cell));
      o.badge = p.badge == null ? d.badge : str(p.badge, 20);
      o.mode = pick(p.mode, ['scroll', 'rotate', 'fixed'], 'scroll');
      o.speed = num(p.speed, d.speed, 20, 600);
      o.interval = num(p.interval, d.interval, 2, 120);
    }
    return o;
  }

  // 見た目（テーマ・色・文字・背景の濃さ）。全体の設定と、パネルごとの look で同じ形
  function normLook(src) {
    const d = defaults();
    return {
      theme: THEMES[src.theme] ? src.theme : d.theme,
      accent: /^#[0-9a-f]{6}$/i.test(src.accent || '') ? src.accent.toLowerCase() : '',
      font: FONTS[src.font] != null ? src.font : '',
      alpha: Math.round(num(src.alpha, d.alpha, 0, 100)),
    };
  }
  // パネルに使う見た目（パネルだけの見た目があればそれ、なければ全体）
  const lookOf = (data, p) => (p && p.look ? p.look : { theme: data.theme, accent: data.accent, font: data.font, alpha: data.alpha });

  function normalize(src) {
    const d = defaults();
    if (!src || typeof src !== 'object') return d;
    const out = { ...d, ...normLook(src) };
    const seen = new Set();
    out.panels = (Array.isArray(src.panels) ? src.panels : []).slice(0, LIMITS.panels).map(normPanel).filter(p => {
      if (!p) return false;
      while (seen.has(p.id)) p.id = newId();
      seen.add(p.id);
      return true;
    });
    return out;
  }

  const load = () => { try { return normalize(JSON.parse(localStorage.getItem(STORE_KEY) || 'null')); } catch (e) { return defaults(); } };
  const save = data => { try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); return true; } catch (e) { return false; } };

  // ── 色 ──
  const hexRgb = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return [0, 0, 0]; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
  const lum = rgb => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); };
  const darken = (rgb, k) => rgb.map(v => Math.round(v * k));

  function lookVars(data) {
    const th = THEMES[data.theme] || THEMES.simple;
    const accent = data.accent || th.accent;
    const A = hexRgb(accent);
    const al = (data.alpha / 100 * (th.a || 1)).toFixed(2);
    const bgs = [th.bg, th.bg2, th.bg3].filter(Boolean).map(c => rgba(hexRgb(c), al));
    const bg = bgs.length > 1 ? `linear-gradient(160deg,${bgs.join(',')})` : bgs[0] || 'transparent';
    const font = data.font || th.font;
    const tfont = data.font || th.title;
    const v = {
      '--dp-bg': bg,
      '--dp-al': al,
      '--dp-fg': th.fg,
      '--dp-sub': th.sub,
      '--dp-line': th.line,
      '--dp-head': th.head,
      '--dp-accent': accent,
      '--dp-accent-soft': rgba(A, 0.22),
      '--dp-accent-glow': rgba(A, 0.55),
      '--dp-accent-dark': rgba(darken(A, 0.75), 1),
      '--dp-on-accent': lum(A) > 0.45 ? '#16161c' : '#ffffff',
      '--dp-radius': th.radius + 'em',
      '--dp-border': th.border,
      '--dp-shadow': data.alpha < 15 && th.bg && !th.keep ? 'none' : th.shadow,
      '--dp-font': `"${font}", "Hiragino Sans", "Meiryo", sans-serif`,
      '--dp-tfont': `"${tfont}", "Hiragino Sans", "Meiryo", sans-serif`,
      '--dp-tw': THIN.includes(data.font) ? 400 : (data.font ? 900 : th.tw),
      '--dp-bw': THIN.includes(data.font) ? 400 : (data.font ? Math.max(700, th.bw) : th.bw),
    };
    return Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';');
  }

  function cellBg(key, data) {
    const c = CELL_COLORS[key];
    if (!c) return '';
    const th = THEMES[data.theme] || THEMES.simple;
    const light = th.bg && lum(hexRgb(th.bg)) > 0.5;
    const rgb = c.rgb || hexRgb(data.accent || th.accent);
    return rgba(rgb, light ? 0.28 : 0.42);
  }

  // ── HTML を作る ──
  const nl = t => esc(t).replace(/\n/g, '<br>');
  const fmtNum = n => n.toLocaleString('ja-JP');
  const ic = v => (v ? `<img class="dp-ic" src="${v}" alt="">` : '');

  function countText(p) {
    if (p.type !== 'check') return '';
    const items = p.items.filter(x => x.t.trim());
    return `${items.filter(x => x.done).length} / ${items.length}`;
  }

  function bodyTable(p, data) {
    const rows = p.rows.map((r, ri) => {
      const cells = r.map((cell, ci) => {
        const th = (p.head && ri === 0) || (p.headCol && ci === 0);
        const tag = th ? 'th' : 'td';
        const st = [`text-align:${p.cols[ci].align}`];
        if (cell.c) st.push(`background:${cellBg(cell.c, data)}`);
        const cls = [cell.b ? 'b' : ''].filter(Boolean).join(' ');
        return `<${tag} data-k="${ri}-${ci}"${cls ? ` class="${cls}"` : ''} style="${st.join(';')}">${ic(cell.img)}${cell.t ? nl(cell.t) : (cell.img ? '' : '&nbsp;')}</${tag}>`;
      }).join('');
      return `<tr class="${p.head && ri === 0 ? 'hr' : ''}">${cells}</tr>`;
    }).join('');
    return `<table class="dp-table ln-${p.lines}${p.stripe ? ' stripe' : ''}${p.head ? ' has-head' : ''}">${rows}</table>`;
  }

  function bodyCheck(p) {
    const items = p.items.map((x, i) => ({ ...x, i })).filter(x => x.t.trim() && !(p.done === 'hide' && x.done));
    const total = p.items.filter(x => x.t.trim()).length;
    const done = p.items.filter(x => x.t.trim() && x.done).length;
    const bar = p.bar && total ? `<div class="dp-bar"><i style="width:${(done / total * 100).toFixed(1)}%"></i></div>` : '';
    // 今これ：まだ終わっていない最初の項目
    const nowI = p.now ? p.items.findIndex(x => x.t.trim() && !x.done) : -1;
    const list = items.length
      ? `<ul class="dp-check dn-${p.done}">${items.map(x => `<li data-k="${x.i}" class="${[x.done ? 'done' : '', x.i === nowI ? 'now' : ''].join(' ').trim()}"><span class="dp-box">${x.done ? '✓' : ''}</span>${ic(x.img)}<span class="dp-txt">${nl(x.t)}</span>${x.i === nowI ? '<span class="dp-now">NOW</span>' : ''}</li>`).join('')}</ul>`
      : (total ? '<div class="dp-empty">ぜんぶ終わり！</div>' : '<div class="dp-empty">（まだ何もありません）</div>');
    return bar + list;
  }

  function bodyCounter(p) {
    const cells = p.items.map((x, i) => {
      const goal = x.goal !== '' && Number.isFinite(Number(x.goal)) ? Number(x.goal) : null;
      const reached = goal != null && x.value >= goal && goal > 0;
      const bar = goal != null && goal > 0 ? `<div class="dp-bar"><i style="width:${Math.min(100, Math.max(0, x.value / goal * 100)).toFixed(1)}%"></i></div>` : '';
      return `<div class="dp-ct${reached ? ' reached' : ''}" data-k="${i}">
        ${x.label || x.img ? `<div class="dp-ct-label">${ic(x.img)}${esc(x.label)}</div>` : ''}
        <div class="dp-ct-val"><b>${fmtNum(x.value)}</b>${x.unit ? `<small>${esc(x.unit)}</small>` : ''}${goal != null ? `<span class="dp-ct-goal">/ ${fmtNum(goal)}</span>` : ''}</div>
        ${bar}
      </div>`;
    });
    if (p.rate && p.items.length >= 2) {
      const w = p.items[0].value, l = p.items[1].value;
      const r = w + l > 0 ? (w / (w + l) * 100) : null;
      cells.push(`<div class="dp-ct dp-rate" data-k="rate">
        ${p.rateLabel ? `<div class="dp-ct-label">${esc(p.rateLabel)}</div>` : ''}
        <div class="dp-ct-val"><b>${r == null ? '—' : r.toFixed(1)}</b><small>%</small></div>
      </div>`);
    }
    return `<div class="dp-counters ly-${p.layout}">${cells.join('')}</div>`;
  }

  function bodyTelop(p) {
    const lines = p.lines.map(t => t.trim()).filter(Boolean);
    const badge = p.badge ? `<span class="dp-badge">${esc(p.badge)}</span>` : '';
    let inner;
    if (!lines.length) inner = '<div class="dp-tl-line on">&nbsp;</div>';
    else if (p.mode === 'scroll') inner = `<div class="dp-tl-track">${lines.map(t => `<span>${esc(t)}</span>`).join('<span class="dp-tl-sep">◆</span>')}</div>`;
    else if (p.mode === 'rotate') inner = lines.map((t, i) => `<div class="dp-tl-line${i ? '' : ' on'}">${esc(t)}</div>`).join('');
    else inner = lines.map(t => `<div class="dp-tl-fixed">${esc(t)}</div>`).join('');
    return `<div class="dp-telop md-${p.mode}">${badge}<div class="dp-tl-win">${inner}</div></div>`;
  }

  // ── タイマー ──
  // 今の時間（ミリ秒）。up は経った時間、down は残り、clock は決めた時刻までの残り
  function timerMs(p, now) {
    now = now || Date.now();
    if (p.mode === 'clock') {
      const [h, m] = p.target.split(':').map(Number);
      const t = new Date(now); t.setHours(h, m, 0, 0);
      return Math.max(0, t.getTime() - now);
    }
    const el = p.acc + (p.run && p.at ? now - p.at : 0);
    return p.mode === 'down' ? Math.max(0, p.dur * 1000 - el) : el;
  }
  const timerElapsed = (p, now) => p.acc + (p.run && p.at ? (now || Date.now()) - p.at : 0);
  function fmtMs(ms, withMs, down) {
    // 残りは切り上げ（0:01 の次が 0:00 で終わり）、経った時間は切り捨て
    const t = withMs ? Math.floor(ms / 100) : (down ? Math.ceil(ms / 1000) : Math.floor(ms / 1000));
    const sec = withMs ? Math.floor(t / 10) : t;
    const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
    const pad = n => String(n).padStart(2, '0');
    let out = h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
    if (withMs) out += `.${t % 10}`;
    return out;
  }
  const timerText = (p, now) => fmtMs(timerMs(p, now), p.ms, p.mode !== 'up');
  const timerEnded = (p, now) => p.mode !== 'up' && timerMs(p, now) <= 0 && (p.mode === 'clock' || p.run || p.acc !== 0);
  const timerTicking = p => p.mode === 'clock' || p.run;

  function bodyTimer(p) {
    const ended = timerEnded(p);
    const laps = p.mode === 'up' && p.laps.length ? `<ol class="dp-laps">${p.laps.map((x, i) => {
      const prev = i ? p.laps[i - 1].ms : 0;
      return `<li><span class="dp-lap-t">${esc(x.t || `${i + 1}`)}</span><span class="dp-lap-d">${fmtMs(x.ms - prev, p.ms)}</span><span class="dp-lap-a">${fmtMs(x.ms, p.ms)}</span></li>`;
    }).join('')}</ol>` : '';
    const end = ended && p.endText ? `<div class="dp-tm-end">${esc(p.endText)}</div>` : '';
    return `<div class="dp-timer${ended ? ' ended' : ''}${p.run || p.mode === 'clock' ? ' running' : ''}"><div class="dp-tm-val">${timerText(p)}</div>${end}${laps}</div>`;
  }

  // ── メモ（# 見出し・「- 」箇条書き・**太字**） ──
  function bodyMemo(p) {
    const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const out = [];
    let ul = false;
    for (const line of p.text.split('\n')) {
      const m = /^\s*(?:[-・*]|・)\s+(.*)$/.exec(line) || /^\s*・(.*)$/.exec(line);
      if (m) { if (!ul) { out.push('<ul class="dp-memo-ul">'); ul = true; } out.push(`<li>${inl(m[1])}</li>`); continue; }
      if (ul) { out.push('</ul>'); ul = false; }
      if (/^#\s+/.test(line)) out.push(`<div class="dp-memo-h">${inl(line.replace(/^#\s+/, ''))}</div>`);
      else if (!line.trim()) out.push('<div class="dp-memo-sp"></div>');
      else out.push(`<div>${inl(line)}</div>`);
    }
    if (ul) out.push('</ul>');
    return `<div class="dp-memo">${out.join('') || '<div class="dp-empty">（まだ何もありません）</div>'}</div>`;
  }

  // OBS に出さないパネル（隠している・自分だけのメモ）
  const offAir = p => !!(p.hidden || (p.type === 'memo' && p.private));

  function html(p, data) {
    data = lookOf(data, p);
    const body = p.type === 'table' ? bodyTable(p, data) : p.type === 'check' ? bodyCheck(p) : p.type === 'counter' ? bodyCounter(p)
      : p.type === 'timer' ? bodyTimer(p) : p.type === 'memo' ? bodyMemo(p) : bodyTelop(p);
    const sub = p.type === 'check' && p.count ? `<span class="dp-title-sub">${countText(p)}</span>` : '';
    const title = p.showTitle && (p.title || sub) ? `<div class="dp-title"><span>${esc(p.title)}</span>${sub}</div>` : '';
    const w = p.width > 0 ? `width:${p.width}px;` : '';
    return `<div class="dp dp-th-${data.theme} dp-type-${p.type}${p.width < 0 ? ' full' : ''}${p.width ? ' sized' : ''}" style="${esc(`${lookVars(data)};font-size:${p.fs}px;${w}`)}">${title}<div class="dp-body">${body}</div></div>`;
  }

  // ── スタイル（1回だけ入れる） ──
  const CSS = `
.dp-host{position:relative;overflow:hidden;display:flex;box-sizing:border-box}
.dp-host[data-pos^=t]{align-items:flex-start}.dp-host[data-pos^=c]{align-items:center}.dp-host[data-pos^=b]{align-items:flex-end}
.dp-host[data-pos$=l]{justify-content:flex-start}.dp-host[data-pos$=c]{justify-content:center}.dp-host[data-pos$=r]{justify-content:flex-end}
.dp,.dp *{box-sizing:border-box}
.dp{flex:none;font-family:var(--dp-font);font-weight:var(--dp-bw);color:var(--dp-fg);background:var(--dp-bg);border:var(--dp-border);border-radius:var(--dp-radius);box-shadow:var(--dp-shadow);padding:.55em .7em;line-height:1.35;max-width:100%;letter-spacing:.02em}
.dp.full{width:100%}
/* 幅を決めたときだけ、表を幅いっぱいに（中身に合わせるときに 100% にすると、画面の幅まで広がる） */
.dp.sized .dp-table{width:100%}
.dp-th-text{padding:.2em .3em;text-shadow:0 0 .12em #000,0 0 .12em #000,0 .06em .2em rgba(0,0,0,.8)}
.dp-title{display:flex;align-items:baseline;gap:.6em;font-family:var(--dp-tfont);font-weight:var(--dp-tw);font-size:.78em;color:var(--dp-accent);margin:0 .1em .35em;letter-spacing:.06em}
.dp-th-text .dp-title{color:var(--dp-accent)}
.dp-title-sub{margin-left:auto;white-space:nowrap;color:var(--dp-sub);font-family:var(--dp-font);font-weight:var(--dp-bw);font-variant-numeric:tabular-nums}
.dp-bar{height:.28em;border-radius:1em;background:var(--dp-line);overflow:hidden;margin:.1em 0 .45em}
.dp-bar i{display:block;height:100%;background:var(--dp-accent);border-radius:inherit;transition:width .5s ease}
.dp-th-neon .dp-bar i{box-shadow:0 0 .4em var(--dp-accent-glow)}
/* メッセージ窓 */
.dp-th-rpg{padding:.65em .85em}
.dp-th-rpg .dp-title::before{content:'▶';font-size:.7em;margin-right:-.2em}
/* ドット絵：角が欠けた枠（影で描く）・カクカクした部品 */
.dp-th-dot{margin:.14em}
.dp-th-dot .dp-box,.dp-th-dot .dp-bar,.dp-th-dot .dp-badge,.dp-th-dot .dp-now,.dp-th-dot .dp-check li.now,.dp-th-dot .dp-ic{border-radius:0}
.dp-th-dot .dp-bar i{border-radius:0;transition-timing-function:steps(8)}
.dp-th-dot .dp-bar{background:repeating-linear-gradient(90deg,var(--dp-line) 0 .42em,transparent .42em .5em)}
.dp-th-dot .dp-bar i{background:repeating-linear-gradient(90deg,var(--dp-accent) 0 .42em,transparent .42em .5em)}
/* 黒板：チョークの消し跡・点線 */
.dp-th-board{position:relative}
.dp-th-board::before{content:'';position:absolute;inset:0;opacity:var(--dp-al);pointer-events:none;background:radial-gradient(ellipse 45% 30% at 22% 28%,rgba(255,255,255,.1),transparent),radial-gradient(ellipse 40% 34% at 78% 72%,rgba(255,255,255,.08),transparent),radial-gradient(ellipse 30% 16% at 62% 20%,rgba(255,255,255,.06),transparent)}
.dp-th-board .dp-title{font-size:.9em;border-bottom:.06em dashed var(--dp-accent);padding-bottom:.1em}
.dp-th-board .dp-table.ln-rows tr+tr:not(.hr) :is(td,th){border-top-style:dashed}
.dp-th-board .dp-bar{border:.04em solid var(--dp-line);background:none}
/* 手帳：方眼の紙・上にマスキングテープ */
.dp-th-note{position:relative;padding-top:.8em}
.dp-th-note::after{content:'';position:absolute;inset:0;z-index:-1;border-radius:inherit;opacity:var(--dp-al);pointer-events:none;background:repeating-linear-gradient(0deg,rgba(90,130,190,.13) 0 1px,transparent 1px .7em),repeating-linear-gradient(90deg,rgba(90,130,190,.13) 0 1px,transparent 1px .7em)}
.dp-th-note{isolation:isolate}
.dp-th-note::before{content:'';position:absolute;top:-.15em;left:50%;width:4.2em;max-width:60%;height:.72em;transform:translateX(-50%) rotate(-1.6deg);background:repeating-linear-gradient(115deg,rgba(255,255,255,.35) 0 .2em,transparent .2em .5em),var(--dp-accent-glow);clip-path:polygon(0 0,100% 0,98.5% 20%,100% 40%,98.5% 60%,100% 80%,98.5% 100%,0 100%,1.5% 80%,0 60%,1.5% 40%,0 20%);pointer-events:none}
.dp-th-note.dp-type-telop{padding-top:.55em;padding-left:1em;border-left:.35em solid var(--dp-accent)}
.dp-th-note.dp-type-telop::before{display:none}
/* ゆめかわ */
.dp-th-yume .dp-title::before{content:'♡';margin-right:-.25em}
.dp-th-yume .dp-title::after{content:'✦';order:1;font-size:.8em;opacity:.7;margin-left:-.25em}
.dp-th-yume .dp-title-sub{order:2}
.dp-th-yume .dp-box{border-radius:50%}
.dp-th-yume .dp-bar{background:rgba(255,255,255,.75)}
.dp-th-yume .dp-bar i{background:linear-gradient(90deg,#ff9ecb,var(--dp-accent))}
/* サイバー：左上と右下のかぎ・横の走査線 */
.dp-th-cyber{position:relative;background-image:repeating-linear-gradient(0deg,rgba(196,255,69,calc(.05*var(--dp-al))) 0 1px,transparent 1px 4px),var(--dp-bg)}
.dp-th-cyber::before,.dp-th-cyber::after{content:'';position:absolute;width:.9em;height:.9em;border:.12em solid var(--dp-accent);pointer-events:none}
.dp-th-cyber::before{left:-1px;top:-1px;border-right:0;border-bottom:0}
.dp-th-cyber::after{right:-1px;bottom:-1px;border-left:0;border-top:0}
.dp-th-cyber .dp-title::before{content:'//';opacity:.6;margin-right:-.2em}
.dp-th-cyber :is(.dp-box,.dp-bar,.dp-bar i,.dp-badge,.dp-now){border-radius:0}
.dp-th-cyber .dp-tm-val,.dp-th-cyber .dp-ct-val b{text-shadow:0 0 .35em var(--dp-accent-soft)}
/* 高級感：見出しは真ん中、左右に線 */
.dp-th-lux{padding:.7em .95em}
.dp-th-lux .dp-title{align-items:center;letter-spacing:.14em}
.dp-th-lux .dp-title::after{content:'';flex:1;min-width:1em;height:1px;background:linear-gradient(90deg,var(--dp-accent),transparent)}
.dp-th-lux .dp-title-sub{order:2;margin-left:0}
.dp-th-lux .dp-bar{height:.16em}
/* すりガラスふう */
.dp-th-glass{text-shadow:0 .04em .16em rgba(15,25,45,.65)}
.dp-th-glass .dp-box{text-shadow:none}
/* 表 */
.dp-table{border-collapse:collapse;font-variant-numeric:tabular-nums}
.dp-table th,.dp-table td{padding:.28em .6em;white-space:nowrap;vertical-align:middle;transition:background .3s}
.dp-table th{font-family:var(--dp-tfont);font-weight:var(--dp-tw);color:var(--dp-sub);font-size:.82em}
.dp-table tr.hr th{color:var(--dp-accent);border-bottom:.08em solid var(--dp-accent)}
.dp-table .b{font-weight:900;color:var(--dp-fg)}
.dp-table th.b{color:var(--dp-fg)}
.dp-table.ln-rows tr+tr:not(.hr) td,.dp-table.ln-rows tr+tr:not(.hr) th{border-top:.04em solid var(--dp-line)}
.dp-table.ln-all td,.dp-table.ln-all th{border:.04em solid var(--dp-line)}
.dp-table.ln-all tr.hr th{border-bottom:.08em solid var(--dp-accent)}
.dp-table.stripe tr:nth-child(even) td{background-color:var(--dp-head)}
.dp-table.stripe.has-head tr:nth-child(even) td{background-color:transparent}
.dp-table.stripe.has-head tr:nth-child(odd):not(.hr) td{background-color:var(--dp-head)}
.dp-table td[style*=background],.dp-table th[style*=background]{background-clip:padding-box}
/* チェックリスト */
.dp-check{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.18em}
.dp-check li{display:flex;align-items:flex-start;gap:.5em;padding:.12em .1em;transition:opacity .4s}
.dp-box{flex:none;width:1em;height:1em;margin-top:.17em;border:.09em solid var(--dp-sub);border-radius:.22em;display:grid;place-items:center;font-size:.95em;line-height:1;color:var(--dp-on-accent);font-weight:900}
.dp-check li.done .dp-box{background:var(--dp-accent);border-color:var(--dp-accent)}
.dp-txt{position:relative}
.dp-check.dn-strike li.done .dp-txt{color:var(--dp-sub)}
.dp-check.dn-strike li.done .dp-txt::after{content:'';position:absolute;left:-.1em;right:-.1em;top:55%;height:.09em;background:currentColor;transform-origin:left}
.dp-check.dn-strike li.just .dp-txt::after{animation:dp-strike .35s ease both}
.dp-check.dn-dim li.done{opacity:.4}
.dp-empty{color:var(--dp-sub);font-size:.8em;padding:.2em}
@keyframes dp-strike{from{transform:scaleX(0)}to{transform:scaleX(1)}}
/* カウンター */
.dp-counters{display:flex;gap:.4em 1.1em}
.dp-counters.ly-col{flex-direction:column}
.dp-counters.ly-row{flex-wrap:wrap}
.dp-ct{min-width:0}
.dp-counters.ly-col .dp-ct{display:grid;grid-template-columns:auto auto;align-items:baseline;justify-content:space-between;gap:0 1em}
.dp-counters.ly-col .dp-ct .dp-bar{grid-column:1/-1;margin-top:0}
.dp-ct-label{font-size:.5em;color:var(--dp-sub);font-family:var(--dp-tfont);font-weight:var(--dp-tw);letter-spacing:.08em;white-space:nowrap}
.dp-counters.ly-col .dp-ct-label{font-size:.6em}
.dp-ct-val{white-space:nowrap;font-variant-numeric:tabular-nums;line-height:1.1}
.dp-ct-val b{font-family:var(--dp-tfont);font-weight:var(--dp-tw);display:inline-block}
.dp-ct-val small{font-size:.5em;margin-left:.15em;color:var(--dp-sub)}
.dp-ct-goal{font-size:.5em;margin-left:.35em;color:var(--dp-sub)}
.dp-ct.reached .dp-ct-val b{color:var(--dp-accent)}
.dp-rate .dp-ct-val b{color:var(--dp-accent)}
.dp-ct .dp-bar{height:.12em;margin:.15em 0 0}
.dp-ct.bump .dp-ct-val b{animation:dp-bump .45s cubic-bezier(.3,1.6,.5,1)}
.dp-ct.bump-down .dp-ct-val b{animation:dp-bump-down .4s ease}
@keyframes dp-bump{0%{transform:scale(1)}35%{transform:scale(1.35);color:var(--dp-accent)}100%{transform:scale(1)}}
@keyframes dp-bump-down{0%{transform:translateY(0)}35%{transform:translateY(.12em);opacity:.5}100%{transform:translateY(0)}}
/* 変わったところ */
.dp .flash{animation:dp-flash 1.2s ease}
@keyframes dp-flash{0%,30%{box-shadow:inset 0 0 0 .1em var(--dp-accent);background-color:var(--dp-accent-soft)}}
.dp-check li.just .dp-box{animation:dp-pop .4s cubic-bezier(.3,1.6,.5,1)}
@keyframes dp-pop{0%{transform:scale(.4)}100%{transform:scale(1)}}
/* テロップ */
.dp-telop{display:flex;align-items:center;gap:.6em;min-width:0}
.dp-badge{flex:none;background:var(--dp-accent);color:var(--dp-on-accent);font-family:var(--dp-tfont);font-weight:var(--dp-tw);font-size:.7em;padding:.2em .7em;border-radius:calc(var(--dp-radius) * .8);letter-spacing:.08em;text-shadow:none}
.dp-tl-win{position:relative;flex:1;min-width:0;overflow:hidden;white-space:nowrap}
.dp-telop.md-fixed .dp-tl-win{white-space:normal}
.dp-tl-fixed+.dp-tl-fixed{margin-top:.15em}
.dp-tl-track{display:inline-flex;gap:1.2em;will-change:transform}
.dp-tl-sep{color:var(--dp-accent);font-size:.6em;align-self:center}
.dp-telop.md-rotate .dp-tl-win{display:grid}
.dp-tl-line{grid-area:1/1;opacity:0;transform:translateY(.4em);transition:opacity .45s,transform .45s;overflow:hidden;text-overflow:ellipsis}
.dp-tl-line.on{opacity:1;transform:none}
.dp-telop.md-rotate .dp-tl-win{min-height:1.35em}
/* 画像（アイコン） */
.dp-ic{height:1.25em;width:auto;max-width:2.5em;vertical-align:-.28em;margin-right:.3em;border-radius:.15em;object-fit:contain}
.dp-check .dp-ic{flex:none;margin:.05em 0 0}
.dp-ct-label .dp-ic{height:1.6em;vertical-align:-.45em}
/* 今これ */
.dp-check li.now{background:var(--dp-accent-soft);border-radius:.25em;box-shadow:inset .15em 0 0 var(--dp-accent)}
.dp-now{flex:none;align-self:center;margin-left:auto;padding:.05em .45em;border-radius:.3em;background:var(--dp-accent);color:var(--dp-on-accent);font-size:.5em;font-weight:900;letter-spacing:.1em;text-shadow:none;animation:dp-blink 1.6s ease-in-out infinite}
@keyframes dp-blink{50%{opacity:.55}}
/* ＋1 のふきだし */
.dp-ct-val{position:relative}
.dp-plus{position:absolute;left:100%;top:-.2em;margin-left:.1em;font-size:.55em;font-weight:900;color:var(--dp-accent);white-space:nowrap;pointer-events:none;animation:dp-float 1.1s ease-out forwards}
.dp-plus.minus{color:var(--dp-sub)}
@keyframes dp-float{0%{opacity:0;transform:translateY(.3em) scale(.7)}15%{opacity:1;transform:translateY(0) scale(1.1)}100%{opacity:0;transform:translateY(-1.1em) scale(1)}}
/* タイマー */
.dp-timer{text-align:center}
.dp-tm-val{font-family:var(--dp-tfont);font-weight:var(--dp-tw);font-variant-numeric:tabular-nums;line-height:1.1;letter-spacing:.03em;white-space:nowrap}
.dp-timer:not(.running) .dp-tm-val{opacity:.75}
.dp-timer.ended .dp-tm-val{color:var(--dp-accent);opacity:1;animation:dp-blink 1s ease-in-out infinite}
.dp-tm-end{font-size:.45em;color:var(--dp-accent);margin-top:.1em}
.dp-laps{list-style:none;margin:.35em 0 0;padding:0;font-size:.4em;text-align:left;font-variant-numeric:tabular-nums}
.dp-laps li{display:grid;grid-template-columns:1fr auto auto;gap:0 1.2em;padding:.12em 0;border-top:.06em solid var(--dp-line)}
.dp-lap-t{color:var(--dp-sub)}
.dp-lap-a{color:var(--dp-sub)}
/* メモ */
.dp-memo{font-size:.8em;line-height:1.55;white-space:normal;overflow-wrap:anywhere}
.dp-type-memo{max-width:min(100%,30em)}
.dp-type-memo.sized,.dp-type-memo.full{max-width:100%}
.dp-memo-h{font-family:var(--dp-tfont);font-weight:var(--dp-tw);color:var(--dp-accent);font-size:1.1em;margin:.2em 0 .1em}
.dp-memo-sp{height:.5em}
.dp-memo-ul{margin:.1em 0;padding-left:1.2em}
.dp-memo-ul li::marker{color:var(--dp-accent)}
.dp-memo b{color:var(--dp-accent)}
/* 見本だけ：OBS に出さないパネル */
.dp-off{opacity:.45;outline:.06em dashed currentColor;outline-offset:.2em}
.dp-off-note{font:700 12px sans-serif;color:#ffcf6b;text-align:center;margin-top:6px}
/* 全部まとめて出す */
.dp-all{position:absolute;inset:0}
.dp-grp{position:absolute;inset:14px;display:flex;flex-direction:column;gap:12px;pointer-events:none}
.dp-grp[data-pos^=t]{justify-content:flex-start}.dp-grp[data-pos^=c]{justify-content:center}.dp-grp[data-pos^=b]{justify-content:flex-end}
.dp-grp>.dp-host{overflow:visible;flex:none}
/* 演出：画面いっぱい（ほかのパネルより手前。押せるものの邪魔はしない） */
.dp-fx{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
.dp-host.dp-fx-all{position:absolute;inset:0;z-index:5;pointer-events:none}
.dp-host.dp-fx-pv{aspect-ratio:16/9;width:100%}
.dp-fx-hint{font:700 13px sans-serif;color:#fff;background:rgba(0,0,0,.55);border-radius:8px;padding:6px 12px}
`;
  function injectCss(doc) {
    doc = doc || document;
    if (doc.getElementById('dp-css')) return;
    const s = doc.createElement('style');
    s.id = 'dp-css';
    s.textContent = CSS;
    doc.head.appendChild(s);
  }

  // ── フォント（Google Fonts を読み終わるまで少し待つ） ──
  async function ensureFonts(data, p) {
    if (!document.fonts || !document.fonts.load) return;
    if (p && p.type === 'fx') {
      const w = F.FONTS[p.font].w, all = p.items.map(x => x.t + (x.t2 || '')).join('') + '123…!';
      try { await Promise.race([document.fonts.load(`${w} 40px "${p.font}"`, all), new Promise(r => setTimeout(r, 4000))]); } catch (e) { }
      return;
    }
    data = lookOf(data, p);
    const th = THEMES[data.theme] || THEMES.simple;
    const fams = new Set([data.font || th.font, data.font || th.title]);
    await Promise.race([Promise.all([...fams].map(needFont)), new Promise(r => setTimeout(r, 4000))]);
    let text = '0123456789/%—✓◆';
    if (p) text += JSON.stringify(p).replace(/[\x00-\x7f]/g, '').slice(0, 3000) + (p.title || '');
    try {
      await Promise.race([
        Promise.all([...fams].map(f => document.fonts.load(`700 40px "${f}"`, text))),
        new Promise(r => setTimeout(r, 4000)),
      ]);
    } catch (e) { }
  }

  // ── 出す（OBS・見本） ──
  // opts.maxH: 入りきらないときに小さくする高さ（関数）。省くと host の高さ
  // opts.sound: 演出の音を鳴らすか（関数）。省くと鳴らす
  function mount(host, opts = {}) {
    injectCss(host.ownerDocument);
    host.classList.add('dp-host');
    let prev = null;      // 前に描いたパネル（変わったところを探す）
    let prevKey = '';
    let timers = [];
    let anim = null;
    let tick = 0;
    let fx = null;        // 演出のパネルのとき：{ canvas, player, id, fire }
    const clear = () => { timers.forEach(t => clearInterval(t)); timers = []; clearInterval(tick); tick = 0; if (anim) { anim.cancel(); anim = null; } };

    // 演出：ふだんは何も出さず、合図（fire）の id が変わったら1回だけ流す
    function updateFx(p, off) {
      if (!fx) {
        clear(); prevKey = ''; prev = null;
        host.style.flexDirection = ''; host.innerHTML = ''; host.dataset.pos = 'cc';
        if (opts.preview) {
          host.classList.add('dp-fx-pv');
          host.insertAdjacentHTML('beforeend', '<div class="dp-fx-hint"></div>');
        }
        const canvas = document.createElement('canvas');
        canvas.className = 'dp-fx';
        host.appendChild(canvas);
        fx = { canvas, player: F.player(canvas), id: null, fire: '' };
      }
      const f = p.fire, fid = f ? f.id : '';
      const same = fx.id === p.id;
      const isNew = same && fid && fid !== fx.fire;
      if (!same) fx.player.stop();
      fx.id = p.id; fx.fire = fid;
      if (opts.preview) host.querySelector('.dp-fx-hint').textContent = off ? '隠しています（OBS には出ません）' : 'ボタンを押すと、ここに流れます';
      const mute = opts.sound && !opts.sound();
      // すぐ鳴らせるように、音を先に読んでおく
      if (!mute && !opts.preview && p.vol > 0) p.items.forEach(it => F.sound(it.se));
      if (off && !opts.preview) { fx.player.stop(); return; }
      if (!isNew || Date.now() - f.at > 5000) return; // 開いたとき・古い合図では流さない
      const it = p.items[f.i];
      if (it) fx.player.play(it, { font: p.font, size: p.size, dim: p.dim, amt: p.amt, vol: mute ? 0 : p.vol });
      else fx.player.stop();
    }
    function endFx() {
      if (!fx) return;
      fx.player.stop(); fx = null; host.innerHTML = ''; host.classList.remove('dp-fx-pv');
    }

    function fit() {
      if (fx) return;
      const el = host.firstElementChild;
      if (!el) return;
      el.style.zoom = '';
      const W = host.clientWidth - (parseFloat(getComputedStyle(host).paddingLeft) || 0) - (parseFloat(getComputedStyle(host).paddingRight) || 0);
      const H = (opts.maxH ? opts.maxH() : host.clientHeight) - (parseFloat(getComputedStyle(host).paddingTop) || 0) - (parseFloat(getComputedStyle(host).paddingBottom) || 0);
      const w = el.offsetWidth, h = el.offsetHeight;
      let k = 1;
      if (w > W && W > 0) k = Math.min(k, W / w);
      if (h > H && H > 0) k = Math.min(k, H / h);
      if (k < 1) el.style.zoom = String(Math.max(0.1, k));
      startTelop();
    }

    function startTelop() {
      if (anim) { anim.cancel(); anim = null; }
      const track = host.querySelector('.dp-tl-track');
      if (!track || !track.animate) return;
      const win = track.parentElement;
      const W = win.clientWidth, T = track.scrollWidth;
      const speed = (prev && prev.speed) || 120;
      const fs = parseFloat(getComputedStyle(host.firstElementChild).fontSize) || 30;
      const z = Number(host.firstElementChild.style.zoom) || 1;
      // 速さは「文字の大きさ 30px のとき 1 秒に speed px」。大きい文字ほど速く動かす
      const pxs = speed * (fs / 30) * z;
      anim = track.animate([{ transform: `translateX(${W}px)` }, { transform: `translateX(${-T}px)` }], { duration: Math.max(1000, (W + T) / pxs * 1000), iterations: Infinity });
    }

    function startRotate(p) {
      const lines = host.querySelectorAll('.dp-tl-line');
      if (lines.length < 2) return;
      let i = 0;
      timers.push(setInterval(() => {
        lines[i].classList.remove('on');
        i = (i + 1) % lines.length;
        lines[i].classList.add('on');
      }, p.interval * 1000));
    }

    // 変わったところに印を付ける
    function mark(p, old) {
      if (!old || old.type !== p.type || old.id !== p.id) return;
      if (p.type === 'counter') {
        p.items.forEach((x, i) => {
          const o = old.items[i];
          if (!o || o.value === x.value) return;
          const el = host.querySelector(`.dp-ct[data-k="${i}"]`);
          if (!el) return;
          el.classList.add(x.value > o.value ? 'bump' : 'bump-down');
          // ＋1 のふきだし
          if (p.pop) {
            const d = x.value - o.value;
            const b = document.createElement('span');
            b.className = 'dp-plus' + (d < 0 ? ' minus' : '');
            b.textContent = (d > 0 ? '+' : '−') + fmtNum(Math.abs(d));
            const v = el.querySelector('.dp-ct-val');
            if (v) { v.appendChild(b); setTimeout(() => b.remove(), 1200); }
          }
        });
        if (p.rate && old.items[0] && old.items[1] && p.items[1] && (old.items[0].value !== p.items[0].value || old.items[1].value !== p.items[1].value)) {
          const el = host.querySelector('.dp-ct[data-k="rate"]');
          if (el) el.classList.add('bump');
        }
      } else if (p.type === 'check') {
        p.items.forEach((x, i) => {
          const o = old.items[i];
          if (!o || o.t !== x.t) return;
          if (x.done && !o.done) { const el = host.querySelector(`li[data-k="${i}"]`); if (el) el.classList.add('just'); }
        });
      } else if (p.type === 'table') {
        if (old.rows.length !== p.rows.length || old.cols.length !== p.cols.length) return;
        p.rows.forEach((r, ri) => r.forEach((c, ci) => {
          if (old.rows[ri][ci].t === c.t) return;
          const el = host.querySelector(`[data-k="${ri}-${ci}"]`);
          if (el) el.classList.add('flash');
        }));
      }
    }

    function startTimer(p) {
      const v = host.querySelector('.dp-tm-val');
      if (!v || !timerTicking(p)) return;
      let wasEnded = timerEnded(p);
      tick = setInterval(() => {
        v.textContent = timerText(p);
        const e = timerEnded(p);
        // 0 になったら描き直す（終わりの文字・点滅）
        if (e !== wasEnded) { wasEnded = e; prevKey = ''; update(lastData, lastId); }
      }, p.ms ? 50 : 200);
    }

    let lastData = null, lastId = '';
    // opts.preview：作るページの見本（OBS に出さないパネルも、薄くして出す）
    function update(data, id) {
      lastData = data; lastId = id;
      const p = data.panels.find(x => x.id === id) || (id ? null : data.panels[0]);
      const off = p && offAir(p);
      if (p && p.type === 'fx') { updateFx(p, off); return p; }
      endFx();
      const key = p ? JSON.stringify([p, lookOf(data, p), off && opts.preview]) : '';
      if (key === prevKey) return p;
      prevKey = key;
      clear();
      if (!p || (off && !opts.preview)) { host.innerHTML = ''; host.removeAttribute('data-pos'); prev = p ? JSON.parse(JSON.stringify(p)) : null; return p; }
      host.dataset.pos = p.width < 0 ? p.pos.replace(/.$/, 'l') : p.pos;
      const L = lookOf(data, p), T = THEMES[L.theme] || THEMES.simple;
      needFont(L.font || T.font); needFont(L.font || T.title);
      host.innerHTML = html(p, data);
      if (off) {
        host.firstElementChild.classList.add('dp-off');
        host.style.flexDirection = 'column';
        host.insertAdjacentHTML('beforeend', `<div class="dp-off-note">${p.hidden ? '隠しています（OBS には出ません）' : '自分だけのメモ（OBS には出ません）'}</div>`);
      } else host.style.flexDirection = '';
      mark(p, prev);
      prev = JSON.parse(JSON.stringify(p));
      fit();
      if (p.type === 'telop' && p.mode === 'rotate') startRotate(p);
      if (p.type === 'timer') startTimer(p);
      return p;
    }

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => fit()) : null;
    if (ro) ro.observe(host); else addEventListener('resize', fit);
    return { update, fit, refresh() { prevKey = ''; }, destroy() { clear(); endFx(); if (ro) ro.disconnect(); host.remove(); } };
  }

  // ── 全部のパネルを、それぞれの位置にまとめて出す（同じ位置のパネルは縦に並べる） ──
  function mountAll(host, opts = {}) {
    injectCss(host.ownerDocument);
    const wrap = document.createElement('div');
    wrap.className = 'dp-all';
    host.appendChild(wrap);
    const groups = {};
    for (const pos of POS) {
      const g = document.createElement('div');
      g.className = 'dp-grp';
      g.dataset.pos = pos;
      wrap.appendChild(g);
      groups[pos] = g;
    }
    const mounts = new Map();
    function update(data) {
      const show = data.panels.filter(p => !offAir(p));
      const ids = new Set(show.map(p => p.id));
      for (const [id, m] of mounts) if (!ids.has(id)) { m.destroy(); mounts.delete(id); }
      for (const p of show) {
        let m = mounts.get(p.id);
        if (!m) {
          const h = document.createElement('div');
          h.dataset.id = p.id;
          const g = groups[p.pos];
          m = mount(h, { maxH: () => g.clientHeight, sound: opts.sound });
          m.el = h;
          mounts.set(p.id, m);
        }
        const isFx = p.type === 'fx';
        m.el.classList.toggle('dp-fx-all', isFx);
        const g = isFx ? wrap : groups[p.width < 0 ? p.pos[0] + 'l' : p.pos];
        if (!isFx || m.el.parentElement !== wrap) g.appendChild(m.el); // 並び順もパネルの順に
        m.update(data, p.id);
        m.el.classList.toggle('cur', p.id === opts.cur);
      }
    }
    return { update, setCur(id) { opts.cur = id; mounts.forEach((m, k) => m.el.classList.toggle('cur', k === id)); }, fit() { mounts.forEach(m => m.fit()); } };
  }

  // ── ホットキーの番号（OBS の Lua スクリプトと同じ数え方） ──
  // カウンター：カウンターのパネルを上から、その中のカウンターを順に 1, 2, 3…
  const counterSlots = data => data.panels.filter(p => p.type === 'counter').flatMap(p => p.items.map((x, i) => ({ p, i })));
  // 演出：演出のパネルを上から、その中の演出を順に 1, 2, 3…
  const fxSlots = data => data.panels.filter(p => p.type === 'fx').flatMap(p => p.items.map((x, i) => ({ p, i })));
  const typeSlots = (data, type) => data.panels.filter(p => p.type === type);

  // act: { a: 'ct', n, d } カウンター n を d 回（＋1／−1）
  //      { a: 'chk', n, d } チェックリスト n の次をチェック（d=1）／最後のチェックを外す（d=-1）
  //      { a: 'tm', n, op } タイマー n を toggle（始める・止める）／reset／lap
  //      { a: 'show', n }   パネル n（一覧の順）を出す・隠す
  //      { a: 'fx', n }     演出 n を流す（n が 0 なら全部止める）
  function applyAction(data, act, now) {
    now = now || Date.now();
    if (!act || typeof act !== 'object') return false;
    const n = Math.floor(Number(act.n)) - 1;
    if (act.a === 'fx') {
      if (n === -1) { const ps = typeSlots(data, 'fx'); ps.forEach(p => fireFx(p, -1, now)); return ps.length > 0; }
      const s = fxSlots(data)[n]; if (!s) return false;
      fireFx(s.p, s.i, now);
      return true;
    }
    if (!(n >= 0)) return false;
    if (act.a === 'ct') {
      const s = counterSlots(data)[n]; if (!s) return false;
      const x = s.p.items[s.i];
      x.value = Math.max(-999999999, Math.min(999999999, x.value + (Number(act.d) < 0 ? -1 : 1) * x.step));
      return true;
    }
    if (act.a === 'chk') {
      const p = typeSlots(data, 'check')[n]; if (!p) return false;
      const live = p.items.filter(x => x.t.trim());
      if (Number(act.d) < 0) { const x = [...live].reverse().find(y => y.done); if (!x) return false; x.done = false; return true; }
      const x = live.find(y => !y.done); if (!x) return false; x.done = true; return true;
    }
    if (act.a === 'tm') {
      const p = typeSlots(data, 'timer')[n]; if (!p) return false;
      return timerOp(p, act.op, now);
    }
    if (act.a === 'show') {
      const p = data.panels[n]; if (!p) return false;
      if (p.hidden) delete p.hidden; else p.hidden = true;
      return true;
    }
    return false;
  }
  function timerOp(p, op, now) {
    now = now || Date.now();
    if (p.mode === 'clock') return false;
    if (op === 'toggle') {
      if (p.run) { p.acc += now - p.at; p.run = false; p.at = 0; }
      else { if (p.mode === 'down' && timerMs(p, now) <= 0) p.acc = 0; p.run = true; p.at = now; }
      return true;
    }
    if (op === 'reset') { p.run = false; p.at = 0; p.acc = 0; p.laps = []; return true; }
    if (op === 'lap') {
      if (p.mode !== 'up' || (!p.run && !p.acc)) return false;
      p.laps.push({ t: '', ms: timerElapsed(p, now) });
      if (p.laps.length > LIMITS.laps) p.laps.shift();
      return true;
    }
    return false;
  }

  global.PanelCore = { STORE_KEY, normLook, lookOf, mountAll, applyAction, timerOp, timerMs, timerText, timerElapsed, fmtMs, counterSlots, typeSlots, fxSlots, fireFx, newFx, offAir, TYPES, THEMES, FONTS, CELL_COLORS, POS, LIMITS, newId, newPanel, defaults, normalize, load, save, html, mount, ensureFonts, countText, injectCss, cellBg };
})(window);
