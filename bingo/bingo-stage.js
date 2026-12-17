/*
  ビンゴの抽選の画面（玉・引いた数・これまでの表）
  BingoStage.mount(host, { audio }) → { update(st), fit(), destroy() }
  OBS の表示（view.html）と、作るページの見本で同じものを使う。
*/
(() => {
  'use strict';
  const K = window.BingoCore;
  const esc = K.esc;
  // 見せ方ごとの大きさ（OBS のブラウザソースも、この大きさにするときれい）
  const DIMS = { both: [1920, 1080], ball: [720, 900], board: [1280, 720] };
  const ROLL_MS = 1400;

  let actx = null;
  function beep(freq, dur, vol, type) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + dur);
    } catch (e) { }
  }
  const chime = () => { [880, 1175, 1568].forEach((f, i) => setTimeout(() => beep(f, 0.5, 0.12, 'triangle'), i * 110)); };

  function mount(host, opts = {}) {
    host.classList.add('bs-host');
    const root = document.createElement('div');
    root.className = 'bs';
    host.appendChild(root);
    let st = null, shownKey = '', rollTimer = 0, rollUntil = 0, lastAt = null, prevDrawn = null;

    function dims() { return DIMS[(opts.show && opts.show()) || st.show] || DIMS.both; }
    function fit() {
      if (!st) return;
      const [w, h] = dims();
      const s = Math.min(host.clientWidth / w, host.clientHeight / h) || 1;
      root.style.width = w + 'px';
      root.style.height = h + 'px';
      root.style.transform = `translate(${(host.clientWidth - w * s) / 2}px, ${(host.clientHeight - h * s) / 2}px) scale(${s})`;
    }
    const lastVal = () => st.drawn.length ? st.drawn[st.drawn.length - 1] : null;

    function ballHtml(v, rolling) {
      const word = st.mode === 'word';
      if (v == null) return `<div class="bs-ball empty${word ? ' word' : ''}"><b style="font-size:90px">？</b></div>`;
      const c = K.colOf(st, v), hd = K.header(st);
      const t = String(v), len = [...t].length;
      // 白い丸（幅 250px ほど）に入る大きさ。言葉は 1〜3 行に分けて考える
      const perLine = len <= 4 ? len : len <= 10 ? Math.ceil(len / 2) : Math.ceil(len / 3);
      const fs = word ? Math.min(110, Math.floor(236 / perLine)) : (len <= 1 ? 160 : 116);
      return `<div class="bs-ball${word ? ' word' : ''}${rolling ? ' rolling' : ''}" style="--c:${K.ballColor(st, v)}">` +
        (hd && c >= 0 ? `<span class="lt">${hd[c]}</span>` : '') +
        `<b style="font-size:${fs}px">${esc(t)}</b></div>`;
    }
    function histHtml() {
      const list = st.drawn.slice(0, -1).slice(-5).reverse();
      return list.map(v => st.mode === 'word'
        ? `<span class="bs-mini word" style="--c:${st.accent}">${esc(v)}</span>`
        : `<span class="bs-mini" style="--c:${K.ballColor(st, v)}">${v}</span>`).join('');
    }
    function boardHtml(hideLast) {
      const on = new Set(st.drawn.map(String));
      const last = lastVal();
      if (hideLast && last != null) on.delete(String(last));
      const show = (opts.show && opts.show()) || st.show;
      if (st.mode === 'word') {
        const ws = K.values(st);
        const n = ws.length || 1;
        // 言葉の数で文字の大きさを決める
        const area = show === 'both' ? 1300 * 900 : 1180 * 620;
        const fs = Math.max(18, Math.min(52, Math.sqrt(area / n) / 3.6));
        return `<div class="bs-card bs-board bs-words" style="--c:${st.accent};font-size:${fs.toFixed(1)}px">` +
          (ws.length ? ws.map(w => `<span class="bs-w${on.has(w) ? ' on' : ''}${!hideLast && w === last ? ' last' : ''}">${esc(w)}</span>`).join('')
            : '<span style="color:var(--sub)">言葉がまだありません</span>') + '</div>';
      }
      const hd = K.header(st);
      const n = st.size;
      const per = Math.ceil(st.max / n);
      const w = show === 'both' ? 1260 : 1180;
      const fs = Math.max(14, Math.min(40, (w / (per + 1.5)) * 0.42));
      let h = `<div class="bs-card bs-board" style="font-size:${fs.toFixed(1)}px">`;
      for (let c = 0; c < n; c++) {
        const lo = Math.floor(c * st.max / n) + 1, hi = Math.floor((c + 1) * st.max / n);
        const col = K.ballColor(st, lo);
        h += `<div class="bs-row" style="--c:${col}">` + (hd ? `<span class="hd" style="font-size:1.4em">${hd[c]}</span>` : '');
        for (let v = lo; v <= hi; v++) h += `<span class="bs-n${on.has(String(v)) ? ' on' : ''}${!hideLast && v === last ? ' last' : ''}">${v}</span>`;
        for (let k = hi - lo + 1; k < per; k++) h += '<span class="bs-n" style="visibility:hidden"></span>';
        h += '</div>';
      }
      return h + '</div>';
    }
    function render(rolling) {
      const show = (opts.show && opts.show()) || st.show;
      root.className = `bs th-${st.theme}`;
      root.style.setProperty('--accent', st.accent);
      root.style.flexDirection = show === 'ball' ? 'column' : 'row';
      const total = K.values(st).length;
      const left = show === 'board' ? '' :
        `<div class="bs-left" style="${show === 'ball' ? 'flex:1' : 'width:560px'}">` +
        (st.title ? `<div class="bs-card bs-title" style="max-width:${show === 'ball' ? 620 : 560}px">${esc(st.title)}</div>` : '') +
        `<div class="bs-ballbox">${ballHtml(rolling ? rolling.v : lastVal(), !!rolling)}</div>` +
        `<div class="bs-card bs-count">${rolling ? st.drawn.length - 1 : st.drawn.length}<small> / ${total} 個目</small></div>` +
        `<div class="bs-hist">${rolling ? '' : histHtml()}</div>` +
        `</div>`;
      root.innerHTML = left + (show === 'ball' ? '' : boardHtml(!!rolling));
      const wb = root.querySelector('.bs-words');
      if (wb) {
        let fs = parseFloat(wb.style.fontSize);
        for (let i = 0; i < 24 && fs > 12 && (wb.scrollHeight > wb.clientHeight + 1 || wb.scrollWidth > wb.clientWidth + 1); i++) {
          fs *= 0.92; wb.style.fontSize = fs.toFixed(1) + 'px';
        }
      }
      fit();
    }
    function roll() {
      const pool = K.values(st);
      const final = lastVal();
      clearInterval(rollTimer);
      rollUntil = Date.now() + ROLL_MS;
      let k = 0;
      rollTimer = setInterval(() => {
        if (Date.now() >= rollUntil) {
          clearInterval(rollTimer); rollTimer = 0;
          render(null);
          const b = root.querySelector('.bs-ball');
          if (b) b.classList.add('pop');
          if (opts.audio && opts.audio() && st.sound) chime();
          return;
        }
        const v = pool.length ? pool[Math.floor(Math.random() * pool.length)] : final;
        render({ v });
        if (opts.audio && opts.audio() && st.sound && (k++ % 2 === 0)) beep(520 + Math.random() * 300, 0.05, 0.05);
      }, 70);
    }
    function update(next) {
      // 呼ぶ側が同じオブジェクトを書き換えて渡すので、前の引いた記録は写しておく
      const before = prevDrawn;
      st = next;
      prevDrawn = st.drawn.slice();
      const key = JSON.stringify([st.drawn, st.theme, st.accent, st.show, st.title, st.mode, st.size, st.max, st.words, opts.show && opts.show()]);
      // 新しく1つ引いたとき（at が変わって、数が1つ増えた）だけ、回す演出
      const fresh = before && lastAt !== null && st.at !== lastAt && st.drawn.length === before.length + 1 &&
        before.every((v, i) => String(v) === String(st.drawn[i]));
      lastAt = st.at;
      if (fresh && st.anim && !st.hand && !opts.noAnim) { shownKey = key; roll(); return; }
      if (fresh) { shownKey = key; if (rollTimer) { clearInterval(rollTimer); rollTimer = 0; } render(null); const b = root.querySelector('.bs-ball'); if (b) b.classList.add('pop'); if (opts.audio && opts.audio() && st.sound) chime(); return; }
      if (key === shownKey) { fit(); return; }
      shownKey = key;
      if (rollTimer) { clearInterval(rollTimer); rollTimer = 0; }
      render(null);
    }
    const ro = new ResizeObserver(() => fit());
    ro.observe(host);
    return {
      update, fit,
      redraw() { shownKey = ''; if (st) update(st); },
      rolling: () => !!rollTimer,
      destroy() { ro.disconnect(); clearInterval(rollTimer); root.remove(); },
    };
  }

  window.BingoStage = { mount, DIMS };
})();
