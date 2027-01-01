// 配信専用素材集の絵を描く部品。色を渡すと、その色で描く（画像は透明な canvas、動く背景は 1 コマずつ）
// 色の表 pal の名前：pick にあるものは利用者が選べる色。dep は、選んだ色につられて変わる影・縁の色（影: もとの色）
(() => {
  const TAU = Math.PI * 2;
  // ── 色 ──
  const hex = (c) => (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c).toLowerCase();
  const hsl = (c) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex(c).substr(i, 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2;
    return [d ? (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
  };
  const rgb = (h, s, l) => '#' + [0, 8, 4].map((n) => { const k = (n + h / 30 + 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
  // もとの色 → 影の色 の変わり方を、選んだ色 c にも当てはめる
  const follow = (c, base, shade) => {
    if (hex(c) === hex(base)) return hex(shade);
    const [h, s, l] = hsl(c), [bh, bs, bl] = hsl(base), [sh, ss, sl] = hsl(shade), one = (x) => Math.max(0, Math.min(1, x));
    return rgb((h + (bs && ss ? sh - bh : 0) + 360) % 360, one(s * (bs ? Math.min(1.4, ss / bs) : 1)), one(sl < bl ? l * sl / bl : 1 - (1 - l) * (1 - sl) / (1 - bl || 1)));
  };

  // ── かぶりもの（1200x1200 の中に描く） ──
  const image = (g, p) => {
    const INK = p.ink;
    const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); };
    const at = (x, y, a, s, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); f(); g.restore(); };
    // 羊
    const wool = (L, lw = 5) => { for (const [e, c] of [[lw, INK], [0, p.wool2]]) { g.fillStyle = c; for (const [x, y, r] of L) { circ(x, y, r + e); g.fill(); } } g.fillStyle = p.wool; for (const [x, y, r] of L) { circ(x - r * .06, y - r * .12, r * .88); g.fill(); } };
    const curl = (x, y, s, d) => {   // くるんと巻いた角。d：巻く向き
      g.save(); g.translate(x, y); g.scale(s * d, s); g.lineCap = 'round'; g.lineJoin = 'round'; const T = [];
      for (let i = 0; i <= 46; i++) { const a = -2.5 + i * .128, r = 64 - i * .98; T.push([Math.cos(a) * r + 8, Math.sin(a) * r + 6, 33 - i * .5]); }
      for (const [e, c] of [[7, INK], [0, p.horn]]) { g.fillStyle = c; for (const [x, y, r] of T) { circ(x, y, r + e); g.fill(); } }
      g.strokeStyle = p.horn2; g.lineWidth = 5;
      for (let i = 3; i < 44; i += 5) { const [x, y, r] = T[i], a = -2.5 + i * .128; g.beginPath(); g.moveTo(x - Math.cos(a) * r * .75, y - Math.sin(a) * r * .75); g.quadraticCurveTo(x + Math.cos(a + .8) * r * .3, y + Math.sin(a + .8) * r * .3, x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75); g.stroke(); }
      g.restore();
    };
    const curls = () => { curl(432, 262, 1.12, -1); curl(874, 268, 1.12, 1); };
    const cap = () => {
      const L = [];
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.13 + .74 * i / 8); L.push([653 + Math.cos(a) * 208, 352 + Math.sin(a) * 190 + Math.sin(i) * 1.5, 44 + (i % 2) * 6]); }
      for (let i = 0; i <= 5; i++) { const a = Math.PI * (1.22 + .56 * i / 5); L.push([653 + Math.cos(a) * 150, 322 + Math.sin(a) * 190, 54]); }
      wool(L); g.strokeStyle = p.curl; g.lineWidth = 5; g.lineCap = 'round';
      for (const [x, y] of [[540, 196], [610, 160], [690, 156], [764, 190]]) { g.beginPath(); g.arc(x, y, 15, .4, 2.7); g.stroke(); }
    };
    const friend = () => {
      g.save(); g.translate(600, 600); g.scale(2, 2); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = p.leg;
      for (const [q, d] of [[-48, 0], [-14, 1], [20, 0], [50, 1]]) { g.beginPath(); g.roundRect(q - 9, 38, 18, 44 - 6 * Math.abs(Math.sin(d * 1.6)), 8); g.fill(); g.stroke(); }
      wool([[-70, 2, 34], [-44, -32, 38], [0, -44, 42], [44, -32, 36], [66, 4, 34], [36, 32, 36], [-6, 36, 38], [-46, 30, 36], [0, 0, 50], [-30, 0, 40], [34, 0, 40]]);
      g.translate(72, -28); g.fillStyle = p.face; g.beginPath(); g.ellipse(0, 4, 34, 38, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ff9d9d88'; circ(-17, 16, 8); g.fill(); circ(19, 16, 8); g.fill(); g.lineWidth = 4.5; g.lineCap = 'round';
      for (const q of [-11, 13]) { g.beginPath(); g.arc(q, 5, 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.beginPath(); g.arc(-3, 14, 4, .2, 2.9); g.moveTo(5 + 4 * Math.cos(.2), 14 + 4 * Math.sin(.2)); g.arc(5, 14, 4, .2, 2.9); g.stroke();
      wool([[-16, -30, 15], [2, -36, 17], [18, -29, 14]], 4); curl(-34, -10, .34, -1); curl(35, -10, .34, 1); g.restore();
    };
    // 鬼：しましまの角。根もとが (0,0)、先が上
    const horn = () => {
      const s = () => { g.beginPath(); g.moveTo(-52, 0); g.quadraticCurveTo(-44, -92, 14, -150); g.quadraticCurveTo(24, -156, 26, -142); g.quadraticCurveTo(62, -70, 52, 0); g.quadraticCurveTo(0, 26, -52, 0); g.closePath(); };
      s(); const q = g.createLinearGradient(-50, 0, 52, 0); q.addColorStop(0, p.horn1); q.addColorStop(.6, p.horn); q.addColorStop(1, p.horn2); g.fillStyle = q; g.fill();
      g.save(); s(); g.clip(); g.strokeStyle = p.stripe; g.lineWidth = 17; for (const y of [-22, -66, -108]) { g.beginPath(); g.moveTo(-70, y); g.quadraticCurveTo(0, y + 26, 70, y - 4); g.stroke(); }
      g.strokeStyle = '#fff8'; g.lineWidth = 9; g.beginPath(); g.moveTo(-30, -12); g.quadraticCurveTo(-26, -76, 4, -122); g.stroke(); g.restore(); s(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    };
    const mask = (cord) => {
      if (cord) for (const [w, c] of [[16, INK], [9, p.cord]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(372, 560); g.quadraticCurveTo(450, 415, 690, 432); g.stroke(); }
      at(752, 462, .3, 1.02, () => {
        for (const d of [-1, 1]) at(d * 58, -88, d * .2, .52, () => { g.scale(d, 1); horn(); });
        g.fillStyle = p.hair; g.strokeStyle = INK; g.lineWidth = 6; for (const [x, y, r] of [[-84, -66, 34], [-44, -96, 38], [0, -106, 40], [44, -96, 38], [84, -66, 34]]) { circ(x, y, r + 4); g.fill(); }
        const f = () => { g.beginPath(); g.moveTo(-108, -30); g.bezierCurveTo(-112, -112, 112, -112, 108, -30); g.bezierCurveTo(112, 62, 56, 112, 0, 112); g.bezierCurveTo(-56, 112, -112, 62, -108, -30); g.closePath(); };
        f(); const q = g.createRadialGradient(-30, -40, 10, 0, 0, 150); q.addColorStop(0, p.face1); q.addColorStop(1, p.face); g.fillStyle = q; g.fill(); g.stroke();
        g.save(); f(); g.clip(); g.fillStyle = p.hair; for (const [x, y, r] of [[-70, -84, 30], [-26, -98, 30], [24, -98, 30], [70, -84, 30]]) { circ(x, y, r); g.fill(); } g.restore();
        g.strokeStyle = p.hair; g.lineWidth = 15; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 76, -46); g.quadraticCurveTo(d * 48, -52, d * 20, -26); g.stroke(); }
        for (const d of [-1, 1]) { g.fillStyle = '#fff'; circ(d * 44, -6, 23); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.fillStyle = '#3a1f28'; circ(d * 39, -4, 11); g.fill(); g.fillStyle = '#fff'; circ(d * 39 - 4, -9, 4); g.fill(); g.fillStyle = p.cheek; circ(d * 76, 30, 15); g.fill(); }
        g.fillStyle = p.nose; g.beginPath(); g.ellipse(0, 24, 20, 14, 0, 0, TAU); g.fill();
        g.beginPath(); g.moveTo(-54, 50); g.quadraticCurveTo(0, 66, 54, 50); g.quadraticCurveTo(44, 92, 0, 92); g.quadraticCurveTo(-44, 92, -54, 50); g.closePath(); g.fillStyle = p.mouth; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
        g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 40, 55); g.lineTo(d * 20, 58); g.lineTo(d * 30, 30); g.closePath(); g.fill(); g.stroke(); }
      });
    };
    const party = () => at(712, 434, .34, .86, () => {
      const s = () => { g.beginPath(); g.moveTo(-82, 6); g.lineTo(-7, -158); g.quadraticCurveTo(0, -168, 7, -158); g.lineTo(82, 6); g.quadraticCurveTo(0, 40, -82, 6); g.closePath(); };
      s(); g.fillStyle = p.base; g.fill(); g.save(); s(); g.clip(); g.fillStyle = p.stripe;
      for (let i = -6; i < 6; i++) { g.beginPath(); g.moveTo(-120, i * 56 + 30); g.lineTo(120, i * 56 - 60); g.lineTo(120, i * 56 - 34); g.lineTo(-120, i * 56 + 56); g.fill(); }
      g.fillStyle = p.dot; for (const [x, y] of [[-28, -22], [34, -12], [2, -78], [-2, 14]]) { circ(x, y, 12); g.fill(); }
      g.fillStyle = '#2a508022'; g.beginPath(); g.moveTo(20, -170); g.lineTo(90, 40); g.lineTo(34, 40); g.closePath(); g.fill(); g.restore(); s(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
      for (const [e, c] of [[5, INK], [0, p.pom]]) { g.fillStyle = c; for (const [x, y, r] of [[0, -166, 24], [-20, -152, 17], [20, -152, 17], [-17, -180, 17], [17, -180, 17]]) { circ(x, y, r + e); g.fill(); } }
    });
    const glasses = (heart) => {
      const lens = () => {
        g.beginPath();
        if (heart) { g.moveTo(0, 74); g.bezierCurveTo(-118, 8, -104, -74, -44, -74); g.bezierCurveTo(-18, -74, -4, -60, 0, -44); g.bezierCurveTo(4, -60, 18, -74, 44, -74); g.bezierCurveTo(104, -74, 118, 8, 0, 74); }
        else { g.moveTo(-84, -46); g.quadraticCurveTo(0, -62, 84, -46); g.quadraticCurveTo(94, -44, 90, -14); g.bezierCurveTo(82, 66, -66, 72, -88, -10); g.quadraticCurveTo(-94, -44, -84, -46); }
        g.closePath();
      };
      g.strokeStyle = p.frame; g.lineWidth = 17; g.beginPath(); g.moveTo(560, 650); g.quadraticCurveTo(596, 628, 632, 652); g.stroke(); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(596 + d * 190, 642); g.lineTo(596 + d * 216, 632); g.stroke(); }
      for (const d of [-1, 1]) at(596 + d * 108, 674, 0, 1, () => {
        g.save(); g.scale(d, 1); lens(); const q = g.createLinearGradient(0, -70, 0, 74); q.addColorStop(0, p.lens); q.addColorStop(1, p.lens2); g.fillStyle = q; g.fill(); g.strokeStyle = p.frame; g.lineWidth = 11; g.stroke(); g.restore();
        g.save(); g.scale(d, 1); lens(); g.scale(d, 1); g.clip(); g.fillStyle = '#ffffff66'; g.beginPath(); g.moveTo(-40, -90); g.lineTo(-8, -90); g.lineTo(-56, 90); g.lineTo(-88, 90); g.fill(); g.beginPath(); g.moveTo(8, -90); g.lineTo(20, -90); g.lineTo(-28, 90); g.lineTo(-40, 90); g.fill(); g.restore();
      });
    };
    // ── お正月 ──
    const fs = (c, w = 6) => { g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };   // ぬって、線でふちどる
    const oval = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
    const poly = (L) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const box = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    const flower = (x, y, r, a, c) => at(x, y, a, r / 50, () => {   // 梅
      const P = [0, 1, 2, 3, 4].map((i) => [Math.cos(i * TAU / 5 - TAU / 4) * 28, Math.sin(i * TAU / 5 - TAU / 4) * 28]);
      for (const [e, k] of [[6, INK], [0, c]]) { g.fillStyle = k; for (const [u, v] of P) { circ(u, v, 23 + e); g.fill(); } }
      g.strokeStyle = p.pollen; g.lineWidth = 4; for (let i = 0; i < 10; i++) { const q = i * TAU / 10 + .3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q) * 22, Math.sin(q) * 22); g.stroke(); g.fillStyle = p.pollen; circ(Math.cos(q) * 23, Math.sin(q) * 23, 3.6); g.fill(); } circ(0, 0, 7); g.fill();
    });
    const leaf = (x, y, a, s, c) => at(x, y, a, s, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(40, -40, 100, 0); g.quadraticCurveTo(40, 40, 0, 0); g.closePath(); fs(c, 6 / s); g.beginPath(); g.moveTo(10, 0); g.lineTo(74, 0); g.lineWidth = 4 / s; g.stroke(); });
    const mochi = (y, a, b) => {
      const s = () => { g.beginPath(); g.moveTo(600 - a, y); g.bezierCurveTo(600 - a, y - b * 1.35, 600 + a, y - b * 1.35, 600 + a, y); g.bezierCurveTo(600 + a, y + b, 600 - a, y + b, 600 - a, y); g.closePath(); };
      s(); g.fillStyle = p.mochi2; g.fill(); g.save(); s(); g.clip(); g.fillStyle = p.mochi; oval(600 - a * .04, y - b * .42, a * 1.02, b * .95); g.fill(); g.restore(); s(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    };
    const kagami = (smile) => {
      for (const d of [-1, 1]) at(600 + d * 140, 640, 0, 1, () => { g.scale(d, 1); poly([[0, 0], [46, 0], [46, 34], [66, 34], [66, 76], [88, 76], [88, 128], [40, 128], [40, 84], [20, 84], [20, 42], [0, 42]]); fs('#fff', 5); });   // 紙垂
      mochi(640, 178, 78); mochi(528, 128, 62);
      circ(600, 432, 54); fs(p.orange); g.fillStyle = '#ffffff70'; oval(580, 412, 15, 10, -.6); g.fill();
      at(604, 384, -.2, .62, () => leaf(0, 0, -.35, 1, p.leaf)); at(598, 384, 0, .5, () => leaf(0, 0, Math.PI + .5, 1, p.leaf));
      if (smile) { g.strokeStyle = INK; g.lineWidth = 7; for (const d of [-1, 1]) { g.beginPath(); g.arc(600 + d * 52, 634, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.beginPath(); g.arc(592, 648, 8, .2, 2.9); g.moveTo(608 + 8 * Math.cos(.2), 648 + 8 * Math.sin(.2)); g.arc(608, 648, 8, .2, 2.9); g.stroke(); g.fillStyle = '#ff9d9d99'; for (const d of [-1, 1]) { oval(600 + d * 90, 656, 17, 11); g.fill(); } }
    };
    const shishi = () => {
      // うしろの布（うずまきの柄）
      g.beginPath(); g.moveTo(400, 470); g.quadraticCurveTo(330, 640, 372, 800); g.quadraticCurveTo(425, 770, 470, 806); g.quadraticCurveTo(535, 772, 600, 806); g.quadraticCurveTo(665, 772, 730, 806); g.quadraticCurveTo(775, 770, 828, 800); g.quadraticCurveTo(870, 640, 800, 470); g.closePath(); fs(p.cloth);
      g.strokeStyle = '#ffffffd0'; g.lineWidth = 6; for (const [x, y, d] of [[392, 620, 1], [410, 730, -1], [808, 620, -1], [790, 730, 1]]) { g.beginPath(); for (let i = 0; i < 30; i++) { const a = i * .33 * d, r = 3 + i * .72; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
      for (const d of [-1, 1]) at(600 + d * 178, 470, d * .35, 1, () => { g.scale(d, 1); g.beginPath(); g.moveTo(-20, 34); g.quadraticCurveTo(10, -80, 74, -72); g.quadraticCurveTo(78, 10, 6, 54); g.closePath(); fs(p.face); g.beginPath(); g.moveTo(8, 22); g.quadraticCurveTo(24, -36, 56, -48); g.quadraticCurveTo(54, 0, 16, 32); g.closePath(); g.fillStyle = p.gold; g.fill(); });
      const f = () => { g.beginPath(); g.moveTo(424, 470); g.bezierCurveTo(424, 350, 776, 350, 776, 470); g.bezierCurveTo(800, 560, 790, 640, 762, 690); g.quadraticCurveTo(600, 730, 438, 690); g.bezierCurveTo(410, 640, 400, 560, 424, 470); g.closePath(); };
      f(); fs(p.face, 7); g.save(); f(); g.clip(); g.fillStyle = '#ffffff22'; oval(520, 430, 120, 60, -.3); g.fill(); g.restore();
      // 口と歯
      box(462, 632, 276, 88, 34); fs(p.mouth); for (let i = 0; i < 6; i++) { box(478 + i * 41, 640, 39, 32, 7); fs(p.gold, 4); box(478 + i * 41, 680, 39, 32, 7); fs(p.gold, 4); }
      // 目・まゆ・鼻
      for (const d of [-1, 1]) { circ(600 + d * 88, 520, 50); fs(p.gold); circ(600 + d * 88, 520, 35); fs('#fff', 4); circ(600 + d * 80, 524, 17); g.fillStyle = '#2a1820'; g.fill(); g.fillStyle = '#fff'; circ(600 + d * 80 - 6, 517, 6); g.fill(); at(600 + d * 92, 452, d * .2, 1, () => { g.beginPath(); g.moveTo(-62, 12); g.quadraticCurveTo(-34, -34, 0, -10); g.quadraticCurveTo(34, -34, 62, 12); g.quadraticCurveTo(0, 26, -62, 12); g.closePath(); fs(p.gold); }); }
      g.beginPath(); g.moveTo(546, 612); g.quadraticCurveTo(534, 570, 572, 566); g.quadraticCurveTo(600, 536, 628, 566); g.quadraticCurveTo(666, 570, 654, 612); g.quadraticCurveTo(600, 632, 546, 612); g.closePath(); fs(p.gold); for (const d of [-1, 1]) { oval(600 + d * 24, 598, 10, 7); g.fillStyle = INK; g.fill(); }
      // たてがみ
      const L = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.08 + .84 * i / 8); L.push([600 + Math.cos(a) * 172, 462 + Math.sin(a) * 92, 38 + (i % 2) * 8]); } for (let i = 0; i < 5; i++) L.push([520 + i * 40, 356 - (i % 2) * 14, 44]);
      wool(L, 6); circ(600, 414, 20); fs(p.gold);
    };
    const kanzashi = () => {
      g.lineCap = 'round'; for (const [x, n] of [[520, 5], [570, 6], [620, 4]]) { g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(x, 640); g.lineTo(x, 660 + n * 34); g.stroke(); g.strokeStyle = p.cord; g.lineWidth = 5; g.stroke(); for (let i = 0; i < n; i++) flower(x, 672 + i * 34, 17, i * .5, i % 2 ? p.b : p.a); }
      for (const [r, a0, a1] of [[88, 2.7, 5.1], [118, 2.8, 4.9], [146, 2.9, 4.75]]) { for (const [w, c] of [[13, INK], [6, p.cord]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(690, 560, r, r * .8, .5, a0 + .6, a1 + .9); g.stroke(); } }
      leaf(660, 560, -.35, 1.35, p.leaf); leaf(650, 610, .35, 1.2, p.leaf); leaf(500, 560, Math.PI + .5, 1.2, p.leaf);
      flower(690, 520, 62, .3, p.b); flower(480, 610, 56, .9, p.b); flower(580, 570, 98, 0, p.a);
    };
    const daruma = (eyes) => {
      const s = () => { g.beginPath(); g.moveTo(600, 380); g.bezierCurveTo(740, 380, 800, 500, 800, 620); g.bezierCurveTo(800, 770, 710, 812, 600, 812); g.bezierCurveTo(490, 812, 400, 770, 400, 620); g.bezierCurveTo(400, 500, 460, 380, 600, 380); g.closePath(); };
      s(); g.fillStyle = p.body2; g.fill(); g.save(); s(); g.clip(); g.fillStyle = p.body; oval(590, 560, 208, 218); g.fill(); g.fillStyle = '#ffffff30'; oval(505, 440, 44, 24, -.7); g.fill();
      g.strokeStyle = p.gold; g.lineWidth = 11; for (const d of [-1, 1]) { for (const [r, y] of [[44, 742], [76, 742]]) { g.beginPath(); g.arc(600 + d * 128, y, r, d > 0 ? 2.6 : -.9, d > 0 ? 4.1 : .55); g.stroke(); } } for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(600 + i * 30, 734); g.quadraticCurveTo(600 + i * 44, 766, 600 + i * 34, 796); g.stroke(); } g.restore();
      s(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(600, 474); g.bezierCurveTo(650, 430, 752, 470, 744, 570); g.bezierCurveTo(738, 670, 664, 694, 600, 694); g.bezierCurveTo(536, 694, 462, 670, 456, 570); g.bezierCurveTo(448, 470, 550, 430, 600, 474); g.closePath(); fs(p.skin);
      g.fillStyle = '#ff9d9d88'; for (const d of [-1, 1]) { oval(600 + d * 100, 632, 20, 13); g.fill(); }
      for (const d of [-1, 1]) { circ(600 + d * 62, 570, 38); fs('#fff', 6); if (eyes > (d > 0 ? 1 : 0)) { circ(600 + d * 60, 572, 22); g.fillStyle = '#2a1820'; g.fill(); g.fillStyle = '#fff'; circ(600 + d * 60 - 8, 563, 7); g.fill(); }
        g.fillStyle = p.hair; g.beginPath(); g.moveTo(600 + d * 14, 520); g.quadraticCurveTo(600 + d * 60, 470, 600 + d * 122, 518); g.quadraticCurveTo(600 + d * 66, 508, 600 + d * 14, 520); g.fill(); g.strokeStyle = p.hair; g.lineWidth = 7; g.stroke();
        g.beginPath(); g.moveTo(600 + d * 12, 640); g.quadraticCurveTo(600 + d * 58, 632, 600 + d * 92, 662); g.quadraticCurveTo(600 + d * 50, 662, 600 + d * 12, 640); g.fill(); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(600, 604, 12, .3, 2.8); g.stroke(); g.beginPath(); g.arc(600, 652, 15, .3, 2.8); g.stroke();
    };
    const kado = () => at(600, 780, 0, 1.2, () => {
      for (let i = 0; i < 9; i++) { g.save(); g.translate(0, -95); g.rotate(-2.75 + i * .29 + Math.PI / 2); g.fillStyle = i % 2 ? p.pine : p.pine2; oval(0, -62, 15, 62); g.fill(); g.restore(); }
      for (const [q, h] of [[-38, 250], [38, 215], [0, 310]]) { poly([[q - 25, -80], [q - 25, -h + 42], [q + 25, -h], [q + 25, -80]]); fs(p.bamboo, 5); oval(q, -h + 22, 12, 28, .85); fs(p.cut, 5); g.beginPath(); g.moveTo(q - 25, -h + 105); g.lineTo(q + 25, -h + 105); g.stroke(); }
      box(-68, -100, 136, 100, 12); fs(p.tub, 5); g.fillStyle = p.band; g.fillRect(-68, -66, 136, 24); g.strokeRect(-68, -66, 136, 24); flower(-44, -110, 29, .3, p.a); flower(46, -114, 29, .8, p.b); flower(2, -100, 25, 0, p.a);
    });
    const fan = (sun) => {
      const X = 600, Y = 800, A = Math.PI * 1.11, D = Math.PI * .78, n = 14, pt = (r, i) => [X + Math.cos(A + D * i / n) * r, Y + Math.sin(A + D * i / n) * r];
      for (let i = 0; i <= n; i++) { const [x, y] = pt(214, i); for (const [w, c] of [[17, INK], [9, p.bone]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.lineTo(x, y); g.stroke(); } }
      const s = () => { g.beginPath(); for (let i = 0; i <= n; i++) g[i ? 'lineTo' : 'moveTo'](...pt(i % 2 ? 424 : 410, i)); for (let i = n; i >= 0; i--) g.lineTo(...pt(i % 2 ? 196 : 188, i)); g.closePath(); };
      s(); g.fillStyle = p.paper; g.fill(); g.save(); s(); g.clip(); if (sun) { circ(600, 494, 80); g.fillStyle = p.sun; g.fill(); }
      g.strokeStyle = p.edge; g.lineWidth = 44; g.beginPath(); for (let i = 0; i <= n; i++) g[i ? 'lineTo' : 'moveTo'](...pt(i % 2 ? 424 : 410, i)); g.stroke(); g.fillStyle = '#5b2a3c1c'; for (let i = 1; i < n; i += 2) { poly([pt(170, i), pt(440, i), pt(440, i + 1), pt(170, i + 1)]); g.fill(); } g.restore();
      s(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); circ(X, Y, 15); fs(p.edge);
    };
    const ema = (deco) => {
      for (const [w, c] of [[18, INK], [10, p.cord]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(586, 456); g.bezierCurveTo(520, 330, 680, 330, 614, 456); g.stroke(); }
      poly([[392, 512], [600, 432], [808, 512], [808, 780], [392, 780]]); fs(p.wood, 7); g.save(); g.clip(); g.strokeStyle = p.wood2; g.lineWidth = 5; for (const [y, d] of [[556, 12], [610, -10], [668, 14], [724, -8]]) { g.beginPath(); g.moveTo(380, y); g.bezierCurveTo(500, y + d, 680, y - d, 820, y + d / 2); g.stroke(); } g.restore();
      poly([[368, 528], [600, 438], [832, 528], [832, 496], [600, 404], [368, 496]]); fs(p.edge, 7); circ(600, 466, 13); fs('#fff', 5);
      if (deco) { flower(752, 720, 48, .2, p.a); flower(694, 750, 31, .8, p.b); leaf(716, 690, -2.5, .62, p.leaf); }
    };
    const pochi = () => at(600, 600, .07, 1, () => {
      box(-140, -210, 280, 420, 16); fs(p.paper, 7); g.save(); box(-140, -210, 280, 420, 16); g.clip(); g.fillStyle = p.sun; circ(140, 210, 128); g.fill(); g.fillStyle = '#ffffff40'; circ(140, 210, 90); g.fill(); g.fillStyle = '#5b2a3c1c'; g.fillRect(-150, -150, 300, 12); g.restore();
      box(-140, -210, 280, 66, 16); fs(p.edge, 7);
      for (const d of [-1, 1]) for (const [w, c] of [[17, INK], [9, d < 0 ? p.cord : p.cord2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(d * 60, -104, d * 128, -40, 0, -20); g.moveTo(0, -20); g.quadraticCurveTo(d * 46, 12, d * 84, 48); g.stroke(); }
      for (const [w, c] of [[17, INK], [9, p.cord]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-134, -20); g.lineTo(134, -20); g.stroke(); } flower(0, -20, 40, 0, p.a);
    });

    // ── 季節・お祝い・いつでも ──
    const both = (f) => { for (const d of [-1, 1]) f(d); };
    const path = (L, close) => { g.beginPath(); g.moveTo(...L[0]); for (const q of L.slice(1)) q.length === 2 ? g.lineTo(...q) : q.length === 4 ? g.quadraticCurveTo(...q) : g.bezierCurveTo(...q); if (close) g.closePath(); };
    const rope = (L, c, w) => { for (const [k, q] of [[w + 13, INK], [w, c]]) { g.strokeStyle = q; g.lineWidth = k; path(L); g.stroke(); } };   // ふちどりのある線
    const shine = (x, y, a, b, r = -.6) => { g.fillStyle = '#ffffff80'; oval(x, y, a, b, r); g.fill(); };
    const star = (x, y, r, c, w = 6, k = .5) => { poly([...Array(10)].map((_, i) => { const a = i * TAU / 10 - TAU / 4, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); w ? fs(c, w) : (g.fillStyle = c, g.fill()); };
    const heartP = (x, y, r) => path([[x, y + r * .95], [x - r * .3, y + r * .7, x - r * 1.16, y + r * .24, x - r * 1.12, y - r * .36], [x - r * 1.06, y - r * .98, x - r * .24, y - r * .98, x, y - r * .4], [x + r * .24, y - r * .98, x + r * 1.06, y - r * .98, x + r * 1.12, y - r * .36], [x + r * 1.16, y + r * .24, x + r * .3, y + r * .7, x, y + r * .95]], 1);
    const ears = (k) => both((d) => at(600 + d * { cat: 165, fox: 172, rabbit: 112, bear: 178, dog: 205 }[k], k === 'rabbit' ? 700 : 600, d * { cat: .24, fox: .24, rabbit: .17, bear: .1, dog: .1 }[k], 1, () => {
      g.scale(d, 1);
      const S = { cat: [[-92, 78], [-70, -50, 8, -128], [34, -152, 50, -118], [96, -20, 92, 78], [0, 108, -92, 78]], fox: [[-104, 84], [-84, -70, 14, -176], [36, -196, 48, -168], [106, -50, 104, 84], [0, 116, -104, 84]], rabbit: [[-54, 60], [-104, -130, -78, -330, 2, -336], [82, -330, 104, -130, 54, 60], [0, 84, -54, 60]], bear: [[-84, 66], [-120, -96, 120, -96, 84, 66], [0, 96, -84, 66]], dog: [[-64, -40], [-10, -110, 62, -70], [120, 10, 104, 130], [92, 196, 34, 176], [-34, 120, -64, -40]] }[k];
      path(S, 1); fs(p.fur, 7);
      if (k === 'fox') { g.save(); path(S, 1); g.clip(); g.fillStyle = p.tip; g.beginPath(); g.moveTo(-60, -84); g.lineTo(-20, -112); g.lineTo(0, -84); g.lineTo(28, -114); g.lineTo(48, -84); g.lineTo(90, -110); g.lineTo(90, -220); g.lineTo(-60, -220); g.fill(); g.restore(); path(S, 1); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
      if (k !== 'dog') { g.save(); g.translate(0, { cat: 22, fox: 32, rabbit: -44, bear: 8 }[k]); g.scale({ cat: .58, fox: .56, rabbit: .5, bear: .58 }[k], { cat: .6, fox: .56, rabbit: .74, bear: .58 }[k]); path(S, 1); g.fillStyle = p.inner; g.fill(); g.restore(); }
      if (k === 'cat' || k === 'fox') { path([[-70, 78], [-52, 40, -40, 22], [-34, 44], [-14, 24, -6, 10], [-4, 40], [12, 36, 26, 22], [22, 60, 30, 88], [-20, 98, -70, 78]], 1); g.fillStyle = p.fluff; g.fill(); }
    }));
    const devil = () => both((d) => at(600 + d * 150, 600, d * .12, 1, () => { g.scale(d, 1); const s = () => path([[-48, 44], [-62, -70, 6, -96, 34, -176], [40, -192, 54, -190, 58, -174], [90, -84, 70, -10, 50, 44], [0, 68, -48, 44]], 1); s(); const q = g.createLinearGradient(-50, 0, 70, 0); q.addColorStop(0, p.horn1); q.addColorStop(1, p.horn); g.fillStyle = q; g.fill(); g.save(); s(); g.clip(); g.strokeStyle = p.horn2; g.lineWidth = 8; for (const y of [6, -38, -80]) { g.beginPath(); g.moveTo(-70, y - 8); g.quadraticCurveTo(10, y + 24, 90, y - 16); g.stroke(); } g.restore(); s(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); shine(-10, -40, 7, 34, .5); }));
    const halo = () => { for (const [w, c] of [[52, INK], [38, p.gold2], [24, p.gold]]) { g.strokeStyle = c; g.lineWidth = w; oval(600, 600, 210, 62); g.stroke(); } g.strokeStyle = '#ffffffc0'; g.lineWidth = 8; g.beginPath(); g.ellipse(600, 596, 212, 60, 0, 2.5, 4.1); g.stroke(); };
    const wings = () => both((d) => at(600 + d * 60, 640, 0, 1, () => { g.scale(d, 1); for (const [a, l, w] of [[1.05, 170, 44], [.62, 230, 52], [.2, 290, 58], [-.22, 330, 62], [-.62, 340, 62]]) at(0, 0, a - .1, 1, () => { oval(l * .56, 0, l * .5, w); fs(p.wing, 7); g.strokeStyle = p.wing2; g.lineWidth = 7; path([[l * .4, w * .3], [l * .7, w * .46, l * .92, w * .1]]); g.stroke(); }); oval(36, -34, 72, 62, -.6); fs(p.wing, 7); }));
    const batw = () => both((d) => at(600 + d * 40, 640, 0, 1, () => { g.scale(d, 1); path([[0, 0], [60, -150, 200, -230], [230, -240, 240, -214], [330, -120, 330, 40], [270, -20, 220, 50], [180, -10, 130, 74], [90, 20, 0, 60]], 1); fs(p.wing, 7); g.strokeStyle = p.wing2; g.lineWidth = 7; for (const [x, y] of [[326, 30], [220, 40], [130, 62]]) { path([[214, -218], [190 + (x - 200) * .4, -90, x, y]]); g.stroke(); } }));
    const santa = () => {
      path([[414, 660], [420, 470, 540, 350, 690, 366], [820, 384, 872, 480, 872, 590], [820, 520, 768, 520], [800, 590, 790, 660]], 1); fs(p.cap, 7); g.strokeStyle = p.cap2; g.lineWidth = 9; path([[768, 520], [742, 478, 690, 470]]); g.stroke(); path([[520, 500], [560, 440, 620, 424]]); g.stroke();
      wool([...Array(9)].map((_, i) => [420 + i * 45, 676 + Math.sin(i * 2) * 4, 44]), 6); wool([[872, 612, 34], [846, 592, 26], [898, 594, 26], [852, 632, 26], [894, 632, 26]], 6);
    };
    const antler = () => both((d) => at(600 + d * 120, 700, d * .12, 1, () => { g.scale(d, 1); const L = [[[0, 0], [0, -120, 60, -170, 70, -300]], [[16, -110], [70, -120, 104, -170, 120, -230]], [[52, -190], [10, -220, -10, -250, -14, -290]]]; for (const [w, c] of [[56, INK], [42, p.horn]]) { g.strokeStyle = c; g.lineWidth = w; for (const l of L) { path(l); g.stroke(); } } g.strokeStyle = '#ffffff50'; g.lineWidth = 9; path([[-8, -30], [-6, -110, 46, -170, 58, -280]]); g.stroke(); }));
    const witch = () => {
      oval(600, 720, 318, 66); fs(p.cap, 7); oval(600, 706, 250, 40); g.fillStyle = p.cap2; g.fill();
      path([[432, 706], [470, 540, 530, 420, 640, 322], [700, 278, 790, 330, 770, 384], [716, 366, 694, 420, 716, 500], [740, 590, 760, 640, 768, 706], [600, 768, 432, 706]], 1); fs(p.cap, 7);
      path([[442, 664], [600, 726, 758, 664], [768, 706], [600, 768, 432, 706]], 1); fs(p.band, 6); box(566, 684, 68, 62, 10); fs(p.gold, 6); box(584, 701, 32, 28, 5); g.fillStyle = p.band; g.fill(); star(560, 560, 30, p.gold, 0); star(640, 460, 19, p.gold, 0); star(664, 610, 17, p.gold, 0);
    };
    const pumpkin = (face) => {
      path([[586, 470], [570, 400, 620, 372], [660, 366, 650, 396], [620, 410, 632, 470]], 1); fs(p.stem); for (const o of [-138, 138, -74, 74, 0]) { oval(600 + o, 610, 104, 146); fs(p.skin, 6); } shine(486, 530, 14, 40, .4);
      if (face) { g.fillStyle = p.face; both((d) => { path([[600 + d * 92, 548], [600 + d * 130, 612], [600 + d * 50, 612]], 1); g.fill(); }); path([[600, 612], [616, 640], [584, 640]], 1); g.fill(); path([[470, 654], [600, 700, 730, 654], [716, 730, 640, 736], [636, 712], [606, 712], [602, 740], [500, 730, 470, 654]], 1); g.fill(); }
    };
    const ribbon = () => {
      both((d) => { path([[600, 610], [600 + d * 30, 720, 600 + d * 110, 790], [600 + d * 116, 752], [600 + d * 164, 752], [600 + d * 90, 690, 600 + d * 46, 600]], 1); fs(p.cloth2, 7); });
      both((d) => { path([[600, 600], [600 + d * 60, 470, 600 + d * 240, 440, 600 + d * 246, 540], [600 + d * 262, 600, 600 + d * 246, 660], [600 + d * 240, 756, 600 + d * 60, 720, 600, 600]], 1); fs(p.cloth, 7); g.strokeStyle = p.cloth2; g.lineWidth = 9; for (const [y, l] of [[-34, 130], [0, 150], [32, 120]]) { path([[600 + d * 52, 600 + y * .5], [600 + d * 100, 600 + y * .9, 600 + d * l, 600 + y]]); g.stroke(); } });
      box(556, 548, 88, 104, 30); fs(p.cloth, 7); g.strokeStyle = p.cloth2; g.lineWidth = 8; path([[588, 574], [580, 600, 588, 628]]); g.stroke();
    };
    const daisy = (x, y, r, a, c) => at(x, y, a, r / 50, () => { for (const [e, k] of [[6, INK], [0, c]]) { g.fillStyle = k; for (let i = 0; i < 8; i++) { const q = i * TAU / 8; oval(Math.cos(q) * 30, Math.sin(q) * 30, 21 + e, 13 + e, q); g.fill(); } } circ(0, 0, 14); g.fillStyle = p.pollen; g.fill(); });
    const wreath = () => { const P = [...Array(9)].map((_, i) => { const a = Math.PI * (1.02 + .96 * i / 8); return [600 + Math.cos(a) * 262, 660 + Math.sin(a) * 150, a]; }); P.forEach(([x, y, a], i) => { leaf(x, y, a - .9, .7, p.leaf); leaf(x, y, a + 1.1, .62, p.leaf); }); P.forEach(([x, y], i) => (i % 2 ? daisy : flower)(x, y, i % 2 ? 40 : 46, i, [p.a, p.b, p.c, p.b][i % 4])); };
    const phones = (cat) => {
      if (cat) both((d) => at(600 + d * 156, 420, d * .5, 1.35, () => { path([[-64, 34], [-40, -50, 0, -88], [40, -50, 64, 34]], 1); fs(p.body, 7); path([[-32, 22], [-20, -22, 0, -46], [20, -22, 32, 22]], 1); g.fillStyle = p.acc; g.fill(); }));
      for (const [w, c] of [[60, INK], [46, p.body], [12, p.acc]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(600, 650, 252, 242, 0, Math.PI * 1.03, Math.PI * 1.97); g.stroke(); }
      both((d) => at(600 + d * 250, 680, 0, 1, () => { g.scale(d, 1); box(-52, -92, 50, 184, 24); fs(p.pad, 7); box(-20, -100, 86, 200, 40); fs(p.body, 7); circ(24, 0, 34); fs(p.acc, 6); shine(14, -62, 8, 20, .3); }));
    };
    const round = () => { both((d) => { circ(600 + d * 112, 610, 92); g.fillStyle = '#dff1ff55'; g.fill(); for (const [w, c] of [[26, INK], [15, p.frame]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } g.fillStyle = '#ffffff70'; path([[600 + d * 112 - 44, 560], [600 + d * 112 - 16, 544], [600 + d * 112 - 48, 660], [600 + d * 112 - 66, 640]], 1); g.fill(); }); rope([[582, 600], [600, 584, 618, 600]], p.frame, 13); both((d) => rope([[600 + d * 206, 590], [600 + d * 232, 580]], p.frame, 13)); };
    const nosy = () => { both((d) => { g.fillStyle = p.hair; path([[600 + d * 40, 488], [600 + d * 110, 430, 600 + d * 200, 494], [600 + d * 120, 484, 600 + d * 40, 512]], 1); fs(p.hair, 6); }); round(); path([[566, 610], [540, 690, 520, 734], [540, 786, 600, 782], [660, 786, 680, 734], [660, 690, 634, 610], [600, 590, 566, 610]], 1); fs(p.nose, 7); shine(580, 700, 12, 26, .2); both((d) => { path([[600, 776], [600 + d * 60, 760, 600 + d * 110, 800], [600 + d * 150, 826, 600 + d * 176, 800], [600 + d * 160, 890, 600 + d * 80, 872], [600 + d * 20, 860, 600, 812]], 1); fs(p.hair, 6); }); };
    const sprout = () => { rope([[600, 780], [586, 700, 604, 620]], p.leaf2, 15); at(604, 628, -.5, 1, () => { path([[0, 0], [50, -110, 210, -80], [190, 60, 0, 0]], 1); fs(p.leaf, 7); g.strokeStyle = p.leaf2; g.lineWidth = 7; path([[24, -8], [90, -30, 150, -56]]); g.stroke(); }); at(604, 628, .35, 1, () => { g.scale(-1, 1); path([[0, 0], [50, -100, 180, -76], [164, 50, 0, 0]], 1); fs(p.leaf, 7); g.strokeStyle = p.leaf2; g.lineWidth = 7; path([[22, -8], [80, -28, 130, -50]]); g.stroke(); }); };
    const straw = () => { oval(600, 700, 340, 86); fs(p.straw, 7); g.strokeStyle = p.straw2; g.lineWidth = 5; for (const k of [.9, .78, .66]) { oval(600, 700, 340 * k, 86 * k); g.stroke(); } const s = () => path([[410, 690], [410, 430, 790, 430, 790, 690], [600, 760, 410, 690]], 1); s(); fs(p.straw, 7); g.save(); s(); g.clip(); g.strokeStyle = p.straw2; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(600, 440 + i * 34, 210, 50, 0, .1, Math.PI - .1); g.stroke(); } g.lineWidth = 62; g.strokeStyle = p.band; path([[400, 654], [600, 724, 800, 654]]); g.stroke(); g.restore(); s(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); };
    const chef = () => { wool([[470, 520, 84], [730, 520, 84], [530, 440, 92], [670, 440, 92], [600, 500, 110]], 7); path([[462, 560], [470, 720], [600, 752, 730, 720], [738, 560], [600, 592, 462, 560]], 1); fs(p.wool, 7); g.strokeStyle = p.wool2; g.lineWidth = 8; for (const x of [520, 573, 627, 680]) { path([[x, 612], [x + (x - 600) * .02, 716]]); g.stroke(); } };
    const grad = () => { path([[462, 580], [462, 700], [600, 760, 738, 700], [738, 580]], 1); fs(p.cap2, 7); poly([[600, 440], [890, 552], [600, 664], [310, 552]]); fs(p.cap, 7); g.strokeStyle = '#ffffff30'; g.lineWidth = 6; path([[340, 552], [600, 452], [860, 552]]); g.stroke(); rope([[600, 550], [740, 560, 806, 590], [812, 660, 806, 700]], p.gold, 9); box(790, 696, 32, 26, 8); fs(p.gold, 5); path([[790, 720], [780, 800], [832, 800], [822, 720]], 1); fs(p.gold, 6); circ(600, 550, 14); fs(p.gold, 5); };
    const crown = () => { path([[400, 740], [372, 520], [486, 610], [600, 440], [714, 610], [828, 520], [800, 740], [600, 784, 400, 740]], 1); fs(p.gold, 7); path([[406, 690], [600, 734, 794, 690], [800, 740], [600, 784, 400, 740]], 1); fs(p.gold2, 6); for (const [x, y, r, c] of [[372, 512, 26, p.a], [600, 426, 30, p.b], [828, 512, 26, p.a]]) { circ(x, y, r); fs(c); shine(x - 8, y - 9, 7, 5); } poly([[600, 600], [630, 640], [600, 680], [570, 640]]); fs(p.b); both((d) => { circ(600 + d * 108, 660, 18); fs(p.a, 5); circ(600 + d * 62, 734, 12); fs(p.b, 4); circ(600 + d * 140, 722, 12); fs(p.a, 4); }); };
    const kabuto = () => {
      both((d) => { for (let i = 2; i >= 0; i--) { path([[600 + d * 130, 600 + i * 48], [600 + d * (238 + i * 18), 610 + i * 50, 600 + d * (262 + i * 22), 672 + i * 52], [600 + d * (200 + i * 16), 690 + i * 52, 600 + d * 130, 668 + i * 48]], 1); fs(i % 2 ? p.cord : p.body, 6); } });
      both((d) => { path([[600 + d * 24, 560], [600 + d * 120, 470, 600 + d * 150, 300], [600 + d * 236, 450, 600 + d * 130, 560], [600 + d * 80, 600, 600 + d * 24, 604]], 1); fs(p.gold, 7); });
      path([[400, 640], [390, 440, 600, 420], [810, 440, 800, 640]], 1); fs(p.body, 7); g.strokeStyle = p.gold; g.lineWidth = 7; for (const x of [-120, -62, 62, 120]) { path([[600 + x * .3, 434], [600 + x, 500, 600 + x * 1.15, 636]]); g.stroke(); }
      path([[372, 650], [600, 570, 828, 650], [820, 706], [600, 636, 380, 706]], 1); fs(p.gold, 7); both((d) => { path([[600 + d * 16, 600], [600 + d * 90, 520, 600 + d * 110, 380], [600 + d * 176, 500, 600 + d * 100, 590], [600 + d * 60, 630, 600 + d * 16, 636]], 1); fs(p.gold, 6); }); circ(600, 602, 40); fs(p.cord); circ(600, 602, 20); fs(p.gold, 5);
    };
    const koi = () => { const s = () => path([[330, 520], [480, 470, 640, 520], [740, 540, 880, 460], [850, 600], [880, 740], [740, 660, 640, 680], [480, 730, 330, 680]], 1); s(); fs(p.body, 7); g.save(); s(); g.clip(); g.fillStyle = p.belly; g.fillRect(300, 650, 600, 100); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.strokeStyle = p.scale; g.lineWidth = 9; g.beginPath(); g.arc(500 + i * 52 + (j % 2) * 26, 520 + j * 44, 27, -1.3, 1.3); g.stroke(); } g.fillStyle = p.face; g.fillRect(320, 440, 140, 320); g.restore(); s(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); path([[460, 494], [492, 600, 460, 708]]); g.stroke(); circ(404, 572, 34); fs('#fff'); circ(400, 574, 18); g.fillStyle = '#2a1820'; g.fill(); circ(393, 567, 6); g.fillStyle = '#fff'; g.fill(); oval(330, 600, 20, 80); fs(p.belly); };
    const snowman = () => { rope([[470, 640], [390, 590, 350, 540]], p.wood, 10); rope([[730, 640], [810, 590, 850, 540]], p.wood, 10); circ(600, 700, 150); fs(p.snow, 7); circ(600, 480, 112); fs(p.snow, 7); g.fillStyle = '#ffb3b3a0'; both((d) => { oval(600 + d * 66, 506, 17, 11); g.fill(); }); g.fillStyle = '#4a3340'; both((d) => { circ(600 + d * 38, 470, 12); g.fill(); }); g.strokeStyle = '#4a3340'; g.lineWidth = 7; g.beginPath(); g.arc(600, 510, 24, .4, 2.74); g.stroke(); path([[596, 480], [668, 500], [598, 508]], 1); fs(p.nose, 5); for (const y of [680, 730, 780]) { circ(600, y, 12); g.fillStyle = p.scarf; g.fill(); } path([[500, 560], [600, 610, 700, 560], [712, 602], [600, 656, 488, 602]], 1); fs(p.scarf, 6); path([[650, 612], [668, 730], [724, 722], [698, 590]], 1); fs(p.scarf, 6); path([[516, 400], [532, 290], [668, 290], [684, 400], [600, 424, 516, 400]], 1); fs(p.hat, 7); };
    const tree = () => { box(562, 770, 76, 80, 8); fs(p.wood, 6); for (const [y, w, h] of [[790, 220, 200], [660, 180, 180], [530, 136, 170]]) { path([[600, y - h], [600 + w * .5, y - h * .4, 600 + w, y - 14], [600 + w * .6, y + 22, 600 + w * .33, y - 6], [600, y + 34, 600 - w * .33, y - 6], [600 - w * .6, y + 22, 600 - w, y - 14], [600 - w * .5, y - h * .4, 600, y - h]], 1); fs(p.leaf, 7); } for (const [x, y, i] of [[520, 750, 0], [610, 770, 1], [690, 742, 2], [548, 634, 2], [642, 640, 0], [590, 520, 1]]) { circ(x, y, 19); fs([p.a, p.b, p.c][i], 5); shine(x - 6, y - 7, 5, 4); } star(600, 366, 56, p.b); };
    const gift = () => { box(430, 560, 340, 260, 14); fs(p.box, 7); g.fillStyle = p.cloth; g.fillRect(566, 562, 68, 256); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(566, 562, 68, 256); box(406, 500, 388, 84, 14); fs(p.box, 7); g.fillStyle = p.cloth; g.fillRect(566, 502, 68, 80); g.strokeRect(566, 502, 68, 80); both((d) => { path([[600, 500], [600 + d * 30, 380, 600 + d * 170, 370], [600 + d * 200, 470, 600, 500]], 1); fs(p.cloth, 7); path([[600 + d * 26, 480], [600 + d * 70, 430, 600 + d * 126, 418]]); g.lineWidth = 6; g.stroke(); }); box(568, 458, 64, 56, 18); fs(p.cloth, 6); };
    const cake = () => { oval(600, 810, 290, 46); fs('#ffffff', 7); path([[390, 620], [390, 790], [600, 850, 810, 790], [810, 620]], 1); fs(p.sponge, 7); g.fillStyle = p.a; path([[393, 690], [600, 746, 807, 690], [807, 722], [600, 780, 393, 722]], 1); g.fill(); path([[384, 610], [384, 660], [410, 700, 436, 660], [462, 720, 490, 672], [520, 740, 552, 684], [580, 750, 618, 686], [650, 740, 682, 676], [710, 720, 738, 664], [776, 700, 816, 650], [816, 610]], 1); fs(p.cream, 7); oval(600, 610, 216, 56); fs(p.cream, 7); for (const [x, y, c] of [[530, 520, 0], [600, 500, 1], [670, 520, 2]]) { box(x - 12, y - 20, 24, 104, 8); fs([p.a, p.b, p.c][c], 5); path([[x, y - 78], [x + 24, y - 40, x, y - 26], [x - 24, y - 40, x, y - 78]], 1); fs('#ffb52e', 5); } both((d) => { at(600 + d * 130, 604, 0, 1, () => { path([[0, 34], [-46, 0, -28, -30], [0, -44, 28, -30], [46, 0, 0, 34]], 1); fs(p.berry, 6); path([[-26, -30], [0, -54], [26, -30], [0, -16]], 1); fs('#5fae5a', 5); }); }); };
    const cracker = () => { for (const [L, c] of [[[[640, 520], [700, 400, 780, 440], [830, 480, 800, 380]], p.a], [[[600, 500], [560, 380, 620, 340], [680, 290, 610, 260]], p.c], [[[680, 560], [800, 540, 830, 600], [860, 660, 900, 600]], p.b]]) rope(L, c, 13); for (const [x, y, c, a] of [[520, 400, p.b, .4], [720, 320, p.b, 1], [860, 420, p.c, .2], [760, 520, p.c, .8], [560, 300, p.a, 1.2], [880, 520, p.a, .6]]) at(x, y, a, 1, () => { box(-15, -11, 30, 22, 4); fs(c, 5); }); star(700, 480, 26, p.b, 5); star(810, 330, 22, p.a, 5); path([[380, 830], [556, 482], [606, 470, 660, 526], [716, 580, 706, 630], [380, 830]], 1); fs(p.cone, 7); g.save(); g.clip(); g.strokeStyle = p.a; g.lineWidth = 26; for (const k of [0, 90, 180]) { path([[420 + k, 660 - k * .7], [540 + k * .9, 850 - k * .8]]); g.stroke(); } g.restore(); g.save(); g.translate(631, 553); g.rotate(.785); oval(0, 0, 112, 34); fs(p.cone2, 6); g.restore(); };
    const num = (n, x, y, s, c) => at(x, y, 0, s, () => { g.strokeStyle = c; g.lineWidth = 17; g.beginPath(); if (n === 1) { g.moveTo(-18, -26); g.lineTo(4, -44); g.lineTo(4, 44); } else if (n === 2) { g.arc(0, -18, 26, Math.PI * 1.05, .55); g.lineTo(-28, 44); g.lineTo(30, 44); } else { g.arc(-2, -22, 22, Math.PI * 1.15, Math.PI * .5); g.moveTo(-2, 0); g.arc(-2, 22, 24, -Math.PI * .5, Math.PI * .85); } g.stroke(); });
    const medal = (n) => { both((d) => { path([[600 + d * 20, 560], [600 + d * 90, 330], [600 + d * 176, 330], [600 + d * 84, 580]], 1); fs(d < 0 ? p.cloth : p.cloth2, 7); }); circ(600, 670, 150); fs(p.gold, 7); circ(600, 670, 116); fs(p.gold2, 6); num(n, 600, 670, 1.5, INK); g.strokeStyle = '#ffffff90'; g.lineWidth = 10; g.beginPath(); g.arc(600, 670, 133, 3.4, 4.4); g.stroke(); };
    const trophy = () => { both((d) => rope([[600 + d * 130, 450], [600 + d * 270, 430, 600 + d * 250, 590, 600 + d * 100, 600]], p.gold, 24)); path([[440, 400], [440, 640, 560, 670], [570, 740], [630, 740], [640, 670], [760, 640, 760, 400]], 1); fs(p.gold, 7); oval(600, 400, 162, 32); fs(p.gold2, 7); box(500, 736, 200, 40, 10); fs(p.gold, 6); box(470, 774, 260, 74, 10); fs(p.base, 7); star(600, 530, 58, p.gold2); shine(490, 500, 11, 52, .15); };
    const sign = (o) => { rope([[600, 720], [600, 900]], p.wood, 26); circ(600, 560, 200); fs(p.paper, 8); for (const [w, c] of [[62, INK], [48, p.mark]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); if (o) g.arc(600, 560, 108, 0, TAU); else both((d) => { g.moveTo(600 - d * 88, 472); g.lineTo(600 + d * 88, 648); }); g.stroke(); } };
    const emo = {
      anger: () => { for (let i = 0; i < 4; i++) at(600, 600, i * TAU / 4, 1, () => rope([[34, -150], [44, -44, 150, -34]], p.mark, 32)); },
      sweat: () => { for (const [x, y, s, a] of [[540, 600, 1.2, .1], [700, 520, .75, .3]]) at(x, y, a, s, () => { path([[0, -130], [84, 0, 62, 60], [0, 130, -62, 60], [-84, 0, 0, -130]], 1); fs(p.mark, 7 / s); shine(-26, 46, 10, 26, .3); }); },
      bikkuri: () => at(600, 600, .1, 1, () => { path([[-52, -200], [0, -236, 52, -200], [26, 60], [0, 84, -26, 60]], 1); fs(p.mark, 8); circ(0, 140, 42); fs(p.mark, 8); shine(-20, -120, 9, 50, .05); }),
      hatena: () => { rope([[510, 480], [510, 370, 610, 370], [710, 380, 700, 480], [690, 550, 610, 590], [600, 620, 600, 660]], p.mark, 54); circ(600, 770, 40); fs(p.mark, 8); },
      heart: () => { heartP(600, 620, 170); fs(p.mark, 8); shine(484, 530, 20, 38, .5); },
      note: () => { rope([[540, 760], [540, 440], [740, 400], [740, 710]], p.mark, 22); path([[540, 440], [740, 400], [740, 460], [540, 500]], 1); fs(p.mark, 6); for (const [x, y] of [[496, 766], [696, 716]]) { oval(x, y, 58, 42, -.3); fs(p.mark, 8); } },
      bulb: () => { for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; rope([[600 + Math.cos(a) * 196, 540 + Math.sin(a) * 196], [600 + Math.cos(a) * 240, 540 + Math.sin(a) * 240]], p.mark, 13); } path([[548, 700], [540, 650, 490, 610], [430, 400, 600, 400], [770, 400, 710, 610], [660, 650, 652, 700]], 1); fs(p.mark, 8); g.strokeStyle = INK; g.lineWidth = 7; path([[566, 690], [560, 600], [582, 566], [600, 600], [618, 566], [640, 600], [634, 690]]); g.stroke(); box(546, 700, 108, 66, 14); fs('#cfd3dc', 7); path([[552, 733], [648, 733]]); g.stroke(); shine(520, 500, 14, 34, .5); },
      zzz: () => { for (const [x, y, s] of [[480, 740, 1.2], [610, 590, .9], [710, 470, .62]]) at(x, y, -.12, s, () => rope([[-62, -62], [62, -62], [-62, 62], [62, 62]], p.mark, 28)); },
      kira: () => { for (const [x, y, r] of [[560, 620, 200], [760, 440, 100], [780, 760, 70]]) { path([[x, y - r], [x + r * .14, y - r * .14, x + r, y], [x + r * .14, y + r * .14, x, y + r], [x - r * .14, y + r * .14, x - r, y], [x - r * .14, y - r * .14, x, y - r]], 1); fs(p.mark, 8); } },
      puff: () => { for (const [x, y, s, d] of [[500, 600, 1, -1], [720, 560, .8, 1]]) at(x, y, 0, s, () => { g.scale(d, 1); wool([[0, 0, 62], [56, 26, 46], [64, -36, 44], [116, 4, 38]], 7 / s); }); },
      shock: () => { for (let i = 0; i < 5; i++) rope([[430 + i * 85, 440 + (i % 2) * 26], [430 + i * 85, 640 + [60, 130, 90, 140, 50][i]]], p.mark, 24); },
    };
    const bubble = (k) => { if (k === 'maru') { path([[600, 370], [900, 370, 930, 470, 930, 570], [930, 700, 800, 770, 640, 770], [600, 820, 510, 850], [540, 800, 530, 764], [360, 740, 270, 680, 270, 570], [270, 440, 380, 370, 600, 370]], 1); fs(p.paper, 9); } else if (k === 'toge') { poly([...Array(40)].map((_, i) => { const a = i * TAU / 40 - .1, q = i % 2 ? .8 : 1.02 + Math.sin(i * 2.7) * .13; return [600 + Math.cos(a) * 340 * q, 590 + Math.sin(a) * 236 * q]; })); fs(p.paper, 9); } else { const L = [...Array(12)].map((_, i) => { const a = i * TAU / 12; return [600 + Math.cos(a) * 240, 550 + Math.sin(a) * 124, 92 + (i % 2) * 12]; }); for (const [e, c] of [[9, INK], [0, p.paper]]) { g.fillStyle = c; for (const [x, y, r] of [...L, [430, 800, 34], [380, 866, 20]]) { circ(x, y, r + e); g.fill(); } } g.fillRect(380, 460, 440, 190); } };
    const mic = () => at(600, 600, .5, 1, () => { path([[-46, -60], [-30, 250], [0, 268, 30, 250], [46, -60]], 1); fs(p.body, 7); box(-13, 20, 26, 54, 12); fs(p.acc, 5); circ(0, -140, 104); fs(p.mesh, 7); g.save(); circ(0, -140, 100); g.clip(); g.strokeStyle = p.mesh2; g.lineWidth = 6; for (let i = -5; i < 6; i++) { path([[i * 34 - 110, -250], [i * 34 + 110, -30]]); g.stroke(); path([[i * 34 + 110, -250], [i * 34 - 110, -30]]); g.stroke(); } g.restore(); box(-70, -84, 140, 40, 16); fs(p.acc, 7); shine(-44, -188, 15, 28, .7); });
    const light = () => both((d) => at(600 + d * 90, 760, d * .3, 1, () => { g.save(); g.shadowColor = p.light; g.shadowBlur = 90; box(-32, -390, 64, 300, 32); g.fillStyle = p.light; g.fill(); g.restore(); box(-32, -390, 64, 300, 32); fs(p.light, 7); box(-13, -370, 26, 250, 13); g.fillStyle = '#ffffffb0'; g.fill(); box(-38, -100, 76, 170, 18); fs(p.body, 7); circ(0, -40, 12); fs(p.light, 5); }));
    const pad = () => { path([[430, 470], [600, 440, 770, 470], [880, 480, 910, 700], [920, 800, 840, 800], [780, 790, 730, 690], [600, 670, 470, 690], [420, 790, 360, 800], [280, 800, 290, 700], [320, 480, 430, 470]], 1); fs(p.body, 8); g.fillStyle = p.key; for (const [x, y, w, h] of [[402, 570, 96, 32], [434, 538, 32, 96]]) { box(x, y, w, h, 8); g.fill(); } [[p.a, 750, 536], [p.b, 800, 586], [p.c, 700, 586], [p.d, 750, 636]].forEach(([c, x, y]) => { circ(x, y, 25); fs(c, 5); }); both((d) => { circ(600 + d * 62, 652, 36); fs(p.key, 6); circ(600 + d * 62, 646, 20); g.fillStyle = '#ffffff30'; g.fill(); }); both((d) => { box(600 + d * 34 - 17, 556, 34, 16, 8); g.fillStyle = p.key; g.fill(); }); shine(400, 500, 40, 8, -.3); };
    const uchiwa = () => { rope([[600, 720], [600, 930]], p.bone, 24); const s = () => { g.beginPath(); g.ellipse(600, 560, 236, 206, 0, 0, TAU); }; s(); fs(p.paper, 8); g.save(); s(); g.clip(); if (p.sun) { g.fillStyle = p.sun; circ(690, 640, 160); g.fill(); g.fillStyle = '#ffffff50'; circ(690, 640, 112); g.fill(); g.fillStyle = p.sun; circ(690, 640, 66); g.fill(); } g.strokeStyle = '#5b2a3c18'; g.lineWidth = 5; for (let i = -7; i < 8; i++) { path([[600, 780], [600 + i * 52, 330]]); g.stroke(); } g.restore(); s(); g.strokeStyle = p.edge; g.lineWidth = 16; g.stroke(); g.beginPath(); g.ellipse(600, 560, 245, 215, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); };
    const melon = () => at(600, 520, .12, 1, () => { const s = (k) => { g.beginPath(); g.arc(0, 0, 280 * k, .12, Math.PI - .12); g.closePath(); }; s(1); fs(p.rind, 8); s(.93); g.fillStyle = p.rind2; g.fill(); s(.86); g.fillStyle = p.flesh; g.fill(); g.fillStyle = '#4a2430'; for (const [a, r] of [[.5, 170], [.9, 120], [1.1, 200], [1.57, 150], [2, 205], [2.2, 120], [2.65, 175], [1.57, 70]]) at(Math.cos(a) * r, Math.sin(a) * r + 10, a - 1.57, 1, () => { oval(0, 0, 9, 15); g.fill(); }); });
    const ghost = () => { path([[430, 800], [410, 380, 600, 370], [790, 380, 770, 800], [740, 846, 706, 800], [670, 760, 640, 806], [600, 850, 560, 806], [530, 760, 494, 800], [460, 846, 430, 800]], 1); fs(p.body, 8); both((d) => { path([[600 + d * 170, 620], [600 + d * 250, 560, 600 + d * 246, 640], [600 + d * 230, 690, 600 + d * 176, 700]], 1); fs(p.body, 7); }); g.fillStyle = '#4a3a55'; both((d) => { oval(600 + d * 64, 550, 19, 30); g.fill(); }); g.fillStyle = '#fff'; both((d) => { circ(600 + d * 64 - 6, 538, 8); g.fill(); }); g.fillStyle = '#ff9d9d90'; both((d) => { oval(600 + d * 110, 606, 24, 14); g.fill(); }); path([[566, 600], [600, 616, 634, 600], [630, 660, 600, 662], [570, 660, 566, 600]], 1); fs(p.mouth, 6); };
    const choco = () => { heartP(600, 620, 200); fs(p.body, 8); g.save(); heartP(600, 620, 200); g.clip(); path([[360, 380], [360, 600], [410, 660, 450, 600], [480, 540, 520, 610], [560, 690, 610, 610], [650, 550, 690, 610], [740, 670, 800, 580], [860, 380]], 1); fs(p.cream, 7); const C = [p.a, p.b, p.c]; for (let i = 0; i < 16; i++) at(430 + (i * 97) % 350, 470 + (i * 53) % 110, i, 1, () => { box(-16, -5, 32, 10, 5); g.fillStyle = C[i % 3]; g.fill(); }); g.restore(); heartP(600, 620, 200); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); };
    const letter = () => at(600, 600, -.08, 1, () => { box(-230, -150, 460, 310, 16); fs(p.paper, 8); g.strokeStyle = INK; g.lineWidth = 6; path([[-222, 150], [-40, 20]]); g.stroke(); path([[222, 150], [40, 20]]); g.stroke(); path([[-226, -140], [0, 66], [226, -140]], 1); fs(p.paper2, 7); heartP(0, 30, 50); fs(p.seal, 7); });
    const teru = () => { rope([[600, 250], [600, 380]], p.cord, 8); path([[560, 560], [500, 740, 430, 830], [490, 800, 520, 850], [560, 806, 600, 856], [640, 806, 680, 850], [710, 800, 770, 830], [700, 740, 640, 560]], 1); fs(p.body, 8); circ(600, 470, 122); fs(p.body, 8); rope([[528, 574], [600, 610, 672, 574]], p.cord, 18); both((d) => rope([[600 + d * 6, 596], [600 + d * 60, 610, 600 + d * 50, 668]], p.cord, 9)); g.fillStyle = '#4a3a55'; both((d) => { circ(600 + d * 42, 462, 12); g.fill(); }); g.fillStyle = '#ff9d9d90'; both((d) => { oval(600 + d * 72, 494, 17, 11); g.fill(); }); g.strokeStyle = '#4a3a55'; g.lineWidth = 7; g.beginPath(); g.arc(600, 488, 22, .4, 2.74); g.stroke(); };
    const brolly = () => at(600, 620, .16, 1, () => { rope([[0, -260], [0, 220], [0, 290, -52, 290], [-92, 286, -92, 240]], p.bone, 14); const s = () => path([[-300, 0], [-280, -240, 0, -250], [280, -240, 300, 0], [250, -52, 200, 0], [150, -52, 100, 0], [50, -52, 0, 0], [-50, -52, -100, 0], [-150, -52, -200, 0], [-250, -52, -300, 0]], 1); s(); fs(p.cloth, 8); g.save(); s(); g.clip(); g.fillStyle = p.cloth2; both((d) => { path([[0, -250], [d * 190, -150, d * 200, 0], [d * 150, -52, d * 100, 0], [d * 100, -140, 0, -250]], 1); g.fill(); }); g.restore(); s(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); });
    const petals = (x, y, r, n, w, c, a = 0) => { for (let i = 0; i < n; i++) at(x, y, i * TAU / n + a, r / 100, () => { path([[0, 0], [-w, -60, -w * .7, -110], [-w * .3, -128, 0, -112], [w * .3, -128, w * .7, -110], [w, -60, 0, 0]], 1); fs(c, 700 / r); g.strokeStyle = '#ffffff70'; g.lineWidth = 5; path([[0, -30], [6, -70, 0, -96]]); g.stroke(); }); };
    const hibi = () => { leaf(640, 640, .5, 2.1, p.leaf); leaf(560, 650, 2.6, 2, p.leaf); petals(600, 590, 190, 5, 74, p.a, .3); circ(600, 590, 34); g.fillStyle = p.b; g.fill(); rope([[600, 590], [650, 540, 660, 470]], p.pollen, 15); for (const [x, y] of [[644, 476], [676, 472], [658, 452], [642, 504], [676, 500]]) { circ(x, y, 9); fs(p.pollen, 4); } };
    const maple = (x, y, r, a, c) => at(x, y, a, r / 100, () => { rope([[0, 30], [6, 70, -4, 116]], p.vein, 7); const T = [[-150, 34, 40], [-112, -44, 78], [-62, -28, 96], [0, 0, 118], [62, -28, 96], [112, 44, 78], [150, 34, 40]], L = [[0, 40]]; for (const q of [-140, -96, -52, 0, 52, 96, 140]) { const e = q === 0 ? 122 : Math.abs(q) === 52 ? 112 : Math.abs(q) === 96 ? 96 : 62, t = (z, k) => [Math.sin(z * Math.PI / 180) * k, -Math.cos(z * Math.PI / 180) * k]; L.push(t(q - 20, 36), t(q - 11, e * .62), t(q, e), t(q + 11, e * .62)); } L.push([14, 40]); poly(L); fs(c, 650 / r); g.strokeStyle = p.vein; g.lineWidth = 4; for (const q of [-96, -52, 0, 52, 96]) { g.beginPath(); g.moveTo(0, 26); g.lineTo(Math.sin(q * Math.PI / 180) * 74, -Math.cos(q * Math.PI / 180) * 74); g.stroke(); } });
    const momiji = () => { maple(720, 660, 120, .7, p.b); maple(500, 680, 110, -.8, p.c); maple(600, 570, 170, -.05, p.a); };
    const dango = () => { path([[400, 740], [800, 740], [770, 850], [430, 850]], 1); fs(p.wood, 7); box(370, 706, 460, 46, 10); fs(p.wood, 7); for (const [x, y] of [[470, 650], [600, 650], [730, 650], [535, 545], [665, 545], [600, 440]]) { circ(x, y, 70); fs(p.a, 7); shine(x - 22, y - 26, 16, 11); } };
    const eyemask = () => { rope([[372, 580], [330, 560]], p.band, 26); rope([[828, 580], [870, 560]], p.band, 26); path([[380, 540], [490, 490, 600, 520], [710, 490, 820, 540], [850, 700, 720, 716], [650, 716, 600, 660], [550, 716, 480, 716], [350, 700, 380, 540]], 1); fs(p.cloth, 8); g.strokeStyle = INK; g.lineWidth = 11; both((d) => { g.beginPath(); g.arc(600 + d * 108, 588, 40, .35, 2.8); g.stroke(); for (const a of [.7, 1.57, 2.44]) { path([[600 + d * 108 + Math.cos(a) * 40, 588 + Math.sin(a) * 40], [600 + d * 108 + Math.cos(a) * 60, 588 + Math.sin(a) * 60]]); g.stroke(); } }); };
    const tanabata = () => { rope([[470, 900], [520, 600, 700, 330]], p.bamboo, 20); for (const [x, y, a] of [[690, 350, -.9], [650, 420, -.1], [610, 490, .3], [560, 600, .4], [600, 500, 3.6], [540, 640, 3.4], [660, 400, 4.2]]) { leaf(x, y, a, 1.25, p.leaf); leaf(x, y, a + .5, 1, p.leaf); } for (const [x, y, c, l] of [[760, 470, p.a, 40], [670, 620, p.b, 40], [470, 610, p.c, 34]]) { rope([[x, y - 20], [x, y + l]], '#fff', 3); at(x, y + l, .05, 1, () => { box(-32, 0, 64, 180, 6); fs(c, 6); circ(0, 16, 6); fs('#fff', 3); }); } star(640, 330, 36, p.d, 5); };
    return {
      'ears-cat': () => ears('cat'), 'ears-fox': () => ears('fox'), 'ears-rabbit': () => ears('rabbit'), 'ears-bear': () => ears('bear'), 'ears-dog': () => ears('dog'), devil, halo, 'wings-angel': wings, 'wings-devil': batw, santa, antler, witch, pumpkin: () => pumpkin(1), 'pumpkin-plain': () => pumpkin(0), ribbon, wreath, headphones: () => phones(0), 'headphones-cat': () => phones(1), 'glasses-round': round, 'glasses-nose': nosy, sprout, strawhat: straw, chef, gradcap: grad, crown, kabuto, koinobori: koi, snowman, tree, gift, cake, cracker,
      'medal-1': () => medal(1), 'medal-2': () => medal(2), 'medal-3': () => medal(3), trophy, 'sign-maru': () => sign(1), 'sign-batsu': () => sign(0), ...Object.fromEntries(Object.entries(emo).map(([k, f]) => ['emo-' + k, f])), 'bubble-maru': () => bubble('maru'), 'bubble-toge': () => bubble('toge'), 'bubble-moku': () => bubble('moku'), mic, penlight: light, gamepad: pad, uchiwa, melon, ghost, choco, letter, teruteru: teru, umbrella: brolly, hibiscus: hibi, momiji, dango, eyemask, tanabata,
      kagami: () => kagami(false), 'kagami-smile': () => kagami(true), shishi, kanzashi, 'daruma-0': () => daruma(0), 'daruma-1': () => daruma(1), 'daruma-2': () => daruma(2), kado, 'fan-sun': () => fan(true), fan: () => fan(false), ema: () => ema(false), 'ema-ume': () => ema(true), pochi,
      'sheep-hat-horns': () => { curls(); cap(); }, 'sheep-horns': curls, 'sheep-hat': cap, 'sheep-friend': friend,
      'oni-horns': () => { at(462, 436, -.42, 1, () => { g.scale(-1, 1); horn(); }); at(738, 436, .42, 1, horn); }, 'oni-horn': () => at(600, 600, 0, 1, horn),
      'oni-mask': () => mask(false), 'oni-mask-cord': () => mask(true), 'party-hat': party, sunglasses: () => glasses(false), 'sunglasses-heart': () => glasses(true),
    };
  };
  const SHEEP = { pal: { horn: '#e8b765', horn2: '#b98238', wool: '#fffdf8', wool2: '#f3dfd6', curl: '#e3c5bb', face: '#ffe3d2', leg: '#7a5560', ink: '#6b3a44' }, dep: { horn2: 'horn', wool2: 'wool', curl: 'wool' } };
  const HC = { gold: {}, white: { horn: '#f7f0e6', horn2: '#c9b6a6' }, black: { horn: '#544a5a', horn2: '#2f2836' }, pink: { horn: '#ffabc0', horn2: '#e0708f' } };
  const ONI = { horn: '#ffc83d', horn1: '#ffe27a', horn2: '#eda31f', stripe: '#8a5328', ink: '#6b3a44' }, OD = { horn1: 'horn', horn2: 'horn' };
  const MASK = { pal: { ...ONI, face: '#e0362f', face1: '#ff7a68', nose: '#c92a26', cheek: '#ff9d8c', mouth: '#7c1f28', hair: '#4a2b33', cord: '#fff4e6' }, dep: { ...OD, face1: 'face', nose: 'face', cheek: 'face', mouth: 'face' } };
  const MC = { red: {}, blue: { face1: '#74b4ff', face: '#2f6fd6', nose: '#2458b0', cheek: '#b4d8ff', mouth: '#243a78' } };
  const PARTY = { pal: { base: '#6fc3ee', stripe: '#ffffff', dot: '#ff6f9a', pom: '#ffe14d', ink: '#6b3a44' }, dep: {}, pick: { base: '地の色', stripe: 'しま', dot: '水玉', pom: 'ポンポン', ink: '線' } };
  const GLASS = { pal: { lens: '#4a4152', lens2: '#17131d', frame: '#241c2b' }, dep: {}, pick: { lens: 'レンズの上', lens2: 'レンズの下', frame: 'フレーム' } }, GP = { lens: '#ff9dbd', lens2: '#e8487c', frame: '#a82858' };
  const S = {};   // ファイル名 → 描き方と初めの色
  const add = (file, shape, base, over, pick, box) => { S[file] = { kind: 'image', shape, box: box || shape, pal: { ...base.pal, ...over }, dep: base.dep, pick: pick || base.pick }; };
  for (const k in HC) {
    add('sheep-hat-horns-' + k, 'sheep-hat-horns', SHEEP, HC[k], { horn: '角', wool: 'もこもこ', ink: '線' });
    add('sheep-horns-' + k, 'sheep-horns', SHEEP, HC[k], { horn: '角', ink: '線' }, 'sheep-hat-horns');   // 帽子と角・角だけ・帽子だけは、同じ大きさに切る（入れ替えてもずれない）
  }
  add('sheep-hat', 'sheep-hat', SHEEP, {}, { wool: 'もこもこ', ink: '線' }, 'sheep-hat-horns');
  add('sheep-friend', 'sheep-friend', SHEEP, {}, { wool: 'もこもこ', horn: '角', face: '顔', leg: '足', ink: '線' });
  for (const f of ['oni-horns', 'oni-horn']) add(f, f, { pal: ONI, dep: OD }, {}, { horn: '角', stripe: 'しま', ink: '線' });
  for (const k in MC) {
    const pick = { face: '顔', horn: '角', stripe: '角のしま', hair: '髪', ink: '線' };
    add('oni-mask-' + k, 'oni-mask', MASK, MC[k], pick); add('oni-mask-' + k + '-cord', 'oni-mask-cord', MASK, MC[k], { ...pick, cord: 'ひも' });
  }
  add('party-hat-blue', 'party-hat', PARTY, {}); add('party-hat-pink', 'party-hat', PARTY, { base: '#ff9dbd', dot: '#e8487c' }); add('party-hat-yellow', 'party-hat', PARTY, { base: '#ffd23f', dot: '#3fae8f', pom: '#ff7f9f' });
  add('sunglasses-black', 'sunglasses', GLASS, {}); add('sunglasses-pink', 'sunglasses', GLASS, GP); add('sunglasses-heart-black', 'sunglasses-heart', GLASS, {}); add('sunglasses-heart-pink', 'sunglasses-heart', GLASS, GP);

  // お正月（[色の表, つられる色, 選べる色]）
  const INK = '#6b3a44', FL = { a: '#ff6f8b', b: '#ffffff', pollen: '#ffc83d' };
  const NEW = {
    'kagami kagami-smile': [{ mochi: '#fffdf8', mochi2: '#f0e0d8', orange: '#ff9a2e', leaf: '#4fa35e', ink: INK }, { mochi2: 'mochi' }, { mochi: 'もち', orange: 'みかん', leaf: '葉', ink: '線' }],
    shishi: [{ face: '#e0362f', gold: '#ffc83d', wool: '#fffdf8', wool2: '#f0e0d8', cloth: '#2f8a5b', mouth: '#5c1a24', ink: INK }, { wool2: 'wool', mouth: 'face' }, { face: '顔', gold: '金の所', wool: 'たてがみ', cloth: '布', ink: '線' }],
    kanzashi: [{ ...FL, a: '#e8344a', leaf: '#4fa35e', cord: '#ffc83d', ink: INK }, {}, { a: '花1', b: '花2', leaf: '葉', cord: 'ひも', ink: '線' }],
    'daruma-0 daruma-1 daruma-2': [{ body: '#e0362f', body2: '#b82128', gold: '#ffc83d', skin: '#fff0e2', hair: '#3a2229', ink: INK }, { body2: 'body' }, { body: '体', gold: 'もよう', skin: '顔', hair: 'まゆ・ひげ', ink: '線' }],
    kado: [{ ...FL, bamboo: '#7cc06a', cut: '#f3f1c4', pine: '#2f7d55', pine2: '#3f9a69', tub: '#d9a45b', band: '#d7263d', ink: INK }, { cut: 'bamboo', pine2: 'pine' }, { bamboo: '竹', pine: '松', tub: 'おけ', band: '帯', a: '花1', b: '花2', ink: '線' }],
    'fan-sun': [{ paper: '#fffaf0', sun: '#e8344a', edge: '#ffc83d', bone: '#d9a45b', ink: INK }, {}, { paper: '紙', sun: '丸', edge: 'ふち', bone: '骨', ink: '線' }],
    fan: [{ paper: '#e8344a', edge: '#ffc83d', bone: '#d9a45b', ink: INK }, {}, { paper: '紙', edge: 'ふち', bone: '骨', ink: '線' }],
    ema: [{ wood: '#f0cf9a', wood2: '#e0b578', edge: '#c98a4b', cord: '#e8344a', ink: INK }, { wood2: 'wood' }, { wood: '板', edge: '屋根', cord: 'ひも', ink: '線' }],
    'ema-ume': [{ ...FL, wood: '#f0cf9a', wood2: '#e0b578', edge: '#c98a4b', cord: '#e8344a', leaf: '#4fa35e', ink: INK }, { wood2: 'wood' }, { wood: '板', edge: '屋根', cord: 'ひも', a: '花1', b: '花2', ink: '線' }],
    pochi: [{ ...FL, a: '#ff8fa8', paper: '#fffaf0', sun: '#ffb3c3', edge: '#e8344a', cord: '#e8344a', cord2: '#ffc83d', ink: INK }, {}, { paper: '袋', edge: 'ふた', sun: '丸', cord: '水引1', cord2: '水引2', a: '花', ink: '線' }],
  };
  for (const k in NEW) for (const f of k.split(' ')) add(f, f, { pal: NEW[k][0], dep: NEW[k][1] }, {}, NEW[k][2], f.startsWith('daruma') ? 'daruma-0' : undefined);

  // 季節・お祝い・いつでも：形 → [色の表, つられる色, 選べる色, {ファイルの後ろに付ける名前: 色ちがい}]
  const MORE = {
    'ears-cat': [{ fur: '#4a4152', inner: '#ff9db4', fluff: '#fff4ee', ink: INK }, {}, { fur: '耳', inner: '内がわ', fluff: 'ふわふわ', ink: '線' }, { black: {}, white: { fur: '#fffaf4' }, brown: { fur: '#e0a05a' } }],
    'ears-fox': [{ fur: '#f0a04a', inner: '#7a4a3c', fluff: '#fff4e6', tip: '#5a3630', ink: INK }, {}, { fur: '耳', tip: '先', inner: '内がわ', fluff: 'ふわふわ', ink: '線' }, { orange: {}, white: { fur: '#fffaf4', inner: '#ff9db4', tip: '#e0564f' } }],
    'ears-rabbit': [{ fur: '#fffaf6', inner: '#ffb3c6', ink: INK }, {}, { fur: '耳', inner: '内がわ', ink: '線' }, { white: {}, pink: { fur: '#ffc2d2', inner: '#ff7f9f' }, black: { fur: '#4a4152', inner: '#ff9db4' } }],
    'ears-bear': [{ fur: '#a8744a', inner: '#f2d0a8', ink: INK }, {}, { fur: '耳', inner: '内がわ', ink: '線' }, { brown: {}, white: { fur: '#fffaf4', inner: '#ffc9d3' } }],
    'ears-dog': [{ fur: '#c98a4b', ink: INK }, {}, { fur: '耳', ink: '線' }, { brown: {}, white: { fur: '#fffaf4' } }],
    devil: [{ horn: '#3a2f45', horn1: '#6a5a7a', horn2: '#241c2b', ink: '#2a1d2c' }, { horn1: 'horn', horn2: 'horn' }, { horn: '角', ink: '線' }, { black: {}, red: { horn: '#c4202f', horn1: '#f0606a', horn2: '#7d0f20', ink: '#4a0f1c' } }],
    halo: [{ gold: '#ffe27a', gold2: '#ffc83d', ink: '#b07a1e' }, { gold2: 'gold' }, { gold: '輪', ink: '線' }],
    'wings-angel': [{ wing: '#ffffff', wing2: '#d9e4f5', ink: '#7a86a8' }, { wing2: 'wing' }, { wing: '羽', ink: '線' }],
    'wings-devil': [{ wing: '#4a3a5c', wing2: '#2f2440', ink: '#2a1d2c' }, { wing2: 'wing' }, { wing: '羽', ink: '線' }],
    santa: [{ cap: '#e0362f', cap2: '#b0212a', wool: '#fffdf8', wool2: '#eee2dc', ink: INK }, { cap2: 'cap', wool2: 'wool' }, { cap: '帽子', wool: 'ふわふわ', ink: '線' }, { red: {}, pink: { cap: '#ff9dbd', cap2: '#ee7299' } }],
    antler: [{ horn: '#a8744a', ink: INK }, {}, { horn: '角', ink: '線' }],
    witch: [{ cap: '#5a4080', cap2: '#3f2b60', band: '#ff9a2e', gold: '#ffd75e', ink: '#33224a' }, { cap2: 'cap' }, { cap: '帽子', band: '帯', gold: '星・金具', ink: '線' }],
    'pumpkin pumpkin-plain': [{ skin: '#ff9a2e', stem: '#5f8f4a', face: '#4a2230', ink: '#7a3a20' }, {}, { skin: 'かぼちゃ', stem: 'へた', face: '顔', ink: '線' }],
    ribbon: [{ cloth: '#e8344a', cloth2: '#b8203a', ink: INK }, { cloth2: 'cloth' }, { cloth: 'リボン', ink: '線' }, { red: {}, pink: { cloth: '#ff9dbd', cloth2: '#ee7299' }, blue: { cloth: '#6fb8ee', cloth2: '#4490cc' }, black: { cloth: '#4a4152', cloth2: '#2f2836' } }],
    wreath: [{ a: '#ff8fa8', b: '#ffffff', c: '#ffd75e', pollen: '#ffb52e', leaf: '#6fb36a', ink: INK }, {}, { a: '花1', b: '花2', c: '花3', leaf: '葉', ink: '線' }],
    'headphones headphones-cat': [{ body: '#3f3848', acc: '#ff85a1', pad: '#6a6076', ink: '#2a2030' }, { pad: 'body' }, { body: '本体', acc: 'さし色', ink: '線' }],
    'glasses-round': [{ frame: '#4a3a45', ink: '#2a2030' }, {}, { frame: 'フレーム', ink: '線' }, { black: {}, gold: { frame: '#f0c04a', ink: '#8a6420' }, red: { frame: '#e8344a', ink: '#7a1626' } }],
    'glasses-nose': [{ frame: '#3a2f3c', nose: '#ffd0b0', hair: '#4a3330', ink: '#2a2030' }, {}, { frame: 'フレーム', nose: '鼻', hair: 'ひげ・まゆ', ink: '線' }],
    sprout: [{ leaf: '#8fd06a', leaf2: '#5a9a48', ink: '#3a6a3a' }, { leaf2: 'leaf' }, { leaf: '葉', ink: '線' }],
    strawhat: [{ straw: '#ffdf94', straw2: '#e0b25a', band: '#e8344a', ink: INK }, { straw2: 'straw' }, { straw: '帽子', band: 'リボン', ink: '線' }],
    chef: [{ wool: '#ffffff', wool2: '#e4e6ee', ink: INK }, { wool2: 'wool' }, { wool: '帽子', ink: '線' }],
    gradcap: [{ cap: '#3c4262', cap2: '#2a2e48', gold: '#ffc83d', ink: '#20233a' }, { cap2: 'cap' }, { cap: '帽子', gold: 'ふさ', ink: '線' }],
    crown: [{ gold: '#ffd23f', gold2: '#f0ae24', a: '#5fb4f0', b: '#ff5d73', ink: INK }, { gold2: 'gold' }, { gold: '王冠', a: '宝石1', b: '宝石2', ink: '線' }, { gold: {}, silver: { gold: '#e6ebf4', gold2: '#bcc6d8' } }],
    kabuto: [{ body: '#3c4a7a', gold: '#ffc83d', cord: '#e0362f', ink: '#2a2438' }, {}, { body: 'かぶと', gold: '金', cord: 'ひも', ink: '線' }],
    koinobori: [{ body: '#3f4658', scale: '#8a93ab', belly: '#ffffff', face: '#ffffff', ink: '#2a2438' }, { scale: 'body' }, { body: '体', scale: 'うろこ', face: '顔', ink: '線' }, { black: {}, red: { body: '#e8453f', scale: '#ffb0a0', ink: '#6a1c22' }, blue: { body: '#3f8fe0', scale: '#b0d8ff', ink: '#1c3a6a' } }],
    snowman: [{ snow: '#ffffff', scarf: '#e8344a', hat: '#4a6fb0', nose: '#ff9a2e', wood: '#8a5a3c', ink: '#5a5a7a' }, {}, { snow: '雪', scarf: 'マフラー', hat: 'バケツ', ink: '線' }],
    tree: [{ leaf: '#3f9a5f', wood: '#8a5a3c', a: '#e8344a', b: '#ffd23f', c: '#6fb8ee', ink: '#2a4a3a' }, {}, { leaf: '木', a: 'かざり1', b: '星・かざり2', c: 'かざり3', ink: '線' }],
    gift: [{ box: '#e8344a', cloth: '#ffd75e', ink: INK }, {}, { box: '箱', cloth: 'リボン', ink: '線' }, { red: {}, pink: { box: '#ffb3c6', cloth: '#ffffff' }, blue: { box: '#6fb8ee', cloth: '#ffffff' } }],
    cake: [{ sponge: '#ffe0a0', cream: '#fffdf8', a: '#ff8fa8', b: '#ffd23f', c: '#6fc3ee', berry: '#e8344a', ink: INK }, {}, { cream: 'クリーム', sponge: 'スポンジ', a: 'ろうそく1', b: 'ろうそく2', c: 'ろうそく3', berry: 'いちご', ink: '線' }],
    cracker: [{ cone: '#fff4d6', cone2: '#e8c98a', a: '#ff5d8a', b: '#ffd23f', c: '#5fb4f0', ink: INK }, { cone2: 'cone' }, { cone: 'つつ', a: '色1', b: '色2', c: '色3', ink: '線' }],
    'medal-1': [{ gold: '#ffd23f', gold2: '#ffe68a', cloth: '#e8344a', cloth2: '#b8203a', ink: INK }, { gold2: 'gold', cloth2: 'cloth' }, { gold: 'メダル', cloth: 'リボン', ink: '線' }],
    'medal-2': [{ gold: '#cdd6e4', gold2: '#eef2f8', cloth: '#3f8fe0', cloth2: '#2a68b0', ink: '#4a5068' }, { gold2: 'gold', cloth2: 'cloth' }, { gold: 'メダル', cloth: 'リボン', ink: '線' }],
    'medal-3': [{ gold: '#d9935a', gold2: '#f2bd8c', cloth: '#4aa86a', cloth2: '#2f7d4c', ink: '#5a3324' }, { gold2: 'gold', cloth2: 'cloth' }, { gold: 'メダル', cloth: 'リボン', ink: '線' }],
    trophy: [{ gold: '#ffd23f', gold2: '#ffe68a', base: '#6a4a3c', ink: INK }, { gold2: 'gold' }, { gold: 'トロフィー', base: '台', ink: '線' }],
    'sign-maru': [{ paper: '#ffffff', mark: '#ff4f5f', wood: '#e0b578', ink: INK }, {}, { mark: '○', paper: '札', wood: '持ち手', ink: '線' }],
    'sign-batsu': [{ paper: '#ffffff', mark: '#3f8fe0', wood: '#e0b578', ink: INK }, {}, { mark: '×', paper: '札', wood: '持ち手', ink: '線' }],
    'bubble-maru bubble-toge bubble-moku': [{ paper: '#ffffff', ink: INK }, {}, { paper: '中', ink: '線' }],
    mic: [{ body: '#4a4152', acc: '#ff85a1', mesh: '#d6dae4', mesh2: '#9aa2b4', ink: '#2a2030' }, { mesh2: 'mesh' }, { body: '持ち手', acc: 'さし色', mesh: 'あみ', ink: '線' }, { black: {}, pink: { body: '#ff9dbd', acc: '#ffffff', ink: '#8a3050' } }],
    penlight: [{ light: '#ff6fae', body: '#4a4152', ink: '#5a2440' }, {}, { light: '光', body: '持ち手', ink: '線' }, { pink: {}, blue: { light: '#58c8ff', ink: '#1c4a6a' }, green: { light: '#6fe07a', ink: '#1f5a34' }, purple: { light: '#b98aff', ink: '#40246a' }, yellow: { light: '#ffe14d', ink: '#6a5010' } }],
    gamepad: [{ body: '#f2f0f6', key: '#4a4458', a: '#5fc88a', b: '#ff6f7f', c: '#5fa8f0', d: '#ffd23f', ink: '#3a3348' }, {}, { body: '本体', key: 'ボタン', ink: '線' }, { white: {}, black: { body: '#4c4658', key: '#201c2a' }, pink: { body: '#ffc2d2' } }],
    uchiwa: [{ paper: '#ffffff', sun: '#6fb8ee', edge: '#3f8fd0', bone: '#e0b578', ink: INK }, {}, { paper: '紙', sun: 'もよう', edge: 'ふち', ink: '線' }],
    'uchiwa-plain:uchiwa': [{ paper: '#3a3040', edge: '#ff85a1', bone: '#f0e6da', ink: INK }, {}, { paper: '紙', edge: 'ふち', bone: '持ち手', ink: '線' }],
    melon: [{ flesh: '#ff5d6a', rind: '#3f9a5a', rind2: '#e6f6c8', ink: '#2a5a3a' }, { rind2: 'rind' }, { flesh: '実', rind: '皮', ink: '線' }],
    ghost: [{ body: '#ffffff', mouth: '#e8607a', ink: '#6a5a86' }, {}, { body: '体', mouth: '口', ink: '線' }],
    choco: [{ body: '#7a4a34', cream: '#ff9dbd', a: '#ffffff', b: '#ffe14d', c: '#7fd1f0', ink: '#4a2a20' }, {}, { body: 'チョコ', cream: 'かけたチョコ', a: 'つぶ1', b: 'つぶ2', c: 'つぶ3', ink: '線' }],
    letter: [{ paper: '#fff6f0', paper2: '#ffe3e6', seal: '#ff4f6f', ink: INK }, { paper2: 'paper' }, { paper: '封筒', seal: 'ハート', ink: '線' }],
    teruteru: [{ body: '#ffffff', cord: '#7fb8ee', ink: '#5a6a86' }, {}, { body: '体', cord: 'ひも', ink: '線' }],
    umbrella: [{ cloth: '#6fb8ee', cloth2: '#a8d8fa', bone: '#e0b578', ink: '#34507a' }, { cloth2: 'cloth' }, { cloth: '傘1', cloth2: '傘2', bone: '持ち手', ink: '線' }],
    hibiscus: [{ a: '#ff5d73', b: '#b81f4a', pollen: '#ffd23f', leaf: '#4fa35e', ink: INK }, { b: 'a' }, { a: '花', leaf: '葉', pollen: 'しべ', ink: '線' }, { red: {}, yellow: { a: '#ffd23f', b: '#f07a2e', pollen: '#ff9a4a' }, white: { a: '#ffffff', b: '#ff6f9a' } }],
    momiji: [{ a: '#e8452f', b: '#ff9a2e', c: '#ffce3f', vein: '#a83a20', ink: '#7a2f20' }, {}, { a: '葉1', b: '葉2', c: '葉3', ink: '線' }],
    dango: [{ a: '#fffaf0', wood: '#e6bd84', ink: INK }, {}, { a: 'だんご', wood: '台', ink: '線' }],
    eyemask: [{ cloth: '#8a7fd0', band: '#5f54a0', ink: '#3a3068' }, { band: 'cloth' }, { cloth: 'マスク', ink: '線' }],
    tanabata: [{ bamboo: '#6fb35a', leaf: '#8fcf72', a: '#ff8fa8', b: '#ffe07a', c: '#8fc8f5', d: '#ffd23f', ink: '#3a5a3a' }, { leaf: 'bamboo' }, { bamboo: '笹', a: '短冊1', b: '短冊2', c: '短冊3', d: '星', ink: '線' }],
  };
  const EMO = { anger: '#ff4f4f', sweat: '#7fcdf5', bikkuri: '#ffcf33', hatena: '#6fb1ff', heart: '#ff6f93', note: '#ff9dbd', bulb: '#ffe14d', zzz: '#b7a6ff', kira: '#ffe27a', shock: '#7a86c8' };
  for (const k in EMO) MORE['emo-' + k] = [{ mark: EMO[k], ink: INK }, {}, { mark: '色', ink: '線' }];
  MORE['emo-puff'] = [{ wool: '#ffffff', wool2: '#e6e2ec', ink: INK }, { wool2: 'wool' }, { wool: '色', ink: '線' }];
  for (const k in MORE) for (const q of k.split(' ')) {
    const [f, sh = f] = q.split(':'), [pal, dep, pick, vs] = MORE[k];
    for (const v in vs || { '': {} }) add(v ? f + '-' + v : f, sh, { pal, dep }, (vs || {})[v] || {}, pick, f.startsWith('medal') ? 'medal-1' : undefined);
  }

  const Z = 2, SIZE = 1200 * Z, boxes = {};
  const paint = (shape, p) => {
    const c = document.createElement('canvas'); c.width = c.height = SIZE;
    const g = c.getContext('2d'); g.setTransform(Z, 0, 0, Z, 0, 0); g.lineJoin = g.lineCap = 'round'; image(g, p)[shape](); return c;
  };
  // 絵のある所＋まわり16。形が同じなら色を変えても大きさは変わらない
  const boxOf = (shape, p) => {
    if (boxes[shape]) return boxes[shape];
    const c = document.createElement('canvas'); c.width = c.height = SIZE; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(paint(shape, p), 0, 0);
    const d = new Uint32Array(g.getImageData(0, 0, SIZE, SIZE).data.buffer); let x0 = SIZE, y0 = SIZE, x1 = 0, y1 = 0;
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (d[y * SIZE + x] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (boxes[shape] = [x0 - 16, y0 - 16, x1 - x0 + 33, y1 - y0 + 33]);
  };
  const png = (file, p) => {
    const o = S[file], [x, y, w, h] = boxOf(o.box, o.pal), c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(paint(o.shape, p), -x, -y); return c;
  };

  // ── 動く背景 ── u：0〜1 でひと回り。回る数・流れる数はかならず整数にして、終わりが始まりにぴったりつながるようにする
  const back = (g, w, h, p) => {
    const K = Math.min(w, h) / 1080, W = w / K, H = h / K, V = H > W;
    const rnd = (k) => { const x = Math.sin(k * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, fr = (x) => x - Math.floor(x), sn = (u, n, q = 0) => Math.sin(TAU * (u * n + q)), int = (k, a, b) => a + Math.floor(rnd(k) * (b - a + 1));
    const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); }, put = (x, y, s, a, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); f(); g.restore(); };
    const sky = (...L) => { const q = g.createLinearGradient(0, 0, 0, H); L.forEach((c, i) => q.addColorStop(i / (L.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, W, H); };
    const glow = (x, y, c1, c2, c3) => { const q = g.createRadialGradient(x, y, 40, x, y, Math.max(W, H) * .9); q.addColorStop(0, c1); q.addColorStop(.35, c2); q.addColorStop(1, c3); g.fillStyle = q; g.fillRect(0, 0, W, H); };
    const rays = (x, y, n, u, a) => { g.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < n; i++) { const q = (i + u * 2) * TAU / n; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 3000, q, q + Math.PI / n); g.fill(); } };
    const heart = (c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 24); g.bezierCurveTo(-44, -6, -24, -38, 0, -16); g.bezierCurveTo(24, -38, 44, -6, 0, 24); g.fill(); };
    const plum = (r, c) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const q = i * TAU / 5; circ(Math.cos(q) * r * .56, Math.sin(q) * r * .56, r * .46); g.fill(); } g.fillStyle = '#ffd75e'; circ(0, 0, r * .26); g.fill(); };
    const cloud = (x, y, s, c) => { g.fillStyle = c; for (const [a, b, q] of [[0, 0, 300], [70, -34, 230], [-50, 34, 260]]) { g.beginPath(); g.roundRect(x + a * s - 150 * s, y + b * s, q * s, 34 * s, 17 * s); g.fill(); } };
    // 上から下（d=-1 なら下から上）へ流れるもの。1回りで1〜2回通りすぎる
    const fall = (n, u, d, f) => { n = Math.round(n * W * H / 2073600 + n * .2); for (let i = 0; i < n; i++) { const q = fr(rnd(i) + u * int(i + 40, 1, 2)); f(i, rnd(i + 99) * W + sn(u, int(i + 7, 1, 3), rnd(i + 5)) * 40, (d > 0 ? q : 1 - q) * (H + 160) - 80); } };
    const hill = (y, a, q, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, y + Math.sin(x / 280 + q) * a); g.lineTo(W, H); g.fill(); };
    const wave = (y, r, c1, c2, u) => { for (let j = 0; j * r * .5 < H - y + r; j++) for (let i = -1; i < W / r / 2 + 2; i++) { const x = i * r * 2 + (j % 2 ? r : 0) + sn(u, 2) * 10, q = y + j * r * .5; for (const [k, c] of [[1, '#fff'], [.93, c1], [.7, '#fff'], [.63, c2], [.36, '#fff'], [.29, c1]]) { g.fillStyle = c; g.beginPath(); g.arc(x, q, r * k, Math.PI, TAU); g.fill(); } } };
    const D = {
      hearts(u) { sky(p.sky1, p.sky2); fall(30, u, -1, (i, x, y) => put(x, y, .6 + rnd(i + 3) * 1.3, sn(u, 2, rnd(i)) * .2, () => heart(i % 3 ? p.a + '70' : p.b + 'b0'))); },
      sakura(u) {
        sky(p.sky1, p.sky2, p.sky3); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,255,255,${.2 + .15 * sn(u, 1, rnd(i))})`; circ(rnd(i + 30) * W, rnd(i + 60) * H, 60 + rnd(i) * 120); g.fill(); }
        fall(46, u, 1, (i, x, y) => put(x + (y / H - .5) * 160, y, .7 + rnd(i + 3) * .9, TAU * (u * int(i + 11, 1, 3) * (i % 2 ? 1 : -1) + rnd(i)), () => { g.scale(1, .55 + .45 * sn(u, int(i + 13, 2, 4), rnd(i + 8))); g.fillStyle = [p.a, p.a2, p.a3][i % 3]; g.beginPath(); g.moveTo(0, 24); g.bezierCurveTo(-30, 4, -20, -24, -6, -24); g.lineTo(0, -16); g.lineTo(6, -24); g.bezierCurveTo(20, -24, 30, 4, 0, 24); g.fill(); }));
      },
      meadow(u) {
        sky(p.sky1, p.sky2, p.sky3); const y = H * (V ? .66 : .68), q = g.createRadialGradient(W * .86, H * .14, 30, W * .86, H * .14, 260); q.addColorStop(0, '#fffbe0'); q.addColorStop(.3, '#fff3b8cc'); q.addColorStop(1, '#fff3b800'); g.fillStyle = q; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 5; i++) cloud(fr(i / 5 + rnd(i) * .08 + u) * (W + 800) - 400, H * (.09 + .1 * (i % 3)), 1.2, '#ffffffb8');
        hill(y, 34, .3, p.hill1); hill(y + (V ? 170 : 90), 26, 1.4, p.hill); hill(y + (V ? 400 : 210), 22, 2.2, p.hill3);
        for (let i = 0; i < 30; i++) { const x = rnd(i + 3) * W, b = y + (V ? 150 : 90) + rnd(i + 77) * (H - y - 110); put(x, b, 1, sn(u, 3, x / W) * .12, () => { g.strokeStyle = p.stem; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 0); g.stroke(); plum(13 + rnd(i) * 8, i % 2 ? p.a : p.b); }); }
      },
      night(u) {
        sky(p.sky1, p.sky2, p.sky3); for (let i = 0; i < 150; i++) { g.globalAlpha = .35 + .6 * Math.abs(sn(u, int(i, 2, 5), rnd(i + 4))); g.fillStyle = i % 7 ? p.star : '#ffe9a8'; circ(rnd(i) * W, rnd(i + 200) * H * .92, 1.5 + rnd(i + 9) * 2.8); g.fill(); } g.globalAlpha = 1;
        const mx = W * (V ? .78 : .85), my = H * (V ? .13 : .2), q = g.createRadialGradient(mx, my, 50, mx, my, 330); q.addColorStop(0, p.moon + 'aa'); q.addColorStop(1, p.moon + '00'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = p.moon; circ(mx, my, 86); g.fill(); g.fillStyle = p.moon2; for (const [a, b, r] of [[-30, -20, 16], [22, 24, 22], [30, -32, 10]]) { circ(mx + a, my + b, r); g.fill(); }
        for (const [a, x, y] of [[.2, .15, .1], [.7, .5, .05]]) { const k = (u - a) / .05; if (k > 0 && k < 1) { const X = (x + k * .28) * W, Y = y * H + k * .28 * W * .45, z = g.createLinearGradient(X - 230, Y - 103, X, Y); z.addColorStop(0, '#ffffff00'); z.addColorStop(1, '#fff'); g.globalAlpha = Math.sin(k * Math.PI); g.strokeStyle = z; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - 230, Y - 103); g.lineTo(X, Y); g.stroke(); g.globalAlpha = 1; } }
        for (let i = 0; i < 4; i++) cloud(fr(i / 4 + u) * (W + 800) - 400, H * .86 + i % 2 * 60, 1.4, '#ffffff1f');
      },
      party(u) {
        glow(W / 2, H * .45, p.sky1, p.sky2, p.sky3); rays(W / 2, H * .45, 28, u, .28); const C = [p.a, p.b, '#ffffff', p.a2, p.c2, p.c];
        fall(80, u, 1, (i, x, y) => put(x, y, 1, TAU * (u * int(i + 11, 2, 5) + rnd(i)), () => { g.scale(1, sn(u, int(i + 13, 5, 10), rnd(i + 8))); g.fillStyle = C[i % 6]; i % 3 ? g.fillRect(-17, -11, 34, 22) : (circ(0, 0, 14), g.fill()); }));
      },
      setsubun(u) {
        g.fillStyle = p.sky1; g.fillRect(0, 0, W, H); const z = 120, o = fr(u * 2) * z * 2; g.fillStyle = p.sky2; for (let y = -2; y < H / z + 1; y++) for (let x = -2; x < W / z + 1; x++) if ((x + y) % 2) g.fillRect(x * z + o / 2, y * z + o / 2, z, z);
        fall(40, u, 1, (i, x, y) => put(x, y, .8 + rnd(i + 3) * .7, TAU * (u * int(i + 11, 1, 4) * (i % 2 ? 1 : -1) + rnd(i)), () => {
          g.lineWidth = 4;
          if (i % 6 == 0) { g.fillStyle = p.b; g.strokeStyle = p.b2; g.beginPath(); g.moveTo(-46, 0); for (const s of [-1, 1]) { const P = [[-30, -20], [-16, -9], [0, -25], [15, -9], [30, -20]]; if (s < 0) P.forEach(([a, b]) => g.lineTo(a, b)); else { g.lineTo(46, 0); P.reverse().forEach(([a, b]) => g.lineTo(a, -b)); } } g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-40, 0); g.lineTo(40, 0); g.stroke(); }
          else { g.fillStyle = p.a; g.strokeStyle = p.a2; g.beginPath(); g.ellipse(0, 0, 20, 17, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-7, -3); g.lineTo(7, -3); g.stroke(); }
        }));
      },
      newyear(u) {
        const x = W * .5, y = H * .42; glow(x, y, p.sky1, p.sky2, p.sky3); rays(x, y, 28, u, .3); g.fillStyle = p.sun; circ(x, y, (V ? 400 : 360) + sn(u, 3) * 6); g.fill(); for (let i = 0; i < 4; i++) cloud(fr(i / 4 + u) * (W + 800) - 400, H * (V ? .7 : .66) - i % 2 * 80, 1.2, '#ffffffcc'); wave(H - (V ? 270 : 150), 90, p.sea, p.sea2, u);
        fall(34, u, 1, (i, x, y) => put(x, y, 1, TAU * (u * int(i + 11, 1, 3) + rnd(i)), () => { g.scale(1, .6 + .4 * sn(u, int(i + 13, 2, 5), rnd(i + 8))); plum(17 + rnd(i + 7) * 12, i % 2 ? p.a : p.b); }));
      },
    };
    const fujisan = (x, y, s, a, b, snow) => {
      g.save(); g.translate(x, y); g.scale(s, s); const q = g.createLinearGradient(0, -400, 0, 0); q.addColorStop(0, a); q.addColorStop(1, b);
      const m = () => { g.beginPath(); g.moveTo(-760, 0); g.quadraticCurveTo(-260, -110, -92, -400); g.quadraticCurveTo(-50, -412, 0, -404); g.quadraticCurveTo(50, -414, 92, -400); g.quadraticCurveTo(260, -110, 760, 0); g.closePath(); };
      m(); g.fillStyle = q; g.fill(); g.save(); m(); g.clip(); g.fillStyle = snow; g.beginPath(); g.moveTo(-200, -430); [[-215, -292], [-140, -262], [-112, -206], [-66, -256], [-22, -178], [30, -250], [74, -190], [122, -262], [150, -250], [220, -300], [220, -430]].forEach((v) => g.lineTo(...v)); g.fill(); g.restore(); g.restore();
    };
    const lined = (r, c) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const q = i * TAU / 5 - TAU / 4; circ(Math.cos(q) * r * .56, Math.sin(q) * r * .56, r * .46); g.fill(); } g.strokeStyle = g.fillStyle = p.pollen; g.lineWidth = r * .06; for (let i = 0; i < 8; i++) { const q = i * TAU / 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q) * r * .4, Math.sin(q) * r * .4); g.stroke(); circ(Math.cos(q) * r * .42, Math.sin(q) * r * .42, r * .07); g.fill(); } };
    Object.assign(D, {
      fuji(u) {
        sky(p.sky1, p.sky2, p.sky3); const x = W * .5, y = H * (V ? .72 : .84), s = V ? 1.15 : 1.5, sx = x + (V ? 250 : 470), sy = y - (V ? 520 : 520);
        rays(sx, sy, 24, u, .2); const q = g.createRadialGradient(sx, sy, 50, sx, sy, 420); q.addColorStop(0, '#fff6c8'); q.addColorStop(1, '#ffe9a000'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = p.sun; circ(sx, sy, 104); g.fill();
        for (let i = 0; i < 3; i++) cloud(fr(i / 3 + .1 + u) * (W + 800) - 400, H * (.1 + .09 * i), 1.1, '#ffffff8c');
        fujisan(x, y, s, p.mt, p.mt2, p.snow); for (let i = 0; i < 5; i++) cloud(fr(i / 5 + u) * (W + 900) - 450, y - 70 + i % 2 * 60, 1.7, '#ffffffb0');
        hill(y + 10, 22, .6, p.land); hill(y + (V ? 180 : 90), 18, 2.1, p.land2);
        fall(16, u, 1, (i, a, b) => put(a, b, 1, TAU * (u * int(i + 11, 1, 3) + rnd(i)), () => { g.scale(1, .6 + .4 * sn(u, int(i + 13, 2, 5), rnd(i + 8))); plum(15 + rnd(i + 7) * 10, i % 2 ? p.a : p.b); }));
      },
      kinpaku(u) {
        glow(W / 2, H * .45, p.sky1, p.sky2, p.sky3); g.strokeStyle = p.gold + '2e'; g.lineWidth = 4; const r = 110; for (let y = -1; y < H / r + 1; y++) for (let x = -1; x < W / r + 1; x++) if ((x + y) % 2 == 0) { circ(x * r, y * r, r); g.stroke(); }   // 七宝の柄
        fall(110, u, 1, (i, x, y) => put(x, y, .5 + rnd(i + 3) * 1.1, TAU * (u * int(i + 11, 1, 3) * (i % 2 ? 1 : -1) + rnd(i)), () => { const k = sn(u, int(i + 13, 3, 7), rnd(i + 8)); g.scale(1, .25 + .75 * Math.abs(k)); g.globalAlpha = .55 + .45 * Math.abs(k); g.fillStyle = k > .55 ? p.gold2 : p.gold; poly5(i); g.globalAlpha = 1; }));
      },
      ume(u) {
        sky(p.sky1, p.sky2); for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(255,255,255,${.22 + .14 * sn(u, 1, rnd(i))})`; circ(rnd(i + 30) * W, rnd(i + 60) * H, 50 + rnd(i) * 110); g.fill(); }
        const branch = (ox, oy, dx, dy, k) => put(ox, oy, k, sn(u, 2, ox) * .012, () => {
          g.scale(dx, dy); g.strokeStyle = p.wood; g.lineCap = 'round'; for (const [w, ...b] of [[26, -40, -30, 160, 60, 300, 40, 520, 150], [13, 210, 48, 280, -10, 340, -20, 420, -6], [12, 330, 68, 380, 140, 400, 200, 390, 270], [9, 440, 106, 520, 90, 560, 60, 620, 64]]) { g.lineWidth = w; g.beginPath(); g.moveTo(b[0], b[1]); g.bezierCurveTo(...b.slice(2)); g.stroke(); }
          [[90, 26, 40], [196, 74, 48], [270, 0, 36], [350, -22, 44], [430, -4, 30], [334, 92, 50], [402, 176, 40], [388, 268, 34], [470, 124, 46], [548, 78, 36], [622, 62, 28], [520, 160, 30]].forEach(([x, y, r], i) => put(x, y, 1, sn(u, 2, i * .13) * .08 + i, () => lined(r, i % 3 ? p.a : p.b)));
        });
        branch(0, H * .05, 1, 1, V ? 1.05 : 1.25); branch(W, H * .97, -1, -1, V ? 1 : 1.1);
        fall(26, u, 1, (i, x, y) => put(x + (y / H - .5) * 120, y, .7 + rnd(i + 3) * .6, TAU * (u * int(i + 11, 1, 3) * (i % 2 ? 1 : -1) + rnd(i)), () => { g.scale(1, .55 + .45 * sn(u, int(i + 13, 2, 4), rnd(i + 8))); g.fillStyle = i % 3 ? p.a : p.b; circ(0, 0, 13); g.fill(); }));
      },
    });

    // ── 季節・いつでも ──
    const spark = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .12, -r * .12, r, 0); g.quadraticCurveTo(r * .12, r * .12, 0, r); g.quadraticCurveTo(-r * .12, r * .12, -r, 0); g.quadraticCurveTo(-r * .12, -r * .12, 0, -r); g.fill(); };
    const kaede = (r, c) => { g.fillStyle = c; g.beginPath(); const T = [[-140, .55], [-96, .85], [-52, 1], [0, 1.1], [52, 1], [96, .85], [140, .55]], t = (z, k) => [Math.sin(z * Math.PI / 180) * k * r, -Math.cos(z * Math.PI / 180) * k * r]; g.moveTo(0, r * .3); for (const [q, e] of T) { g.lineTo(...t(q - 22, .34)); g.lineTo(...t(q, e)); g.lineTo(...t(q + 22, .34)); } g.closePath(); g.fill(); g.strokeStyle = c; g.lineWidth = r * .09; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r * .95); g.stroke(); };
    const spin = (i, u) => TAU * (u * int(i + 11, 1, 3) * (i % 2 ? 1 : -1) + rnd(i)), flip = (i, u, m = .5) => g.scale(1, 1 - m + m * sn(u, int(i + 13, 2, 4), rnd(i + 8)));
    const stars = (n, u, top, c) => { for (let i = 0; i < n; i++) { g.globalAlpha = .3 + .65 * Math.abs(sn(u, int(i, 2, 5), rnd(i + 4))); g.fillStyle = c; circ(rnd(i) * W, rnd(i + 200) * H * top, 1.5 + rnd(i + 9) * 2.6); g.fill(); } g.globalAlpha = 1; };
    const bokeh = (n, c, a, u) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * (.6 + .4 * sn(u, int(i + 2, 1, 2), rnd(i))); g.fillStyle = c[i % c.length]; circ(rnd(i + 30) * W + sn(u, 1, rnd(i + 5)) * 40, rnd(i + 60) * H + sn(u, 1, rnd(i + 6)) * 40, 40 + rnd(i) * 110); g.fill(); } g.globalAlpha = 1; };
    const fir = (x, y, s, c, c2) => { for (let k = 0; k < 3; k++) { g.fillStyle = k ? c : c; g.beginPath(); g.moveTo(x, y - s * (1 - k * .24) * 1.0); g.lineTo(x + s * (.2 + k * .09), y - s * (.56 - k * .26)); g.lineTo(x - s * (.2 + k * .09), y - s * (.56 - k * .26)); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(x, y - s * (1 - k * .24)); g.lineTo(x + s * .08, y - s * (.83 - k * .25)); g.lineTo(x - s * .08, y - s * (.83 - k * .25)); g.fill(); } g.fillStyle = c; g.fillRect(x - s * .03, y - s * .06, s * .06, s * .08); };
    Object.assign(D, {
      snow(u) {
        sky(p.sky1, p.sky2, p.sky3); const y = H * (V ? .8 : .78); for (let i = 0; i < 13; i++) fir((i + .5) * W / 13 + (rnd(i) - .5) * 60, y + 60 - rnd(i + 3) * 20, 170 + rnd(i + 5) * 150, p.tree, p.a);
        hill(y, 30, .4, p.hill); hill(y + 90, 24, 2, p.a); fall(130, u, 1, (i, x, q) => { g.globalAlpha = .5 + rnd(i + 2) * .5; g.fillStyle = p.a; circ(x, q, 4 + rnd(i + 3) * 11); g.fill(); g.globalAlpha = 1; });
      },
      sea(u) {
        sky(p.sky1, p.sky2, p.sky3); for (let i = 0; i < 7; i++) { const x = (i + .5) * W / 7 + sn(u, 1, rnd(i)) * 60, w = 60 + rnd(i + 3) * 90, q = g.createLinearGradient(0, 0, 0, H * .9); q.addColorStop(0, `rgba(255,255,255,${.2 + .08 * sn(u, 2, rnd(i + 5))})`); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w * 1.9 - 160, H * .9); g.lineTo(x - w * .7 - 160, H * .9); g.fill(); }
        for (let i = 0; i < 12; i++) { const d = i % 2 ? 1 : -1, q = fr(rnd(i) + u), x = (d > 0 ? q : 1 - q) * (W + 300) - 150, y = H * (.12 + .62 * rnd(i + 21)) + sn(u, 3, rnd(i)) * 14; put(x, y, .6 + rnd(i + 4) * .8, 0, () => { g.scale(-d, 1); g.fillStyle = [p.a, p.b, '#ffffff'][i % 3]; g.beginPath(); g.ellipse(0, 0, 46, 27, 0, 0, TAU); g.fill(); const w = sn(u, 24, rnd(i)) * 8; g.beginPath(); g.moveTo(36, 0); g.lineTo(76, -26 + w); g.lineTo(66, 0); g.lineTo(76, 26 + w); g.fill(); g.fillStyle = '#ffffff70'; g.beginPath(); g.ellipse(4, 0, 6, 25, 0, 0, TAU); g.fill(); g.fillStyle = '#23364f'; circ(-24, -5, 5); g.fill(); }); }
        hill(H * .93, 20, .5, p.sand); for (let i = 0; i < 16; i++) { const x = rnd(i + 70) * W, h = 120 + rnd(i) * 190; g.strokeStyle = i % 2 ? p.weed : p.weed2; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, H + 10); for (let k = 1; k <= 12; k++) g.lineTo(x + Math.sin(k * .7 + TAU * (u * 3 + rnd(i))) * k * 2.6, H + 10 - h * k / 12); g.stroke(); }
        fall(44, u, -1, (i, x, y) => { g.strokeStyle = '#ffffffb0'; g.lineWidth = 3.5; const r = 6 + rnd(i + 3) * 20; circ(x, y, r); g.fillStyle = '#ffffff26'; g.fill(); g.stroke(); g.fillStyle = '#ffffffc0'; circ(x - r * .35, y - r * .35, r * .18); g.fill(); });
      },
      hanabi(u) {
        sky(p.sky1, p.sky2, p.sky3); stars(90, u, .8, '#ffffff'); const C = [p.a, p.b, p.c, p.d];
        for (let i = 0; i < 11; i++) {
          const t = fr(u - i / 11 + 1) / .3, x = W * (.1 + .8 * fr(i * .382 + .2)), y = H * (V ? .12 + .42 * rnd(i + 4) : .16 + .34 * rnd(i + 4)), R = (V ? 250 : 270) * (.75 + .5 * rnd(i + 2)); if (t >= 1) continue;
          if (t < .25) { const k = t / .25; g.strokeStyle = '#ffe9b0'; g.lineWidth = 6; g.globalAlpha = 1 - k * .5; g.lineCap = 'round'; const q = H - (H - y) * (1 - (1 - k) * (1 - k)); g.beginPath(); g.moveTo(x, q + 70 * (1 - k) + 6); g.lineTo(x, q); g.stroke(); g.globalAlpha = 1; continue; }
          const k = (t - .25) / .75, e = 1 - Math.pow(1 - k, 3), a = Math.min(1, (1 - k) * 1.7); g.globalAlpha = a * .35; const gl = g.createRadialGradient(x, y, 0, x, y, R * 1.3); gl.addColorStop(0, C[i % 4]); gl.addColorStop(1, C[i % 4] + '00'); g.fillStyle = gl; g.fillRect(x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6); g.lineCap = 'round';
          for (const [n, m, c] of [[34, 1, C[i % 4]], [22, .66, C[(i + 1) % 4]], [12, .33, '#ffffff']]) for (let j = 0; j < n; j++) { const q = j * TAU / n + i, r = R * e * m, X = x + Math.cos(q) * r, Y = y + Math.sin(q) * r + k * k * 60; g.globalAlpha = a; g.strokeStyle = g.fillStyle = c; g.lineWidth = 4; g.beginPath(); g.moveTo(x + Math.cos(q) * r * .82, y + Math.sin(q) * r * .82 + k * k * 44); g.lineTo(X, Y); g.stroke(); circ(X, Y, 6 * (1 - k * .5)); g.fill(); }
          g.globalAlpha = 1;
        }
        g.fillStyle = p.land; for (let i = 0; i < 26; i++) { const h = 40 + rnd(i + 90) * 120; g.fillRect(i * W / 26, H - h, W / 26 + 1, h); g.fillStyle = '#ffd98a'; for (let k = 0; k < 5; k++) if (rnd(i * 9 + k) > .45) g.fillRect(i * W / 26 + 12 + (k % 3) * 20, H - h + 14 + Math.floor(k / 3) * 26, 9, 12); g.fillStyle = p.land; }
      },
      momiji(u) {
        sky(p.sky1, p.sky2, p.sky3); bokeh(16, ['#ffffff', p.b], .22, u); const C = [p.a, p.b, p.c];
        for (let i = 0; i < 70; i++) { const l = i % 2, x = l ? W - rnd(i) * W * .3 * (1 - rnd(i + 5) * .5) : rnd(i) * W * .34 * (1 - rnd(i + 5) * .5), y = rnd(i + 9) * H * (V ? .16 : .26) * (1.1 - Math.abs(l ? W - x : x) / W); put(x, y, 1, rnd(i) * TAU + sn(u, 2, rnd(i)) * .08, () => kaede(56 + rnd(i + 2) * 34, C[i % 3])); }
        fall(38, u, 1, (i, x, y) => put(x + (y / H - .5) * 140, y, 1, spin(i, u), () => { flip(i, u); kaede(24 + rnd(i + 3) * 28, C[i % 3]); }));
      },
      halloween(u) {
        sky(p.sky1, p.sky2, p.sky3); stars(80, u, .7, '#fff2c8'); const mx = W * .5, my = H * (V ? .3 : .4), q = g.createRadialGradient(mx, my, 60, mx, my, 520); q.addColorStop(0, p.moon + 'cc'); q.addColorStop(1, p.moon + '00'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = p.moon; circ(mx, my, 210); g.fill(); g.fillStyle = '#e8b04a40'; for (const [a, b, r] of [[-80, -50, 38], [60, 60, 52], [90, -80, 24]]) { circ(mx + a, my + b, r); g.fill(); }
        hill(H * .8, 40, .8, p.land2); hill(H * .88, 30, 2.4, p.land);
        for (let i = 0; i < 13; i++) { const d = i % 2 ? 1 : -1, k = fr(rnd(i) + u), x = (d > 0 ? k : 1 - k) * (W + 260) - 130, y = H * (.1 + .5 * rnd(i + 31)) + sn(u, 4, rnd(i)) * 30, w = sn(u, 30, rnd(i)) * 22; put(x, y, .5 + rnd(i + 3) * .8, 0, () => { g.fillStyle = p.bat; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(0, 14); g.quadraticCurveTo(e * 30, -20 - w, e * 86, -26 - w); g.quadraticCurveTo(e * 74, -4 - w * .4, e * 78, 18 - w * .4); g.quadraticCurveTo(e * 56, 4, e * 46, 22); g.quadraticCurveTo(e * 28, 8, 0, 34); } g.fill(); g.beginPath(); g.ellipse(0, 6, 13, 22, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-12, -6); g.lineTo(-10, -28); g.lineTo(0, -14); g.lineTo(10, -28); g.lineTo(12, -6); g.fill(); }); }
        const n = V ? 4 : 7; for (let i = 0; i < n; i++) { const x = (i + .5) * W / n + (rnd(i + 8) - .5) * 60, y = H * .93 + rnd(i) * 20, s = .75 + rnd(i + 4) * .4, f = .75 + .25 * sn(u, int(i, 8, 14), rnd(i)); put(x, y, s, 0, () => { g.fillStyle = '#4f7a3f'; g.fillRect(-9, -92, 18, 30); for (const o of [-62, 62, -32, 32, 0]) { g.fillStyle = o ? p.a2 : p.a; g.beginPath(); g.ellipse(o, 0, 46, 66, 0, 0, TAU); g.fill(); } g.fillStyle = `rgba(255,236,130,${f})`; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * 40, -30); g.lineTo(e * 58, 0); g.lineTo(e * 20, 0); g.fill(); } g.beginPath(); g.moveTo(-58, 18); g.quadraticCurveTo(0, 40, 58, 18); g.quadraticCurveTo(40, 54, 0, 54); g.quadraticCurveTo(-40, 54, -58, 18); g.fill(); }); }
      },
      xmas(u) {
        sky(p.sky1, p.sky2, p.sky3); stars(60, u, .6, '#ffffff'); const y = H * .86, C = [p.a, p.b, p.c, p.d]; for (let i = 0; i < 9; i++) fir((i + .5) * W / 9 + (rnd(i) - .5) * 80, y + 20, 260 + rnd(i + 5) * 170, p.tree, '#ffffffc0'); hill(y, 26, 1, '#ffffff'); hill(y + 80, 20, 2.6, '#eaf2fb');
        const n = V ? 14 : 22, L = (t) => { const k = fr(t * 3), z = 90; return [t * W, 34 + 4 * k * (1 - k) * z]; }; g.strokeStyle = '#1d3a30'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 120; i++) g[i ? 'lineTo' : 'moveTo'](...L(Math.min(.9999, i / 120))); g.stroke(); for (let i = 0; i < n; i++) { const [a, b] = L((i + .5) / n), k = .55 + .45 * sn(u, 12, (i % 4) / 4), c = C[i % 4]; g.globalAlpha = k * .5; const q = g.createRadialGradient(a, b + 20, 4, a, b + 20, 70); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(a - 70, b - 50, 140, 140); g.globalAlpha = .55 + .45 * k; g.fillStyle = c; g.beginPath(); g.ellipse(a, b + 22, 13, 19, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
        fall(100, u, 1, (i, x, q) => { g.globalAlpha = .55 + rnd(i + 2) * .45; g.fillStyle = '#ffffff'; circ(x, q, 3 + rnd(i + 3) * 9); g.fill(); g.globalAlpha = 1; });
      },
      rain(u) {
        sky(p.sky1, p.sky2, p.sky3); for (let i = 0; i < 6; i++) cloud(fr(i / 6 + rnd(i) * .08 + u) * (W + 900) - 450, H * (.05 + .07 * (i % 3)), 1.9, '#ffffff66'); g.strokeStyle = p.a; g.lineCap = 'round';
        const n = Math.round(110 * W * H / 2073600); for (let i = 0; i < n; i++) { const k = fr(rnd(i) + u * int(i + 40, 10, 16)), x = rnd(i + 99) * (W + 100), y = k * (H + 200) - 100; g.globalAlpha = .35 + rnd(i + 3) * .5; g.lineWidth = 3 + rnd(i + 6) * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + 50 + rnd(i + 5) * 40); g.stroke(); } g.globalAlpha = 1;
        for (let i = 0; i < 26; i++) { const x = (i % 13 + .5 + (i > 12 ? .5 : 0)) * W / 13, y = H - (i > 12 ? 20 : 100) + rnd(i) * 40, w = sn(u, 3, rnd(i)) * 3; put(x + w, y, 1, .3, () => { g.fillStyle = p.leaf; for (const q of [.3, 2.8, 4.4]) { g.beginPath(); g.ellipse(Math.cos(q) * 84, Math.sin(q) * 50, 62, 32, q, 0, TAU); g.fill(); } }); for (let k = 0; k < 19; k++) { const q = k * 2.4, r = 17 * Math.sqrt(k); put(x + w + Math.cos(q) * r, y + Math.sin(q) * r * .85, 1, q, () => { g.fillStyle = [p.b, p.c, p.d][(i + (k % 5 === 0 ? 1 : 0)) % 3]; for (let e = 0; e < 4; e++) { circ(Math.cos(e * TAU / 4) * 11, Math.sin(e * TAU / 4) * 11, 11); g.fill(); } g.fillStyle = '#ffffffb0'; circ(0, 0, 4); g.fill(); }); } }
      },
      focus(u) {
        const f = Math.floor(u * 60 + 1e-6), x = W / 2, y = H / 2; g.fillStyle = p.sky1; g.fillRect(0, 0, W, H); g.fillStyle = p.a; const R = Math.hypot(W, H); for (let i = 0; i < 150; i++) { const q = (i + rnd(i + f * 7.7)) * TAU / 150, w = .006 + rnd(i * 3 + f * 1.3) * .022, r = .30 + rnd(i * 5 + f * 2.1) * .16; g.beginPath(); g.moveTo(x + Math.cos(q) * W * r * 1.05, y + Math.sin(q) * H * r * 1.05); g.lineTo(x + Math.cos(q - w) * R, y + Math.sin(q - w) * R); g.lineTo(x + Math.cos(q + w) * R, y + Math.sin(q + w) * R); g.fill(); }
      },
      neon(u) {
        const y = H * (V ? .55 : .58); const q = g.createLinearGradient(0, 0, 0, y); q.addColorStop(0, p.sky1); q.addColorStop(1, p.sky2); g.fillStyle = q; g.fillRect(0, 0, W, y); stars(110, u, .5, '#ffffff'); const R = V ? 300 : 290, X = W / 2, sy = y - R * .5, z = g.createLinearGradient(0, sy - R, 0, sy + R); z.addColorStop(0, p.b); z.addColorStop(.8, p.a); g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.shadowColor = p.a; g.shadowBlur = 80 * K; g.fillStyle = z; circ(X, sy, R); g.fill(); g.shadowBlur = 0; g.restore();
        const m = g.createLinearGradient(0, 0, 0, y); m.addColorStop(0, p.sky1); m.addColorStop(1, p.sky2); g.fillStyle = m; for (let i = 0; i < 7; i++) { const k = fr(i / 7 + u * 2); g.fillRect(X - R, sy - R * .1 + k * R * .95, R * 2, 4 + k * 20); }
        g.fillStyle = p.sky3; g.fillRect(0, y, W, H - y); g.strokeStyle = p.c; g.shadowColor = p.c; g.shadowBlur = 14 * K; for (let i = 0; i < 16; i++) { const k = (i + fr(u * 12)) / 16, v = y + (H - y) * Math.pow(k, 2.6); g.globalAlpha = Math.min(1, .15 + k * 1.2); g.lineWidth = 1.5 + k * 4; g.beginPath(); g.moveTo(0, v); g.lineTo(W, v); g.stroke(); } g.lineWidth = 3; g.globalAlpha = .8; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(X + i * 46, y); g.lineTo(X + i * 330, H); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.shadowBlur = 0;
      },
      yume(u) {
        sky(p.sky1, p.sky2, p.sky3); bokeh(14, ['#ffffff'], .3, u); for (let i = 0; i < 46; i++) { const k = Math.pow(Math.abs(sn(u, int(i, 2, 4), rnd(i + 4))), 2); put(rnd(i) * W, rnd(i + 200) * H * .86, .35 + k * .9, 0, () => spark(18 + rnd(i + 7) * 34, i % 3 ? '#ffffff' : p.a)); }
        const puff = (x, y, s, c) => { g.fillStyle = c; for (const [a, b, r] of [[-130, 16, 74], [-50, -28, 96], [50, -20, 88], [130, 18, 70], [0, 30, 100]]) { circ(x + a * s, y + b * s, r * s); g.fill(); } }; for (let i = 0; i < 5; i++) puff(fr(i / 5 + u) * (W + 700) - 350, H * (.16 + .16 * (i % 3)), .55 + rnd(i) * .25, '#ffffff8c'); for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) puff(i * W / 8 + (j ? 90 : 0) + sn(u, 1, rnd(i + j * 9)) * 24, H - (j ? 0 : 90) + sn(u, 2, rnd(i)) * 8, 1.15, j ? '#ffffff' : p.cl);
      },
      tanabata(u) {
        sky(p.sky1, p.sky2, p.sky3); g.save(); g.translate(W / 2, H / 2); g.rotate(V ? -1.1 : -.42); const L = Math.hypot(W, H); for (const [h, a] of [[430, '18'], [290, '24'], [150, '30']]) { const q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, p.moon + '00'); q.addColorStop(.5, p.moon + a); q.addColorStop(1, p.moon + '00'); g.fillStyle = q; g.fillRect(-L, -h, L * 2, h * 2); } for (let i = 0; i < 420; i++) { const x = (rnd(i) - .5) * L * 1.1, y = (rnd(i + 500) + rnd(i + 900) - 1) * 300; g.globalAlpha = .3 + .65 * Math.abs(sn(u, int(i, 1, 4), rnd(i + 4))); g.fillStyle = i % 5 ? '#ffffff' : p.moon; circ(x, y, 1.4 + rnd(i + 9) * 3.2); g.fill(); } g.restore(); g.globalAlpha = 1; stars(110, u, 1, '#ffffff');
        const C = [p.a, p.b, p.c, p.d], bamboo = (ox, d, s) => put(ox, H + 20, s, d * (.1 + sn(u, 2, ox) * .012), () => { g.strokeStyle = p.bamboo; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * 10, -520, d * 170, -900); g.stroke(); for (let i = 0; i < 15; i++) { const k = .28 + i * .05, x = d * 170 * k * k, y = -900 * k, e = i % 2 ? 1 : -1; for (const [a, l] of [[.35, 130], [.75, 110], [-.05, 105]]) put(x, y, 1, (e > 0 ? a : Math.PI - a) + sn(u, 3, k) * .05, () => { g.fillStyle = i % 3 ? p.leaf : p.bamboo; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, -17, l, 0); g.quadraticCurveTo(l * .4, 17, 0, 0); g.fill(); }); if (i % 2 === 0) put(x + e * 86, y + 46, 1, sn(u, 4, k * 3) * .16, () => { g.strokeStyle = '#ffffffc0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 12); g.stroke(); g.fillStyle = C[(i / 2) % 4]; g.fillRect(-19, 12, 38, 118); }); } }); const s = V ? 1.1 : 1.02; bamboo(W * .05, 1, s); bamboo(W * .95, -1, s);
      },
      valentine(u) {
        g.fillStyle = p.sky1; g.fillRect(0, 0, W, H); const z = 150, o = fr(u * 2) * z * 2; g.fillStyle = p.sky2; for (let y = -3; y < H / z + 1; y++) for (let x = -3; x < W / z + 1; x++) if ((x + y) % 2) put(x * z + z / 2 + o / 2, y * z + z / 2 + o / 2, 1.5, 0, () => heart(p.sky2));
        fall(34, u, 1, (i, x, y) => put(x, y, 1 + rnd(i + 3) * .8, i % 3 ? sn(u, 2, rnd(i)) * .4 : spin(i, u), () => { if (i % 3 === 0) { g.fillStyle = p.b; g.beginPath(); g.roundRect(-30, -30, 60, 60, 8); g.fill(); g.fillStyle = '#ffffff30'; g.beginPath(); g.roundRect(-21, -21, 42, 42, 5); g.fill(); g.scale(.55, .55); heart(p.a); } else { g.scale(1.25, 1.25); heart('#ffffff'); g.scale(.78, .78); heart(i % 2 ? p.a : p.a2); } }));
      },
      stripe(u) { g.fillStyle = p.sky1; g.fillRect(0, 0, W, H); const z = 170, o = fr(u * 4) * z * 2; g.fillStyle = p.a; for (let x = -H - z * 2; x < W + z * 2; x += z * 2) { g.beginPath(); g.moveTo(x + o, H); g.lineTo(x + o + z, H); g.lineTo(x + o + z + H, 0); g.lineTo(x + o + H, 0); g.fill(); } },
      dots(u) { g.fillStyle = p.sky1; g.fillRect(0, 0, W, H); const z = 130, o = fr(u * 2) * z * 2; for (let y = -3; y < H / z + 1; y++) for (let x = -3; x < W / z + 1; x++) if ((x + y) % 2) { g.fillStyle = p.a; circ(x * z + o, y * z + o, 34 + 9 * sn(u, 3, (x + y) / 16)); g.fill(); } },
      kira(u) { glow(W / 2, H * .5, p.sky1, p.sky2, p.sky3); rays(W / 2, H * .5, 24, u, .08); bokeh(20, [p.a, '#ffffff'], .16, u); fall(70, u, -1, (i, x, y) => { const k = Math.pow(Math.abs(sn(u, int(i, 4, 9), rnd(i + 4))), 1.5); put(x, y, .3 + k, sn(u, 1, rnd(i)) * .3, () => { g.globalAlpha = .4 + .6 * k; spark(16 + rnd(i + 7) * 36, i % 3 ? p.a : '#ffffff'); g.globalAlpha = 1; }); }); },
    });
    const poly5 = (i) => { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + rnd(i * 7 + k) * .9, r = 9 + rnd(i * 3 + k) * 12; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };   // 金箔のかけら
    return (n, u) => { g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1; g.lineCap = 'butt'; D[n](u); };
  };
  const B = {
    hearts: [{ sky1: '#ffe6ed', sky2: '#ffc9d6', a: '#ff8fa8', b: '#ffffff' }, {}, { sky1: '背景の上', sky2: '背景の下', a: 'ハート1', b: 'ハート2' }],
    sakura: [{ sky1: '#ffe9f1', sky2: '#fff7f2', sky3: '#ffdce8', a: '#ffb3cb', a2: '#ffc8d9', a3: '#ff9fbe' }, { a2: 'a', a3: 'a' }, { sky1: '背景の上', sky2: 'まんなか', sky3: '背景の下', a: '花びら' }],
    meadow: [{ sky1: '#8fd3f4', sky2: '#cfeef6', sky3: '#fdf3d0', hill: '#86c972', hill1: '#a9dc8b', hill3: '#66b45f', stem: '#4b9a4a', a: '#ff9fb6', b: '#ffffff' }, { sky2: 'sky1', hill1: 'hill', hill3: 'hill', stem: 'hill' }, { sky1: '空の上', sky3: '空の下', hill: '丘', a: '花1', b: '花2' }],
    night: [{ sky1: '#0f1740', sky2: '#2a2a66', sky3: '#6a4f95', moon: '#fff3c4', moon2: '#f3dfa0', star: '#ffffff' }, { sky2: 'sky1', moon2: 'moon' }, { sky1: '空の上', sky3: '空の下', moon: '月', star: '星' }],
    party: [{ sky1: '#fffbe0', sky2: '#ffe08a', sky3: '#ff9a7a', a: '#ff5d73', a2: '#ff9fb6', b: '#ffd75e', c: '#6fb1ff', c2: '#7fd1c7' }, { a2: 'a', c2: 'c' }, { sky1: '光', sky2: 'まわり', sky3: '外がわ', a: '紙ふぶき1', b: '紙ふぶき2', c: '紙ふぶき3' }],
    setsubun: [{ sky1: '#fff4dc', sky2: '#ffe4b8', a: '#f0cd83', a2: '#c4953f', b: '#3f9a5f', b2: '#28663d' }, { a2: 'a', b2: 'b' }, { sky1: '背景', sky2: '市松', a: '豆', b: '柊' }],
    newyear: [{ sky1: '#fffbe0', sky2: '#ffe08a', sky3: '#f26a4f', sun: '#e8344a', sea: '#2f6fb0', sea2: '#7fb8dc', a: '#ff8fa8', b: '#ffffff' }, { sea2: 'sea' }, { sun: '太陽', sky1: '光', sky2: 'まわり', sky3: '外がわ', sea: '波', a: '花1', b: '花2' }],
    fuji: [{ sky1: '#7fb2e5', sky2: '#ffd9b8', sky3: '#ffe9a8', sun: '#ff6a48', mt: '#5b74b8', mt2: '#8d8fc9', snow: '#ffffff', land: '#a9cf9a', land2: '#86b97c', a: '#ff8fa8', b: '#ffffff' }, { mt2: 'mt', land2: 'land' }, { sky1: '空の上', sky2: 'まんなか', sky3: '空の下', sun: '太陽', mt: '山', snow: '雪', land: '野原', a: '花1', b: '花2' }],
    kinpaku: [{ sky1: '#e2404a', sky2: '#c4202f', sky3: '#7d0f20', gold: '#ffc83d', gold2: '#fff0a8' }, { sky2: 'sky1', gold2: 'gold' }, { sky1: 'まんなか', sky3: '外がわ', gold: '金' }],
    ume: [{ sky1: '#fff6e8', sky2: '#ffe0e6', wood: '#7a5148', a: '#ff7f9d', b: '#ffffff', pollen: '#ffc83d' }, {}, { sky1: '背景の上', sky2: '背景の下', a: '花1', b: '花2', wood: '枝' }],
  };
  Object.assign(B, {
    snow: [{ sky1: '#7fa8d8', sky2: '#b9d4ee', sky3: '#eaf4fc', a: '#ffffff', hill: '#dce9f6', tree: '#5b86a8' }, { hill: 'a' }, { sky1: '空の上', sky2: 'まんなか', sky3: '空の下', a: '雪', tree: '木' }],
    sea: [{ sky1: '#7fe0ee', sky2: '#2fa4d8', sky3: '#1a5fa8', a: '#ff9a4a', b: '#ffe14d', sand: '#f2dcae', weed: '#3fae7f', weed2: '#2a8a6a' }, { weed2: 'weed' }, { sky1: '海の上', sky2: 'まんなか', sky3: '海の下', a: '魚1', b: '魚2', weed: '海そう', sand: '砂' }],
    hanabi: [{ sky1: '#0c1238', sky2: '#1f2258', sky3: '#4a3470', a: '#ff6f8b', b: '#ffd75e', c: '#6fd0ff', d: '#a8f07a', land: '#0a0d24' }, {}, { sky1: '空の上', sky3: '空の下', a: '花火1', b: '花火2', c: '花火3', d: '花火4', land: '町' }],
    momiji: [{ sky1: '#fff0d0', sky2: '#ffe0b0', sky3: '#ffc68a', a: '#e8452f', b: '#ff9a2e', c: '#ffc83d' }, {}, { sky1: '背景の上', sky3: '背景の下', a: '葉1', b: '葉2', c: '葉3' }],
    halloween: [{ sky1: '#2a1650', sky2: '#5a2a80', sky3: '#c0589a', moon: '#ffe9a0', land: '#1d1038', land2: '#33205a', bat: '#1d1038', a: '#ff9a2e', a2: '#f07f1c' }, { a2: 'a', land2: 'land' }, { sky1: '空の上', sky2: 'まんなか', sky3: '空の下', moon: '月', a: 'かぼちゃ', bat: 'コウモリ', land: '地面' }],
    xmas: [{ sky1: '#12264a', sky2: '#2a4a7a', sky3: '#6a8ab8', tree: '#2a6a50', a: '#ff5d6a', b: '#ffd23f', c: '#6fe08a', d: '#6fc8ff' }, { sky2: 'sky1' }, { sky1: '空の上', sky3: '空の下', tree: '木', a: '電球1', b: '電球2', c: '電球3', d: '電球4' }],
    rain: [{ sky1: '#8fa8c8', sky2: '#b4c6dc', sky3: '#d6e2ee', a: '#ffffff', b: '#8f8fe0', c: '#c59ae6', d: '#7fb8f0', leaf: '#5fa070' }, {}, { sky1: '空の上', sky3: '空の下', a: '雨', b: 'あじさい1', c: 'あじさい2', d: 'あじさい3', leaf: '葉' }],
    focus: [{ sky1: '#ffffff', a: '#2a2030' }, {}, { sky1: '背景', a: '線' }],
    neon: [{ sky1: '#140a38', sky2: '#6a1f7a', sky3: '#120828', a: '#ff4f9a', b: '#ffd75e', c: '#3fe0ff' }, {}, { sky1: '空の上', sky2: '空の下', sky3: '地面', a: '太陽の下', b: '太陽の上', c: '線' }],
    yume: [{ sky1: '#b8c8ff', sky2: '#e6ccff', sky3: '#ffd6e8', a: '#fff3a8', cl: '#fff0f8' }, {}, { sky1: '空の上', sky2: 'まんなか', sky3: '空の下', a: '星', cl: '後ろの雲' }],
    tanabata: [{ sky1: '#0e1a4a', sky2: '#26357a', sky3: '#50549a', moon: '#cfe0ff', bamboo: '#4f9a5a', leaf: '#6fbf6a', a: '#ff8fa8', b: '#ffe07a', c: '#8fd0ff', d: '#c8a8ff' }, { sky2: 'sky1', leaf: 'bamboo' }, { sky1: '空の上', sky3: '空の下', moon: '天の川', bamboo: '笹', a: '短冊1', b: '短冊2', c: '短冊3', d: '短冊4' }],
    valentine: [{ sky1: '#ffe3ea', sky2: '#ffd2de', a: '#ff5d82', a2: '#ff9fb6', b: '#7a4a34' }, { sky2: 'sky1', a2: 'a' }, { sky1: '背景', a: 'ハート', b: 'チョコ' }],
    stripe: [{ sky1: '#fff4f7', a: '#ffd0dd' }, {}, { sky1: '地の色', a: 'しま' }],
    dots: [{ sky1: '#fff0f4', a: '#ffc2d2' }, {}, { sky1: '地の色', a: '水玉' }],
    kira: [{ sky1: '#6a4fb0', sky2: '#3c2f80', sky3: '#1a1640', a: '#ffe27a' }, { sky2: 'sky1' }, { sky1: 'まんなか', sky3: '外がわ', a: 'きらきら' }],
  });
  for (const k in B) S['back-' + k] = { kind: 'back', shape: k, pal: B[k][0], dep: B[k][1], pick: B[k][2] };

  // 選んだ色 → 全部の色。変えた色につられる影・縁も決める
  const palette = (file, mine = {}) => {
    const { pal, dep } = S[file], p = { ...pal, ...mine };
    for (const k in dep) if (!(k in mine)) p[k] = follow(p[dep[k]], pal[dep[k]], pal[k]);
    return p;
  };
  window.SOZAI = { files: S, palette, png, back, SEC: 12, FPS: 30 };
})();
