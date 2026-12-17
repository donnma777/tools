// ツールからツールへ、画像をそのまま渡す（ブラウザの中の IndexedDB だけを使い、どこにも送らない）
// 渡す側：DonnmaHandoff.send('../image-edit/', blob, 'name')  … 新しいタブで開く（押した処理の中で呼ぶ。blob は Promise でもよい）
// 受け取る側：DonnmaHandoff.receive().then(f => f && openFile(f))  … URL の #handoff=… を見て File を返す
(() => {
  const DB = 'donnma-handoff', ST = 'img', KEEP = 24 * 3600 * 1000;
  const db = () => new Promise((ok, ng) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ng(r.error);
  });
  const tx = async (mode, fn) => {
    const d = await db();
    return new Promise((ok, ng) => {
      const t = d.transaction(ST, mode), s = t.objectStore(ST);
      let res;
      Promise.resolve(fn(s)).then(v => { res = v; });
      t.oncomplete = () => { d.close(); ok(res); };
      t.onerror = t.onabort = () => { d.close(); ng(t.error); };
    });
  };
  const req = r => new Promise((ok, ng) => { r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); });

  async function put(blob, name) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await tx('readwrite', async s => {
      // 受け取られずに残った古いものを片づける
      const keys = await req(s.getAllKeys());
      const now = Date.now();
      for (const k of keys) { const t = parseInt(String(k).slice(0, 8), 36); if (!(now - t < KEEP)) s.delete(k); }
      s.put({ blob, name: name || 'image' }, id);
    });
    return id;
  }
  async function take(id) {
    let v = null;
    await tx('readwrite', async s => { v = await req(s.get(id)); s.delete(id); });
    return v;
  }
  // 押した処理の中で呼ぶこと（先にタブを開いておかないと、ポップアップとして止められる）
  async function send(url, blob, name) {
    const w = window.open('about:blank', '_blank');
    try {
      const b = await blob; // Blob か、Blob を返す Promise（toBlob を待つあいだにタブを開いておくため）
      if (!b) throw new Error('no image');
      const id = await put(b, name);
      const to = new URL(url, location.href);
      to.hash = 'handoff=' + id;
      if (w) { w.location.href = to.href; return true; }
      location.href = to.href;
      return true;
    } catch (e) {
      if (w) w.close();
      return false;
    }
  }
  async function receive() {
    const m = /(?:^#|&)handoff=([0-9a-z]+)/.exec(location.hash);
    if (!m) return null;
    history.replaceState(null, '', location.pathname + location.search);
    try {
      const v = await take(m[1]);
      if (!v || !v.blob) return null;
      return new File([v.blob], (v.name || 'image').replace(/\.[^.]+$/, '') + '.png', { type: v.blob.type || 'image/png' });
    } catch (e) { return null; }
  }
  window.DonnmaHandoff = { send, receive, put, take };
})();
