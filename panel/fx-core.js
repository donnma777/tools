/*
 * 配信パネルメーカーの「演出」（画面いっぱいの短いアニメーション＋効果音）
 *
 *   FxCore.KINDS                 種類（名前・長さ・最初の文字・色・音）
 *   FxCore.SE                    効果音（se/○○.mp3。計算で作った自作の音）
 *   FxCore.draw(ctx, item, o, t) 時刻 t（秒）の絵を 1920×1080 で描く。o は { font, size, dim, amt }（どれも％）
 *   FxCore.player(canvas)        .play(item, o) で1回流す。.stop() で止める
 *
 * 絵はすべて「時刻 t の絵」を計算で描く。まぶしい点滅はさせない（光るのは1回だけで、ゆっくり消える）。
 */
(function (global) {
  'use strict';

  const W = 1920, H = 1080, PI = Math.PI;
  const BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^/]*$/, '');
  const VER = '20261231a';

  const SE = {
    ok: '正解', ng: '不正解', count: 'カウントダウン', jajan: 'ジャジャーン', roll: 'ドラムロール', clap: '拍手',
    clear: 'ファンファーレ', levelup: 'レベルアップ', kira: 'キラーン', dodon: 'ドドン', gaan: 'ガーン', chin: 'チーン',
  };
  const FONTS = {
    'Mochiy Pop One': { name: 'ポップ', w: 400 },
    'Dela Gothic One': { name: '太いゴシック', w: 400 },
    'Zen Kaku Gothic New': { name: 'ゴシック', w: 900 },
    'Zen Maru Gothic': { name: '丸ゴシック', w: 900 },
    'Shippori Mincho B1': { name: '明朝', w: 800 },
  };

  // ── 計算 ──
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - cl(t), 3);
  const back = t => { t = cl(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; }; // 少し行きすぎて戻る
  const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; // 毎回同じ乱数
  const fade = (t, d, a = 0.12, b = 0.5) => cl(t / a) * cl((d - t) / b);
  const pop = (t, s = 0) => back((t - s) / 0.28);
  const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const CF = ['#ff5d8f', '#ffd23f', '#3ec1d3', '#7ae582', '#b388ff', '#ff9f43', '#ffffff'];

  // ── 部品（x は描く先、O は今の設定。draw() が入れる） ──
  let x = null, O = null;
  const many = n => Math.round(n * O.amt);
  // 文字の色：決めた色があれば、上を明るくしたグラデーションに
  const grad = (c1, c2) => {
    if (!O.color) return [c1, c2];
    return [`rgb(${hexRgb(O.color).map(v => Math.round(v + (255 - v) * 0.6)).join(',')})`, O.color];
  };
  function word(s, cx, cy, size, c1, c2, k = 1, rot = 0, maxW = W * 0.92) {
    s = String(s || '');
    if (k <= 0 || !s.trim()) return;
    size *= O.size;
    const f = FONTS[O.font] || FONTS['Mochiy Pop One'];
    const face = px => `${f.w} ${px}px "${FONTS[O.font] ? O.font : 'Mochiy Pop One'}", "Hiragino Sans", "BIZ UDPGothic", "Meiryo", sans-serif`;
    x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(k, k);
    x.font = face(size);
    const w = x.measureText(s).width + size * 0.26;
    if (w > maxW) { size *= maxW / w; x.font = face(size); } // 長い文は、画面に入る大きさに
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.shadowColor = '#0007'; x.shadowBlur = 30; x.shadowOffsetY = 10;
    x.lineWidth = size * 0.26; x.strokeStyle = '#3a1424'; x.strokeText(s, 0, 0);
    x.shadowColor = 'transparent';
    x.lineWidth = size * 0.15; x.strokeStyle = '#fff'; x.strokeText(s, 0, 0);
    const g = x.createLinearGradient(0, -size / 2, 0, size / 2), [a, b] = grad(c1, c2);
    g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillText(s, 0, 0);
    x.restore();
  }
  function flash(t, c = '255,255,255', a = 0.75, d = 0.5) {
    if (t < 0 || t > d) return;
    x.fillStyle = `rgba(${c},${a * O.amt * (1 - t / d)})`; x.fillRect(0, 0, W, H);
  }
  function lines(t, c, a, n = 90, inner = 0.4) { // 集中線
    const s = Math.floor(t * 12);
    n = many(n); x.fillStyle = c; x.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const an = (i + rnd(i + s * 7)) / n * 2 * PI, w = 0.006 + rnd(i * 3 + s) * 0.018, r = (inner + rnd(i * 5 + s) * 0.22) * H * 0.95;
      x.beginPath();
      x.moveTo(W / 2 + Math.cos(an) * r * 1.55, H / 2 + Math.sin(an) * r);
      x.lineTo(W / 2 + Math.cos(an - w) * 2300, H / 2 + Math.sin(an - w) * 2300);
      x.lineTo(W / 2 + Math.cos(an + w) * 2300, H / 2 + Math.sin(an + w) * 2300);
      x.fill();
    }
    x.globalAlpha = 1;
  }
  function rays(t, cx, cy, c, a, n = 16, r = 1500) {
    x.save(); x.translate(cx, cy); x.rotate(t * 0.35);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(${c},${a * O.amt})`); g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g;
    for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, i / n * 2 * PI, (i + 0.5) / n * 2 * PI); x.fill(); }
    x.restore();
  }
  function paper(px, py, i, t, a = 1) {
    x.save(); x.translate(px, py); x.rotate(rnd(i) * 6 + t * (2 + rnd(i + 9) * 5)); x.scale(1, Math.cos(t * (5 + rnd(i + 4) * 7) + i));
    x.globalAlpha = a; x.fillStyle = CF[i % CF.length];
    if (i % 4) x.fillRect(-11, -7, 22, 14); else { x.beginPath(); x.arc(0, 0, 9, 0, 2 * PI); x.fill(); }
    x.restore();
  }
  function cracker(t, n, d) { // 左右の下からクラッカー
    if (t < 0) return;
    n = many(n);
    for (let i = 0; i < n; i++) {
      const L = i % 2, sp = 1300 + rnd(i) * 1300, an = (L ? -1 : 1) * (0.18 + rnd(i + 50) * 0.62), k = (1 - Math.exp(-t * 1.7)) / 1.7;
      const px = (L ? W + 20 : -20) + Math.sin(an) * sp * k * 1.1, py = H + 20 - Math.cos(an) * sp * k + 260 * t * t + Math.sin(t * 4 + i) * 14;
      if (py < H + 40) paper(px, py, i, t, cl((d - t) / 0.6));
    }
  }
  function rain(t, n, d) { // 紙ふぶき
    if (t < 0) return;
    n = many(n);
    for (let i = 0; i < n; i++) {
      const v = 260 + rnd(i + 7) * 260, s = rnd(i + 3) * 1.6;
      if (t < s) continue;
      const py = -30 + (t - s) * v;
      if (py < H + 30) paper(rnd(i) * W + Math.sin(t * 2 + i) * 40, py, i + 100, t, cl((d - t) / 0.7));
    }
  }
  function star(cx, cy, r, k = 0.12, c = '#fff') {
    if (r <= 0) return;
    x.fillStyle = c; x.beginPath();
    for (let i = 0; i < 8; i++) { const q = i % 2 ? r * k : r, a = i * PI / 4 - PI / 2; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
    x.fill();
  }
  function glow(cx, cy, r, c, a) {
    if (r <= 0) return;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  function ring(t, cx, cy, c, w = 40, d = 0.8, r = 1300) {
    if (t < 0 || t > d) return;
    const k = ease(t / d);
    x.strokeStyle = c; x.globalAlpha = 1 - t / d; x.lineWidth = w * (1 - k) + 2;
    x.beginPath(); x.arc(cx, cy, r * k, 0, 2 * PI); x.stroke(); x.globalAlpha = 1;
  }
  function hanabi(t, cx, cy, col, s) { // 花火
    if (t < 0 || t > 2.2) return;
    if (t < 0.45) {
      const k = ease(t / 0.45);
      x.strokeStyle = '#fff8d0'; x.lineWidth = 5; x.globalAlpha = 0.8;
      x.beginPath(); x.moveTo(cx, H + (cy - H) * k); x.lineTo(cx, H + (cy - H) * k + 90 * (1 - k) + 12); x.stroke(); x.globalAlpha = 1;
      return;
    }
    t -= 0.45;
    glow(cx, cy, 420 * s, col, 0.4 * O.amt * cl(1 - t / 0.5));
    const k = (1 - Math.exp(-t * 3)) / 3;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 30; i++) {
      const a = (i + j * 0.33) / 30 * 2 * PI, v = (1150 - j * 330) * s;
      const f = u => [cx + Math.cos(a) * v * u, cy + Math.sin(a) * v * u + 95 * t * t];
      x.strokeStyle = j === 1 ? '#fff' : `rgb(${col})`; x.lineWidth = 6 * s; x.lineCap = 'round'; x.globalAlpha = cl((1.7 - t) / 0.9);
      x.beginPath(); x.moveTo(...f(k * 0.86)); x.lineTo(...f(k)); x.stroke();
    }
    x.globalAlpha = 1;
  }
  function dark(a, c = '8,6,24') { x.fillStyle = `rgba(${c},${a * O.dim})`; x.fillRect(0, 0, W, H); }
  // ○・×・キラッの下に出す文字（なくてもよい）
  const caption = (s, t, d, cy = 930) => { x.globalAlpha = cl((d - t) / 0.4); word(s, W / 2, cy, 140, '#fffbe0', '#ffb703', pop(t, 0.2)); x.globalAlpha = 1; };

  // ── 種類：len 長さ（秒）、t・t2 最初の文字、se 音、see 見本にする時刻 ──
  const KINDS = {
    ok: { name: '正解', icon: '⭕', col: '#ff4d6d', len: 2, t: '', se: 'ok', see: 0.8, draw(t) {
      const a = fade(t, 2), k = ease(t / 0.4);
      x.globalAlpha = a; rays(t, W / 2, H / 2, '255,214,70', 0.55);
      x.globalAlpha = a;
      for (const [w, c] of [[92, '#fff'], [62, O.color || '#ff4d6d']]) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.arc(W / 2, H / 2, 270 * O.size, -PI / 2, -PI / 2 + 2 * PI * k); x.stroke(); }
      x.globalAlpha = 1; cracker(t - 0.1, 90, 1.9); ring(t - 0.35, W / 2, H / 2, '#fff');
      caption(O.t, t, 2);
    } },
    ng: { name: '不正解', icon: '❌', col: '#3d6be8', len: 1.8, t: '', se: 'ng', see: 0.8, draw(t) {
      const a = fade(t, 1.8, 0.08), s = Math.max(0, 1 - t / 0.6) * 26, r = 230 * O.size;
      x.save(); x.translate(Math.sin(t * 70) * s, Math.cos(t * 57) * s * 0.5); x.globalAlpha = a; dark(0.35, '20,20,70');
      for (const [w, c] of [[104, '#fff'], [70, O.color || '#3d6be8']]) {
        const k = ease(t / 0.16), q = ease((t - 0.14) / 0.16);
        x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.globalAlpha = a;
        x.beginPath(); x.moveTo(W / 2 - r, H / 2 - r); x.lineTo(W / 2 - r + 2 * r * k, H / 2 - r + 2 * r * k);
        if (q > 0) { x.moveTo(W / 2 + r, H / 2 - r); x.lineTo(W / 2 + r - 2 * r * q, H / 2 - r + 2 * r * q); }
        x.stroke();
      }
      caption(O.t, t, 1.8); x.restore();
    } },
    start: { name: 'スタート', icon: '🏁', col: '#ff9f1c', len: 4.6, t: 'スタート!', se: 'count', see: 3.5, draw(t) {
      const n = Math.floor(t);
      if (n < 3) {
        const u = t - n;
        x.globalAlpha = fade(u, 1, 0.05, 0.3); ring(u, W / 2, H / 2, '#fff', 50, 0.9, 620);
        x.globalAlpha = cl((1 - u) / 0.3); word(String(3 - n), W / 2, H / 2, 430, '#fff3b0', '#ff9f1c', 1.9 - 0.9 * ease(u / 0.25));
      } else {
        const u = t - 3;
        lines(t, '#ffe066', 0.75 * cl((1.6 - u) / 0.6)); flash(u, '255,255,255', 0.6, 0.4);
        x.globalAlpha = cl((1.6 - u) / 0.4); word(O.t, W / 2, H / 2, 270, '#fff3b0', '#ff3d68', pop(u), -0.05);
      }
    } },
    jajan: { name: '発表', icon: '🎺', col: '#ffb703', len: 3.2, t: 'ジャジャーン!', se: 'jajan', see: 1, draw(t) {
      const u = t - 0.2;
      lines(t, '#ffd23f', 0.7 * cl((2.6 - t) / 0.6));
      if (u > 0) { x.globalAlpha = cl((2.8 - u) / 0.5); rays(t, W / 2, H / 2, '255,236,150', 0.5, 20); }
      x.globalAlpha = 1; flash(u, '255,250,220', 0.65, 0.5); cracker(u, 170, 2.9); ring(u, W / 2, H / 2, '#fff', 60);
      x.globalAlpha = cl((3.2 - t) / 0.4); word(O.t, W / 2, H / 2, 210, '#fffbe0', '#ffb703', pop(u), -0.04);
    } },
    result: { name: '結果は…', icon: '🥁', col: '#ffd23f', len: 5, t: '結果は', t2: 'ジャン!', se: 'roll', see: 3.2, draw(t) {
      if (t < 2.6) {
        dark(0.62 * cl(t / 0.4));
        x.save(); x.globalCompositeOperation = 'destination-out';
        for (const i of [0, 1]) glow(W / 2 + Math.sin(t * 2.3 + i * PI) * 620 * (1 - cl((t - 1.9) / 0.6)), H / 2 + Math.cos(t * 1.7 + i * 2) * 150, 430, '0,0,0', 0.95);
        x.restore();
        x.globalAlpha = cl(t / 0.3); word(O.t && O.t + '…'.repeat(1 + Math.floor(t * 1.6) % 2), W / 2, 190, 130, '#fff', '#ffd23f', 1 + 0.02 * Math.sin(t * 30));
      } else {
        const u = t - 2.6;
        flash(u, '255,250,220', 0.7, 0.6); x.globalAlpha = cl((2.4 - u) / 0.6); rays(t, W / 2, H / 2, '255,214,70', 0.5, 18);
        x.globalAlpha = 1; cracker(u, 200, 2.4); rain(u, 70, 2.4);
        word(O.t2, W / 2, 190, 190, '#fff3b0', '#ff3d68', pop(u) * (u < 2 ? 1 : 1 - ease((u - 2) / 0.35)));
      }
    } },
    congrats: { name: 'おめでとう', icon: '🎉', len: 4.8, t: 'おめでとう!', se: 'clap', see: 1.6, draw(t) {
      cracker(t, 190, 4.6); rain(t, 150, 4.8);
      const cs = [...O.t], step = Math.min(225 * O.size, W * 0.9 / Math.max(1, cs.length)), size = Math.min(200, step / O.size * 0.89);
      cs.forEach((c, i) => { x.globalAlpha = cl((4.8 - t) / 0.5); word(c, W / 2 + (i - (cs.length - 1) / 2) * step, 250 + Math.sin(t * 5 - i * 0.7) * 16, size, '#fff', CF[i % 6], pop(t, 0.15 + Math.min(i * 0.08, i / cs.length))); });
    } },
    clear: { name: 'クリア', icon: '🎆', col: '#ffb703', len: 4.6, t: 'CLEAR!!', se: 'clear', see: 2, draw(t) {
      x.globalAlpha = 1; dark(0.3 * fade(t, 4.6, 0.4, 0.8));
      [[0, 420, 330, '255,120,160', 1], [0.5, 1500, 280, '120,210,255', 1.05], [0.95, 960, 220, '255,220,110', 1.2], [1.5, 300, 420, '150,255,170', 0.9], [1.9, 1640, 440, '200,150,255', 1], [2.3, 960, 330, '255,150,90', 1.2]]
        .slice(0, Math.max(2, many(6))).forEach(([s, ...a]) => hanabi(t - s, ...a));
      x.globalAlpha = cl((4.6 - t) / 0.5); word(O.t, W / 2, H / 2 + 70, 300, '#fffbe0', '#ffb703', pop(t, 0.48), -0.04);
    } },
    levelup: { name: 'レベルアップ', icon: '⬆️', col: '#2f8bff', len: 2.6, t: 'LEVEL UP!', se: 'levelup', see: 1, draw(t) {
      const a = fade(t, 2.6);
      for (const [c, w] of [['120,220,255', 760], ['255,255,255', 330]]) {
        const g = x.createLinearGradient(W / 2 - w, 0, W / 2 + w, 0);
        g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},${0.6 * a * O.amt})`); g.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = g; x.fillRect(W / 2 - w, H * (1 - ease(t / 0.35)), w * 2, H);
      }
      for (let i = 0; i < many(60); i++) { const p = (rnd(i) + t * (0.5 + rnd(i + 8) * 0.7)) % 1; x.globalAlpha = a * Math.sin(p * PI); star(W / 2 + (rnd(i + 20) - 0.5) * 1300, H * (1.05 - p * 1.1), 18 + rnd(i + 30) * 34, 0.14, i % 3 ? '#fff' : '#ffe066'); }
      x.globalAlpha = cl((2.6 - t) / 0.4); word(O.t, W / 2, H / 2 - 60 * ease(t / 1.2), 230, '#e0fbff', '#2f8bff', pop(t, 0.12));
    } },
    kira: { name: 'キラッ', icon: '✨', col: '#fff3a8', len: 1.9, t: '', se: 'kira', see: 0.75, draw(t) {
      [[0, 0.28, 0.3, 250], [0.12, 0.72, 0.24, 330], [0.24, 0.5, 0.55, 420], [0.36, 0.2, 0.7, 230], [0.46, 0.82, 0.66, 280], [0.56, 0.4, 0.18, 190], [0.64, 0.62, 0.8, 220]]
        .slice(0, Math.max(3, many(7))).forEach(([s, px, py, r]) => {
          const u = t - s;
          if (u < 0 || u > 1) return;
          const k = Math.sin(u * PI) * O.size;
          glow(px * W, py * H, r * 1.3 * k, O.color ? hexRgb(O.color).join(',') : '255,240,170', 0.55);
          x.save(); x.translate(px * W, py * H); x.rotate(u * 0.5); star(0, 0, r * k, 0.07); star(0, 0, r * 0.5 * k, 0.2, O.color || '#fff3a8'); x.restore();
        });
      caption(O.t, t, 1.9, H / 2);
    } },
    dodon: { name: '気合い', icon: '🔥', col: '#e01e1e', len: 2.2, t: 'ドドン!!', se: 'dodon', see: 0.6, draw(t) {
      const s = Math.max(0, 0.55 - Math.abs(t - 0.17)) * 46 * (t > 0.17 ? O.amt : 0), a = cl((2.2 - t) / 0.5);
      x.save(); x.translate(Math.sin(t * 80) * s, Math.cos(t * 67) * s * 0.6);
      lines(t, '#ff3b1f', 0.8 * a, 110, 0.4); ring(t, W / 2, H / 2, '#ffb703', 50, 0.6); ring(t - 0.17, W / 2, H / 2, '#ff3b1f', 110, 0.9, 1500); flash(t - 0.17, '255,90,40', 0.45, 0.4);
      x.globalAlpha = a; word(O.t, W / 2, H / 2, 290, '#ffe066', '#e01e1e', t < 0.17 ? 0.75 * pop(t) : 1 + 0.7 * (1 - ease((t - 0.17) / 0.2)), -0.06);
      x.restore();
    } },
    gaan: { name: 'ガーン', icon: '😱', col: '#5b6bd6', len: 3.4, t: 'ガーン…', se: 'gaan', see: 1.2, draw(t) {
      const a = fade(t, 3.4, 0.15, 0.6);
      dark(0.4 * a, '30,34,80');
      for (let i = 0; i < 70; i++) {
        const l = (0.25 + rnd(i) * 0.45) * H * ease(t / 0.35) * (0.4 + 0.6 * O.amt), px = (i + 0.5) / 70 * W, g = x.createLinearGradient(0, 0, 0, l);
        g.addColorStop(0, `rgba(24,24,80,${0.85 * a})`); g.addColorStop(1, 'rgba(24,24,80,0)');
        x.fillStyle = g; x.fillRect(px - 5 - rnd(i + 4) * 5, 0, 8 + rnd(i + 4) * 10, l);
      }
      x.globalAlpha = a; const s = Math.max(0, 1 - t / 0.8) * 18;
      word(O.t, W / 2 + Math.sin(t * 60) * s, H / 2 + 30 * ease(t / 2.5), 270, '#dfe6ff', '#5b6bd6', 1.5 - 0.5 * ease(t / 0.2), 0.05);
    } },
    chin: { name: '終わった…', icon: '🍂', col: '#b9b9c9', len: 4.2, t: 'チーン…', se: 'chin', see: 1.8, draw(t) {
      const a = fade(t, 4.2, 0.5, 0.8), g = x.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1150);
      g.addColorStop(0, `rgba(20,20,30,${0.25 * a * O.dim})`); g.addColorStop(1, `rgba(10,10,18,${0.92 * a * O.dim})`);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) { const u = (t - i * 0.7) / 2.6; if (u > 0 && u < 1) { x.globalAlpha = a * (1 - u); x.strokeStyle = '#ffe9a8'; x.lineWidth = 5; x.beginPath(); x.arc(W / 2, H / 2, 150 + u * 900, 0, 2 * PI); x.stroke(); } }
      for (let i = 0; i < many(22); i++) {
        const p = (rnd(i) + t * 0.11) % 1;
        x.save(); x.translate(rnd(i + 5) * W + Math.sin(t * 1.5 + i) * 70, p * H * 1.1 - 40); x.rotate(Math.sin(t * 1.6 + i) * 1.1 + i);
        x.globalAlpha = a * 0.9; x.fillStyle = ['#c9742b', '#a94f1d', '#d9a441'][i % 3]; x.beginPath(); x.ellipse(0, 0, 24, 10, 0, 0, 2 * PI); x.fill(); x.restore();
      }
      x.globalAlpha = a; word(O.t, W / 2, H / 2, 240, '#ffffff', '#b9b9c9', 0.9 + 0.1 * ease(t / 2));
    } },
  };

  function draw(ctx, item, o, t) {
    const k = KINDS[item.k];
    if (!k) return;
    x = ctx;
    O = { t: item.t, t2: item.t2 || '', color: item.c || '', font: o.font, size: o.size / 100, dim: o.dim / 100, amt: o.amt / 100 };
    x.save(); x.globalAlpha = 1; k.draw(t); x.restore();
  }

  // ── 音 ──
  const audios = {};
  const seUrl = se => `${BASE}se/${se}.mp3?v=${VER}`;
  function sound(se) {
    if (!SE[se]) return null;
    if (!audios[se]) { audios[se] = new Audio(seUrl(se)); audios[se].preload = 'auto'; }
    return audios[se];
  }

  // 1回だけ流す。次を流すと、前のものは止まる
  function player(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    let run = 0, snd = null;
    function stop() {
      run++;
      ctx.clearRect(0, 0, W, H);
      if (snd) { snd.pause(); snd = null; }
    }
    // o.vol：音の大きさ（0〜100。0 なら鳴らさない）
    function play(item, o) {
      stop();
      const k = KINDS[item.k];
      if (!k) return;
      const id = run, t0 = performance.now();
      const a = o.vol > 0 ? sound(item.se) : null;
      if (a) { a.volume = Math.min(1, o.vol / 100); a.currentTime = 0; snd = a; const r = a.play(); if (r) r.catch(() => { }); }
      (function f() {
        if (id !== run) return;
        const t = (performance.now() - t0) / 1000;
        ctx.clearRect(0, 0, W, H);
        if (t >= k.len) return;
        if (canvas.clientWidth) draw(ctx, item, o, t); // 見えていないときは描かない（音だけ）
        requestAnimationFrame(f);
      })();
    }
    return { play, stop };
  }

  global.FxCore = { W, H, KINDS, SE, FONTS, draw, player, sound, seUrl };
})(window);
