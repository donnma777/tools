// 「オーバーレイとおそろい」のテーマから、同じ見た目の配信オーバーレイへのリンク
// 置く所：<div class="inline" id="overlay-link"><a … data-overlay hidden>…</a><a href="../overlay/">一覧</a></div>（data-overlay の行き先と文字をここで変える）
// 使い方：overlayLink('AURORA')。オーバーレイのない名前なら、一覧のリンクだけにする
// テーマを足したら下に1行足して、読み込んでいるページの ?v= を上げる
(() => {
  const DIR = {
    'GAMING': 'gaming', 'CYBERPUNK VAPORWAVE': 'cyberpunk-gaming', 'CYBERPUNK': 'cyberpunk-gaming', 'GAMING GIRLY NEON': 'gaming_girly_neon', 'GIRLY NEON': 'gaming_girly_neon',
    'SWEET LOLITA ROSE': 'sweet_lolita_rose', 'LOLITA ROSE': 'sweet_lolita_rose', '和 WA': 'wa', 'POP': 'pop', 'CITY POP': 'citypop', 'MINIMAL': 'minimal', 'MINIMAL BLACK': 'minimal-black', 'AURORA': 'aurora',
    'PIXEL': 'pixel', 'COMIC': 'comic', 'NOTE': 'note', 'AQUA': 'aqua', 'KISSA': 'kissa',
    'CHALK': 'chalk', 'STATION': 'station', 'CAMP': 'camp', 'ARCANA': 'arcana', 'KNIT': 'knit',
    'DESKTOP': 'desktop', 'COSMO': 'cosmo', 'MATSURI': 'matsuri', 'ROYAL': 'royal', 'NEWS': 'news',
    'SWEETS': 'sweets', 'CRANE': 'crane', 'DETECTIVE': 'detective', 'STEAM': 'steam', 'GARDEN': 'garden',
  };
  window.overlayLink = name => {
    const a = document.querySelector('#overlay-link [data-overlay]'), d = DIR[name];
    if (!a) return;
    a.style.display = d ? '' : 'none';
    a.hidden = !d;
    if (d) { a.href = `../overlay/${d}/${d}.html`; a.textContent = `「${name}」のオーバーレイを見る`; }
  };
})();
