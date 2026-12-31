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
    return {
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
  };
  for (const k in B) S['back-' + k] = { kind: 'back', shape: k, pal: B[k][0], dep: B[k][1], pick: B[k][2] };

  // 選んだ色 → 全部の色。変えた色につられる影・縁も決める
  const palette = (file, mine = {}) => {
    const { pal, dep } = S[file], p = { ...pal, ...mine };
    for (const k in dep) if (!(k in mine)) p[k] = follow(p[dep[k]], pal[dep[k]], pal[k]);
    return p;
  };
  window.SOZAI = { files: S, palette, png, back, SEC: 12, FPS: 30 };
})();
