/* チーム分けメーカー：編集ページ（index.html）と表示（view.html）で使う共通の部分
   - 名前の読み取り（★＝各チームに散らす、A = B ＝同じチーム）
   - 分け方（チームの数／1 チームの人数。人数ができるだけそろうように）
   - チームの描き方（DOM）と見た目の CSS
   - 保存（localStorage）。OBS のドックとブラウザソースは同じ保存場所を使う */
(function (global) {
  'use strict';
  const STORE_KEY = 'donnma-team-v1';
  const MAX_NAMES = 300, MAX_TEAMS = 50;
  const COLORS = ['#ff6b8b', '#4dabf7', '#51cf66', '#fcc419', '#b197fc', '#ff922b', '#22b8cf', '#f06595', '#94d82d', '#e599f7'];

  const DEFAULT = {
    names: '★あかり\nいろは\nうみ\nえま\nおと = かな\nきらら\nくるみ\nけい',
    mode: 'count', count: 2, size: 3,
    teamNames: '', dedupe: true,
    look: { title: 'チーム分け', theme: 'dark', cols: 0, reveal: true, big: 'm' },
    result: null,
  };
  const num = (v, d, lo, hi) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d);
  const str = (v, d, max) => (typeof v === 'string' ? v.slice(0, max) : d);

  function sanitize(o) {
    o = o && typeof o === 'object' ? o : {};
    const lk = o.look && typeof o.look === 'object' ? o.look : {};
    const D = {
      names: str(o.names, DEFAULT.names, 20000),
      mode: o.mode === 'size' ? 'size' : 'count',
      count: num(o.count, 2, 2, MAX_TEAMS),
      size: num(o.size, 3, 1, MAX_NAMES),
      teamNames: str(o.teamNames, '', 4000),
      dedupe: o.dedupe !== false,
      look: {
        title: str(lk.title, DEFAULT.look.title, 60),
        theme: ['dark', 'light', 'clear'].includes(lk.theme) ? lk.theme : 'dark',
        cols: num(lk.cols, 0, 0, 8),
        reveal: lk.reveal !== false,
        big: ['s', 'm', 'l'].includes(lk.big) ? lk.big : 'm',
      },
      result: null,
    };
    const r = o.result;
    if (r && Array.isArray(r.teams) && typeof r.at === 'number') {
      D.result = {
        at: r.at,
        teams: r.teams.slice(0, MAX_TEAMS).map((t, i) => ({
          name: str(t && t.name, `チーム${i + 1}`, 40),
          color: /^#[0-9a-f]{6}$/i.test(t && t.color) ? t.color : COLORS[i % COLORS.length],
          members: Array.isArray(t && t.members) ? t.members.slice(0, MAX_NAMES).map(m => ({ n: str(m && m.n, '', 40), lead: !!(m && m.lead) })).filter(m => m.n) : [],
        })),
      };
    }
    return D;
  }

  // 名前の読み取り：1 行に 1 人。「、」「,」で区切っても OK。「A = B」は同じチーム、頭の ★ は各チームに散らす
  function parseNames(text, dedupe) {
    const units = [], seen = new Set();
    let total = 0;
    for (let line of String(text).split(/\r?\n/)) {
      line = line.trim();
      if (!line || line.startsWith('#') || line.startsWith('//')) continue;
      const together = /[=＝]/.test(line);
      const parts = line.split(together ? /\s*[=＝]\s*/ : /\s*[、,，\t]\s*/);
      const group = [];
      for (let p of parts) {
        p = p.trim();
        if (!p) continue;
        let lead = false;
        const m = /^[★☆*＊]\s*/.exec(p);
        if (m) { lead = true; p = p.slice(m[0].length).trim(); }
        p = p.slice(0, 40);
        if (!p) continue;
        if (dedupe) { if (seen.has(p)) continue; seen.add(p); }
        if (total >= MAX_NAMES) break;
        group.push({ n: p, lead });
        total++;
      }
      if (!group.length) continue;
      if (together) units.push(group); else group.forEach(g => units.push([g]));
    }
    return { units, total };
  }

  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const teamCount = (D, total) => Math.max(1, Math.min(MAX_TEAMS, total, D.mode === 'size' ? Math.ceil(total / Math.max(1, D.size)) : D.count));

  function teamLabels(D, n) {
    const given = String(D.teamNames).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    return Array.from({ length: n }, (_, i) => given[i] || (i < 26 ? `チーム${abc[i]}` : `チーム${i + 1}`));
  }

  // 分ける：★のかたまりを先に、各チームへ 1 つずつ。残りは大きいかたまりから、人の少ないチームへ
  function split(D) {
    const { units, total } = parseNames(D.names, D.dedupe);
    if (total < 2) return { error: '名前を 2 人以上入れてください' };
    const n = teamCount(D, total);
    const cap = Math.ceil(total / n);
    const teams = teamLabels(D, n).map((name, i) => ({ name, color: COLORS[i % COLORS.length], members: [], leads: 0 }));
    const pickTeam = (unit, byLead) => {
      let cand = teams.filter(t => t.members.length + unit.length <= cap);
      if (!cand.length) cand = teams.slice();
      const key = t => (byLead ? t.leads * 1000 : 0) + t.members.length;
      const best = Math.min(...cand.map(key));
      const ties = cand.filter(t => key(t) === best);
      return ties[rnd(ties.length)];
    };
    const leadUnits = shuffle(units.filter(u => u.some(m => m.lead)));
    const rest = shuffle(units.filter(u => !u.some(m => m.lead))).sort((a, b) => b.length - a.length);
    for (const u of leadUnits) { const t = pickTeam(u, true); t.members.push(...u); t.leads++; }
    for (const u of rest) pickTeam(u, false).members.push(...u);
    // チームの中の並び：★を先に、あとはばらばら
    teams.forEach(t => { t.members = [...t.members.filter(m => m.lead), ...shuffle(t.members.filter(m => !m.lead))]; delete t.leads; });
    const warn = units.some(u => u.length > cap) ? `「=」でまとめた人数が 1 チームの人数（${cap}）より多いところがあります` : '';
    return { result: { at: Date.now(), teams }, warn };
  }

  function toText(R) {
    if (!R) return '';
    return R.teams.map(t => `【${t.name}】${t.members.map(m => m.n).join('、')}`).join('\n');
  }

  // ── 描く（view.html とプレビューで同じ見た目） ──
  const CSS = `
.tm-root { --tm-fs: 30px; box-sizing: border-box; font-family: 'Zen Maru Gothic', 'Hiragino Maru Gothic ProN', 'Meiryo', sans-serif; font-weight: 700; color: #fff; padding: 36px 40px; display: flex; flex-direction: column; gap: 26px; }
.tm-root.big-s { --tm-fs: 24px; } .tm-root.big-l { --tm-fs: 38px; }
.tm-root * { box-sizing: border-box; }
.tm-title { text-align: center; font-size: calc(var(--tm-fs) * 1.6); font-weight: 900; letter-spacing: 0.06em; text-shadow: 0 3px 0 rgba(0,0,0,.35), 0 0 18px rgba(0,0,0,.35); }
.tm-title:empty { display: none; }
.tm-grid { display: grid; gap: 22px; grid-template-columns: repeat(var(--tm-cols, 2), minmax(0, 1fr)); align-items: start; }
.tm-card { border-radius: 22px; overflow: hidden; background: rgba(20, 12, 24, .82); box-shadow: 0 10px 30px rgba(0,0,0,.35); border: 3px solid var(--c); }
.tm-head { background: var(--c); color: #1a1020; padding: 10px 18px; font-size: calc(var(--tm-fs) * 1.05); font-weight: 900; display: flex; align-items: baseline; gap: 10px; }
.tm-head .n { margin-left: auto; font-size: .72em; opacity: .8; }
.tm-list { list-style: none; margin: 0; padding: 12px 18px 16px; display: flex; flex-direction: column; gap: 6px; font-size: var(--tm-fs); line-height: 1.3; }
.tm-list li { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 10px; padding: 2px 8px; }
.tm-list li.lead::before { content: '★'; color: var(--c); margin-right: .25em; }
.tm-list li.sel { background: rgba(255,255,255,.22); outline: 2px dashed #fff; }
.tm-root.theme-light { color: #2a1020; }
.tm-root.theme-light .tm-title { text-shadow: 0 2px 0 rgba(255,255,255,.7); }
.tm-root.theme-light .tm-card { background: rgba(255, 255, 255, .94); }
.tm-root.theme-clear .tm-card { background: transparent; box-shadow: none; }
.tm-root.theme-clear .tm-list li { text-shadow: 0 2px 0 rgba(0,0,0,.6), 0 0 10px rgba(0,0,0,.6); }
.tm-root.anim .tm-card { animation: tm-card .5s cubic-bezier(.2,1.3,.4,1) both; animation-delay: calc(var(--i) * .18s); }
.tm-root.anim .tm-list li { animation: tm-li .45s cubic-bezier(.2,1.5,.4,1) both; animation-delay: calc(var(--i) * .18s + .35s + var(--j) * .12s); }
@keyframes tm-card { from { opacity: 0; transform: translateY(30px) scale(.9); } }
@keyframes tm-li { from { opacity: 0; transform: translateX(-22px) scale(.8); } }
.tm-empty { text-align: center; opacity: .6; font-size: var(--tm-fs); padding: 40px 0; }
`;
  function colsFor(D) {
    const n = D.result ? D.result.teams.length : 2;
    return D.look.cols || (n <= 2 ? 2 : n <= 4 ? (n === 3 ? 3 : 2) : n <= 6 ? 3 : 4);
  }
  // root に描く。anim が true なら出てくる演出をつける
  function render(root, D, anim) {
    root.className = `tm-root theme-${D.look.theme} big-${D.look.big}${anim && D.look.reveal ? ' anim' : ''}`;
    root.textContent = '';
    const h = document.createElement('div');
    h.className = 'tm-title'; h.textContent = D.look.title;
    root.appendChild(h);
    if (!D.result) {
      const e = document.createElement('div');
      e.className = 'tm-empty'; e.textContent = '「🎲 チームに分ける」を押すと、ここに出ます';
      root.appendChild(e);
      return;
    }
    const g = document.createElement('div');
    g.className = 'tm-grid';
    g.style.setProperty('--tm-cols', colsFor(D));
    D.result.teams.forEach((t, i) => {
      const c = document.createElement('section');
      c.className = 'tm-card';
      c.style.setProperty('--c', t.color); c.style.setProperty('--i', i);
      const hd = document.createElement('div');
      hd.className = 'tm-head';
      hd.innerHTML = '<span class="t"></span><span class="n"></span>';
      hd.querySelector('.t').textContent = t.name;
      hd.querySelector('.n').textContent = `${t.members.length} 人`;
      const ul = document.createElement('ul');
      ul.className = 'tm-list';
      t.members.forEach((m, j) => {
        const li = document.createElement('li');
        li.textContent = m.n;
        if (m.lead) li.className = 'lead';
        li.dataset.t = i; li.dataset.j = j;
        li.style.setProperty('--i', i); li.style.setProperty('--j', j);
        ul.appendChild(li);
      });
      c.append(hd, ul);
      g.appendChild(c);
    });
    root.appendChild(g);
  }

  function load() {
    try { return sanitize(JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || DEFAULT); } catch (e) { return sanitize(DEFAULT); }
  }
  function save(D) { try { localStorage.setItem(STORE_KEY, JSON.stringify(D)); } catch (e) { } }

  global.TeamCore = { STORE_KEY, DEFAULT, COLORS, MAX_NAMES, MAX_TEAMS, sanitize, parseNames, split, teamCount, toText, CSS, render, colsFor, load, save };
})(window);
