// PSD を開いて重ねる（重ね方は psd/index.html と同じ。直すときは両方）
// VePsd.open(File) → { w, h, nodes: [{ name, depth, group, parent, radio, fixed }], first: '0101…', draw(vis) → canvas }。vis は nodes の順の 1＝出す・0＝隠す
(() => {
  let libP = null;
  const lib = () => libP || (libP = new Promise((res, rej) => {
    if (window.agPsd) return res(window.agPsd);
    const s = document.createElement('script'); s.src = '../psd/ag-psd.min.js?v=31.0.2';
    s.onload = () => window.agPsd ? res(window.agPsd) : rej(new Error('lib')); s.onerror = () => { libP = null; rej(new Error('lib')); };
    document.head.appendChild(s);
  }));
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const BLEND = {
    'normal': 'source-over', 'pass through': 'source-over', 'multiply': 'multiply', 'screen': 'screen', 'overlay': 'overlay',
    'darken': 'darken', 'lighten': 'lighten', 'color dodge': 'color-dodge', 'color burn': 'color-burn', 'hard light': 'hard-light',
    'soft light': 'soft-light', 'difference': 'difference', 'exclusion': 'exclusion', 'hue': 'hue', 'saturation': 'saturation',
    'color': 'color', 'luminosity': 'luminosity',
  };
  const maskCache = new WeakMap();
  function maskAlpha(l, W, H) {
    const m = l.mask;
    if (maskCache.has(l)) return maskCache.get(l);
    const c = mk(W, H);
    const x = c.getContext('2d');
    // マスクの外は defaultColor（0＝隠す・255＝見せる）
    if ((m.defaultColor ?? 0) > 127) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); }
    const src = m.canvas;
    const t = mk(src.width, src.height);
    const tx = t.getContext('2d');
    tx.drawImage(src, 0, 0);
    const d = tx.getImageData(0, 0, t.width, t.height);
    for (let i = 0; i < d.data.length; i += 4) { const v = d.data[i]; d.data[i + 3] = v; d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; }
    tx.putImageData(d, 0, 0);
    const ml = m.left || 0, mt = m.top || 0;
    x.clearRect(ml, mt, t.width, t.height);
    x.drawImage(t, ml, mt);
    maskCache.set(l, c);
    return c;
  }

  // 1枚のレイヤーを、ドキュメントの大きさの板に描く（マスク込み、不透明度・描画モードはまだ）
  function layerPlate(l, W, H) {
    if (!l.canvas || !l.canvas.width) return null;
    const c = mk(W, H);
    const x = c.getContext('2d');
    x.drawImage(l.canvas, l.left || 0, l.top || 0);
    if (l.mask && !l.mask.disabled && l.mask.canvas) {
      x.globalCompositeOperation = 'destination-in';
      x.drawImage(maskAlpha(l, W, H), 0, 0);
    }
    return c;
  }

  // 下から上へ重ねる。force：表示を無視して全部描く（書き出し用）
  function composite(list, W, H, force) {
    const out = mk(W, H);
    const ctx = out.getContext('2d');
    let clipBase = null; // クリッピングの土台（今まとめているもの）
    const flush = () => {
      if (!clipBase) return;
      ctx.globalAlpha = clipBase.alpha; ctx.globalCompositeOperation = clipBase.op;
      ctx.drawImage(clipBase.c, 0, 0);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      clipBase = null;
    };
    for (const l of list) {
      const on = force || !l.hidden;
      if (l.adjustment) continue;
      let plate;
      if (l.children) {
        if (!on) { if (!l.clipping) flush(); continue; }
        plate = composite(l.children, W, H, force);
      } else {
        plate = on ? layerPlate(l, W, H) : null;
      }
      const alpha = (l.opacity ?? 1) * (l.children ? 1 : (l.fillOpacity ?? 1));
      const op = BLEND[l.blendMode] || 'source-over';
      if (l.clipping && clipBase) {
        if (!plate) continue;
        // 土台の形で切り抜いてから、土台に重ねる
        const t = mk(W, H); const tx = t.getContext('2d');
        tx.drawImage(plate, 0, 0);
        tx.globalCompositeOperation = 'destination-in'; tx.drawImage(clipBase.shape, 0, 0);
        const bx = clipBase.c.getContext('2d');
        bx.globalAlpha = alpha; bx.globalCompositeOperation = op;
        bx.drawImage(t, 0, 0);
        bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over';
        continue;
      }
      if (l.clipping && !clipBase) continue; // 土台が隠れているときは、クリッピングしたものも出ない
      flush();
      if (!plate) { clipBase = null; continue; }
      // 次のレイヤーがクリッピングなら、土台としてとっておく
      clipBase = { c: plate, shape: plate, alpha, op };
      const shape = mk(W, H); shape.getContext('2d').drawImage(plate, 0, 0);
      clipBase.shape = shape;
    }
    flush();
    return out;
  }

  async function open(file) {
    const ag = await lib(), psd = ag.readPsd(await file.arrayBuffer(), { skipThumbnail: true, throwForMissingFeatures: false, logMissingFeatures: false });
    const layers = [], nodes = [];
    (function walk(list, depth, parent) {
      for (let i = list.length - 1; i >= 0; i--) {
        const l = list[i], id = layers.length, name = l.name || '（名前なし）';
        layers.push(l); nodes.push({ name, depth, group: !!l.children, parent, radio: name[0] === '*', fixed: name[0] === '!' });
        if (l.children) walk(l.children, depth + 1, id);
      }
    })(psd.children || [], 0, -1);
    // まわりの余白を除いた、絵のある範囲（どのレイヤーを出しても同じ範囲にして、位置がずれないように）
    const box = layers.filter(l => l.canvas && l.canvas.width), clip = (v, m) => Math.min(m, Math.max(0, Math.round(v)));
    let L = clip(Math.min(...box.map(l => l.left || 0)), psd.width), T = clip(Math.min(...box.map(l => l.top || 0)), psd.height), R = clip(Math.max(...box.map(l => (l.left || 0) + l.canvas.width)), psd.width), B = clip(Math.max(...box.map(l => (l.top || 0) + l.canvas.height)), psd.height);
    if (!(R > L && B > T)) { L = T = 0; R = psd.width; B = psd.height; }
    const first = layers.map(l => l.hidden ? '0' : '1').join('');
    return {
      w: psd.width, h: psd.height, nodes, first,
      draw(vis) {
        // 中に保存された完成画像は、白く塗りつぶされていることがあるので使わない
        layers.forEach((l, i) => { l.hidden = vis[i] !== '1'; });
        if (!layers.length) return psd.canvas;
        const c = composite(psd.children, psd.width, psd.height, false), o = mk(R - L, B - T); o.getContext('2d').drawImage(c, -L, -T); return o;
      },
    };
  }
  window.VePsd = { open };
})();
