/*
 * かんたん画像編集・サムネイルメーカーのスタンプ（顔かくし・吹き出し・飾り）を canvas に描く。
 * 絵はすべてここで描く（ほかで作られた絵柄の画像は入れない）。絵文字は、使っている機械の絵文字のフォントで描く。
 *
 *   IEStamps.make(spec, o, fonts, base) → canvas（まわりの透明は切る）
 *     spec：{ cat: 'face'|'bubble'|'decor', id }
 *     o：設定（O.layer）。色・吹き出しの文字など
 *     fonts：{ キー: { css, w } }（o.bfont のキーで引く）
 *     base：[幅, 高さ]（集中線だけ使う。下の画像と同じ形にする）
 */
(function (global) {
  'use strict';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const EMOJI_FONT = "'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', 'Twemoji Mozilla', sans-serif";

  const FACE = ['😊', '😆', '🥰', '😎', '🤪', '😇', '🙈', '😺', '🐱', '🐶', '🐰', '🐻', '🐼', '🦊', '🐸', '🐧', '⭐', '❤️', '🌸', '✨', '🎀', '👑', '🍓', '🍙'];
  const FACE_SHAPES = [['eyebar', '目線（帯）'], ['circle', '丸'], ['rrect', '角丸の四角']];
  const BUBBLES = [['round', '丸'], ['rect', '四角'], ['shout', 'さけび'], ['think', 'もくもく']];
  const DECOR = [
    ['sparkle', 'キラキラ', '#ffd60a'], ['heart', 'ハート', '#ff4d7d'], ['star', '星', '#ffc300'], ['drop', '汗', '#4fb6ff'],
    ['anger', '怒り', '#ff2d3d'], ['note', '音符', '#7b61ff'], ['excl', '！', '#ff3b5c'], ['quest', '？', '#3a86ff'],
    ['exq', '！？', '#ff3b5c'], ['focus', '集中線', '#000000'],
  ];

  // まわりの透明を切る（pad はふちの余白）
  function trim(c, pad = 2) {
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(c.width - 1, x1 + pad); y1 = Math.min(c.height - 1, y1 + pad);
    const n = mk(x1 - x0 + 1, y1 - y0 + 1);
    n.getContext('2d').drawImage(c, -x0, -y0);
    return n;
  }
  // 白いふちをつける（絵を丸く少し太らせたものを白で敷く）
  function outline(c, r, color = '#ffffff') {
    const n = mk(c.width + r * 2, c.height + r * 2), g = n.getContext('2d');
    const steps = 24;
    for (let i = 0; i < steps; i++) { const a = i / steps * Math.PI * 2; g.drawImage(c, r + Math.cos(a) * r, r + Math.sin(a) * r); }
    g.drawImage(c, r, r);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color; g.fillRect(0, 0, n.width, n.height);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(c, r, r);
    return n;
  }
  // 決まった並びの乱数（集中線を描き直しても同じ形に）
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function emoji(ch) {
    const S = 512, c = mk(S, S), g = c.getContext('2d');
    g.font = `${S * 0.78}px ${EMOJI_FONT}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ch, S / 2, S / 2 + S * 0.04);
    return trim(c, 4);
  }

  function faceShape(id, color) {
    if (id === 'eyebar') { const c = mk(600, 130), g = c.getContext('2d'); g.fillStyle = color; g.beginPath(); g.roundRect(0, 0, 600, 130, 18); g.fill(); return c; }
    if (id === 'circle') { const c = mk(400, 400), g = c.getContext('2d'); g.fillStyle = color; g.beginPath(); g.arc(200, 200, 200, 0, Math.PI * 2); g.fill(); return c; }
    const c = mk(400, 400), g = c.getContext('2d'); g.fillStyle = color; g.beginPath(); g.roundRect(0, 0, 400, 400, 70); g.fill(); return c;
  }

  // ── 飾り（512 の正方形に描いて、まわりを切る） ──
  function decor(id, color, base) {
    if (id === 'focus') return focusLines(color, base);
    const S = 512, c = mk(S, S), g = c.getContext('2d'), m = S / 2;
    g.fillStyle = color; g.strokeStyle = color;
    const sparkle = (x, y, R) => {
      g.beginPath(); g.moveTo(x, y - R);
      g.quadraticCurveTo(x, y, x + R, y); g.quadraticCurveTo(x, y, x, y + R);
      g.quadraticCurveTo(x, y, x - R, y); g.quadraticCurveTo(x, y, x, y - R);
      g.fill();
    };
    const word = (t, size) => {
      g.font = `400 ${size}px 'Dela Gothic One', 'Zen Kaku Gothic New', sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(t, m, m);
    };
    switch (id) {
      case 'sparkle': sparkle(m - 30, m + 20, 190); sparkle(m + 150, m - 140, 80); sparkle(m + 160, m + 150, 45); break;
      case 'heart':
        g.beginPath(); g.moveTo(m, 420);
        g.bezierCurveTo(m - 40, 380, 40, 300, 40, 190); g.bezierCurveTo(40, 110, 110, 60, 180, 60); g.bezierCurveTo(220, 60, 250, 85, m, 120);
        g.bezierCurveTo(262, 85, 292, 60, 332, 60); g.bezierCurveTo(402, 60, 472, 110, 472, 190); g.bezierCurveTo(472, 300, m + 40, 380, m, 420);
        g.fill(); break;
      case 'star':
        g.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 95 : 230; g.lineTo(m + Math.cos(a) * r, m + 20 + Math.sin(a) * r); }
        g.closePath(); g.lineJoin = 'round'; g.lineWidth = 24; g.stroke(); g.fill(); break;
      case 'drop':
        g.beginPath(); g.moveTo(m, 40);
        g.bezierCurveTo(m + 40, 140, m + 150, 250, m + 150, 330); g.arc(m, 330, 150, 0, Math.PI); g.bezierCurveTo(m - 150, 250, m - 40, 140, m, 40);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(m - 60, 330, 26, 52, -0.3, 0, Math.PI * 2); g.fill();
        break;
      case 'anger':
        // 💢 のような、外にふくらむ 4 つのかぎ
        g.lineWidth = 62; g.lineCap = 'round';
        for (let k = 0; k < 4; k++) {
          g.save(); g.translate(m, m); g.rotate(k * Math.PI / 2);
          g.beginPath(); g.moveTo(45, 175); g.quadraticCurveTo(45, 45, 175, 45); g.stroke();
          g.restore();
        }
        break;
      case 'note': {
        // ♫（2 つつながった音符）
        g.save(); g.translate(m, m);
        const head = (x, y) => { g.beginPath(); g.ellipse(x, y, 62, 44, -0.45, 0, Math.PI * 2); g.fill(); };
        head(-110, 140); head(120, 100);
        g.fillRect(-60, -170, 26, 310); g.fillRect(170, -210, 26, 310);
        g.beginPath(); g.moveTo(-60, -170); g.lineTo(196, -210); g.lineTo(196, -140); g.lineTo(-60, -100); g.closePath(); g.fill();
        g.restore(); break;
      }
      case 'excl': word('！', 420); break;
      case 'quest': word('？', 420); break;
      case 'exq': word('!?', 380); break;
    }
    return trim(c, 2);
  }
  // 集中線：下の画像と同じ形。まん中は空ける
  function focusLines(color, base) {
    const bw = base && base[0] || 1200, bh = base && base[1] || 800;
    const k = Math.min(1, 1600 / Math.max(bw, bh)), w = Math.round(bw * k), h = Math.round(bh * k);
    const c = mk(w, h), g = c.getContext('2d'), r = rng(20261221);
    const cx = w / 2, cy = h / 2, R = Math.hypot(w, h);
    g.fillStyle = color;
    const n = 150;
    for (let i = 0; i < n; i++) {
      const a = (i + r() * 0.8) / n * Math.PI * 2, da = 0.006 + r() * 0.014;
      const inner = 0.62 + r() * 0.3;
      const ix = cx + Math.cos(a) * w / 2 * inner, iy = cy + Math.sin(a) * h / 2 * inner;
      g.beginPath(); g.moveTo(ix, iy);
      g.lineTo(cx + Math.cos(a - da) * R, cy + Math.sin(a - da) * R);
      g.lineTo(cx + Math.cos(a + da) * R, cy + Math.sin(a + da) * R);
      g.closePath(); g.fill();
    }
    return c;
  }

  // ── 吹き出し ──
  function bubble(id, o, fonts) {
    const f = fonts[o.bfont] || fonts.maru;
    const size = 80, lh = size * 1.3, lw = 9;
    const text = String(o.btext || '').replace(/\r/g, '');
    const lines = (text || '　　　').split('\n');
    const mg = mk(10, 10).getContext('2d');
    mg.font = `${f.w} ${size}px ${f.css}`;
    const tw = Math.max(size * 1.5, ...lines.map(l => mg.measureText(l).width)), th = lines.length * lh;
    // 文字の箱を囲む形の大きさ
    let rx, ry;
    if (id === 'rect') { rx = tw / 2 + size * 0.7; ry = th / 2 + size * 0.55; }
    else { rx = tw / 2 * 1.38 + size * 0.45; ry = th / 2 * 1.38 + size * 0.45; }
    // 1 行が長くても、つぶれた形にならないように
    if (id !== 'rect') ry = Math.max(ry, rx * 0.42);
    if (id === 'shout') { rx *= 1.12; ry *= 1.18; }
    if (id === 'think') { rx *= 1.05; ry *= 1.08; }
    const tail = o.tail || 'left', tl = Math.min(rx, ry) * 0.9;
    const pad = 30 + (id === 'shout' ? size * 0.5 : 0) + (id === 'think' ? size * 0.4 : 0);
    const W = (rx + pad) * 2, H = (ry + pad) * 2 + (tail === 'none' ? 0 : tl);
    const c = mk(W, H), g = c.getContext('2d');
    const cx = W / 2, cy = rx > 0 ? ry + pad : H / 2;
    const sx = tail === 'right' ? 1 : -1;
    const tailPath = () => {
      const p = new Path2D();
      if (tail === 'none' || id === 'think') return p;
      const bx = cx + sx * rx * 0.35, by = cy + ry * 0.75;
      p.moveTo(bx - sx * rx * 0.18, by - 10); p.lineTo(bx + sx * rx * 0.18, by - 10);
      p.lineTo(cx + sx * rx * 0.75, cy + ry + tl * 0.9); p.closePath();
      return p;
    };
    const body = new Path2D();
    if (id === 'rect') body.roundRect(cx - rx, cy - ry, rx * 2, ry * 2, Math.min(rx, ry) * 0.35);
    else if (id === 'shout') {
      const n = 22;
      for (let i = 0; i <= n * 2; i++) {
        const a = i / (n * 2) * Math.PI * 2, out = i % 2 === 0, j = out ? 1.28 + ((i * 37) % 7) / 40 : 0.94;
        const x = cx + Math.cos(a) * rx * j, y = cy + Math.sin(a) * ry * j;
        if (i) body.lineTo(x, y); else body.moveTo(x, y);
      }
      body.closePath();
    } else if (id === 'think') {
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, x = cx + Math.cos(a) * rx * 0.92, y = cy + Math.sin(a) * ry * 0.92;
        const br = Math.min(rx, ry) * 0.36 + (i % 3) * 6;
        body.moveTo(x + br, y); body.arc(x, y, br, 0, Math.PI * 2);
      }
      body.moveTo(cx + rx * 0.92, cy); body.ellipse(cx, cy, rx * 0.92, ry * 0.92, 0, 0, Math.PI * 2);
    } else body.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    const tp = tailPath();
    // ふちは太く描いてから中を塗る（しっぽとのつなぎ目に線が残らない）
    g.lineJoin = 'round';
    g.strokeStyle = o.bline; g.lineWidth = lw * 2;
    g.stroke(body); g.stroke(tp);
    g.fillStyle = o.bfill;
    g.fill(body, 'nonzero'); g.fill(tp);
    if (id === 'think' && tail !== 'none') {
      [[0.55, 0.26], [0.8, 0.15]].forEach(([t, s]) => {
        const x = cx + sx * rx * (0.45 + t * 0.4), y = cy + ry + tl * t, r = Math.min(rx, ry) * s;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.lineWidth = lw * 2; g.stroke(); g.fill();
      });
    }
    g.fillStyle = o.bcolor;
    g.font = `${f.w} ${size}px ${f.css}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, cx, cy - th / 2 + lh * (i + 0.5)));
    return trim(c, 2);
  }

  function make(spec, o, fonts, base) {
    let c = null;
    if (spec.cat === 'face') {
      c = FACE_SHAPES.some(x => x[0] === spec.id) ? faceShape(spec.id, o.fcolor) : emoji(spec.id);
    } else if (spec.cat === 'bubble') c = bubble(spec.id, o, fonts);
    else if (spec.cat === 'decor') {
      const d = DECOR.find(x => x[0] === spec.id);
      const color = o.dsame ? o.dcolor : (d ? d[2] : '#000000');
      c = decor(spec.id, color, base);
      if (c && o.dline && spec.id !== 'focus') c = outline(c, 14);
    }
    return c;
  }
  global.IEStamps = { FACE, FACE_SHAPES, BUBBLES, DECOR, make, trim, outline };
})(window);
