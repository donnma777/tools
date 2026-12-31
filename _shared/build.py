"""
ヘッダー・フッターを各ページに流し込む
（中身は _shared/header.html・_shared/footer.html、スタイルは _shared/header-footer.css）。

  python _shared/build.py          書き換える
  python _shared/build.py --check  書き換えが要るページを出すだけ（あれば終了コード 1）

各ページには目印を置いておき、その間を書き換える（目印の間は直接編集しない）:
  <!-- shared:header root="../" back -->
  <!-- /shared:header -->
  <!-- shared:footer root="../" note="解像度 1920×1080 推奨" -->
  <!-- /shared:footer -->
スタイルは <style> の中に置く:
  /* shared:header-footer */
  /* /shared:header-footer */

目印に書ける設定:
  root  そのページからサイトのトップへのパス（トップページは ""、404.html は "/"）
  back  ロゴを押すと tools.json から作った大きなメニューが開くようにする（ロゴの横に ▾）
  home  ロゴをリンクにしない（トップページ用）
  note  フッターの GitHub の横に足す一言

長いページの右下に出る「上に戻る」ボタン（スタイルは _shared/to-top.css を /* shared:to-top */ で）:
  <!-- shared:to-top target=".g-toc" label="目次に戻る" --> <!-- /shared:to-top -->
  target  戻る場所（CSS の書き方で1つ）。そこが画面の上に隠れたら出る    label  ボタンの説明（なければ「上に戻る」）

トップページのツール一覧（見出しへ飛ぶリンク・見出し・カード）は _shared/tools.json から作る:
  <!-- shared:tools -->
  <!-- /shared:tools -->
tools.json の書き方:
  sections  見出しごとに id・title・en（英語の小見出し）・cards。前の URL の #名前 を残すときは alias・aliasNote
  cards     id（目印のコメント）・name・tag・kind（右上の札）・desc・icon（SVG の中身を1行ずつ）
            ページを開くカードは href（ボタンの文字を変えるときは open）。ボタンを並べるカードは links（label・href・external）
            obs  "専用"（OBS で使うもの）か "対応"（ブラウザでも OBS でも使えるもの）
            pc   true で「PC向け」を付ける

更新の一覧は _shared/updates.json から作る（新しいものを上に。トップには先頭の5件、updates/ には全部が出る）:
  date  2026-12-21 の形    tool  tools.json のカードの id    kind  下の KINDS    text  1行の説明（40文字くらいまで）
  何を載せるかの決まりは README の「更新履歴に載せるもの」。RSS（updates/feed.xml、新しい20件）も一緒に書き出す
  <!-- shared:updates root="../" --> <!-- /shared:updates -->（updates/index.html）

sitemap.xml の更新日（<lastmod>）も入れる。日付が変わるのは、次のどちらかのとき（新しいほうを使う）:
  ・ページの文章（タイトル・説明文・本文）が変わった日。共通のヘッダー・フッター・CSS・スクリプトだけの変更では変わらない
  ・updates.json にそのツールの更新を書いた日
  文章が変わったかは _shared/lastmod.json の控えと比べる（自動で書き換わる。手で直さない）

テンプレートの書き方:
  {{名前}}         設定の値に置き換える
  {{#名前}}行      設定があるときだけ、その行を出す
  {{^名前}}行      設定がないときだけ、その行を出す
"""
import datetime
import hashlib
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHARED = ROOT / '_shared'
BODY = r'(?P<nl>\r?\n)(?P<body>.*?)(?P=indent)'
# HTML の目印（_shared/名前.html）と、CSS の目印（_shared/名前.css）
MARKS = [
    ('html', '<!--', '-->', re.compile(
        r'(?P<indent>[ \t]*)<!-- shared:(?P<name>[\w-]+)(?P<opts>[^>]*?)-->' + BODY + r'<!-- /shared:(?P=name) -->', re.S)),
    ('css', '/*', '*/', re.compile(
        r'(?P<indent>[ \t]*)/\* shared:(?P<name>[\w-]+)(?P<opts>[^*]*?)\*/' + BODY + r'/\* /shared:(?P=name) \*/', re.S)),
]
OPT = re.compile(r'(\w+)(?:="([^"]*)")?')
COND = re.compile(r'^\{\{([#^])(\w+)\}\}')


def render(name, ext, opts, indent, nl):
    path = SHARED / f'{name}.{ext}'
    if not path.exists():
        raise SystemExit(f'テンプレートがありません: {path}')
    out = []
    for line in path.read_text(encoding='utf-8').replace('\r\n', '\n').splitlines():
        m = COND.match(line)
        if m:
            on = bool(opts.get(m.group(2)))
            if on != (m.group(1) == '#'):
                continue
            line = line[m.end():]
        line = re.sub(r'\{\{(\w+)\}\}', lambda k: opts.get(k.group(1), ''), line)
        out.append(indent + line if line else line)
    return nl.join(out) + nl


def esc(t):
    return html.escape(str(t), quote=False)


def attr(t):
    return html.escape(str(t), quote=True)


# 更新の種類（updates.json の kind → 画面に出す文字）
KINDS = {'new': '公開', 'add': '追加', 'change': '変更', 'fix': '修正'}
TEXT_MAX = 45   # 目安は40文字。これを超えたら止める
FEED_MAX = 20


def updates_data():
    """更新の一覧。ツールの名前と開く先は tools.json から取る"""
    data = json.loads((SHARED / 'tools.json').read_text(encoding='utf-8'))
    cards = {c['id']: c for s in data['sections'] for c in s['cards']}
    ups = json.loads((SHARED / 'updates.json').read_text(encoding='utf-8'))['updates']
    seen = set()
    for u in ups:
        if (u['date'], u['tool']) in seen:
            raise SystemExit(f'updates.json：同じツールの同じ日の更新は1件にまとめてください: {u["date"]} {u["tool"]}')
        seen.add((u['date'], u['tool']))
        if len(u['text']) > TEXT_MAX:
            raise SystemExit(f'updates.json の text が長すぎます（{len(u["text"])}文字。40文字くらいまで）: {u["text"]}')
        if u['date'] > datetime.date.today().isoformat():
            raise SystemExit(f'updates.json の date が先の日付です（公開した日を書いてください）: {u["date"]} {u["tool"]}')
        if u['tool'] not in cards:
            raise SystemExit(f'updates.json の tool が tools.json にありません: {u["tool"]}')
        if u['kind'] not in KINDS or not re.fullmatch(r'\d{4}-\d\d-\d\d', u['date']):
            raise SystemExit(f'updates.json の kind か date が正しくありません: {u}')
        c = cards[u['tool']]
        u['name'] = c['name']
        # ページのないものは、サイトの中の解説ページ → 外のページの順に開く
        links = c.get('links', [])
        u['href'] = c.get('href') or next((l['href'] for l in links if not l.get('external')), links[0]['href'] if links else '')
    if [u['date'] for u in ups] != sorted((u['date'] for u in ups), reverse=True):
        raise SystemExit('updates.json は新しい日付が上になるように並べてください')
    return ups


def updates_items(ups, root):
    out = ['<ul class="updates-list">']
    for u in ups:
        _, m, d = u['date'].split('-')
        href = u['href'] if u['href'].startswith('http') else root + u['href']
        kind = f'<span class="updates-kind{" is-new" if u["kind"] == "new" else ""}">{KINDS[u["kind"]]}</span>'
        out.append(f'  <li><a href="{attr(href)}"><time datetime="{u["date"]}">{int(m)}/{int(d)}</time>{kind}'
                   f'<span><b>{esc(u["name"])}</b><span class="updates-text">{esc(u["text"])}</span></span></a></li>')
    return out + ['</ul>']


def updates_all(opts):
    """updates/index.html の中身（月ごと）"""
    months = {}
    for u in updates_data():
        months.setdefault(u['date'][:7], []).append(u)
    out = []
    for ym, ups in months.items():
        y, m = ym.split('-')
        out += [f'<h2 class="updates-month">{y}年{int(m)}月</h2>', '<div class="updates-box">']
        out += ['  ' + x for x in updates_items(ups, opts.get('root', ''))] + ['</div>']
    return out


def tools_list(opts):
    """トップページのツール一覧を _shared/tools.json から作る（行のリストで返す）"""
    data = json.loads((SHARED / 'tools.json').read_text(encoding='utf-8'))
    secs = data['sections']
    out = ['<!-- 見出しへ飛ぶ -->', '<nav class="jump-nav" aria-label="このページの見出し">']
    out += [f'  <a href="#{s["id"]}">{esc(s["title"])}</a>' for s in secs]
    out.append('</nav>')
    out += ['', '<!-- 最近の更新（_shared/updates.json の先頭の5件） -->',
            '<section class="updates-box" id="updates" aria-labelledby="updates-title">',
            '  <div class="updates-head"><h2 id="updates-title">最近の更新</h2><a class="updates-more" href="updates/">すべての更新 →</a></div>']
    out += ['  ' + x for x in updates_items(updates_data()[:5], '')] + ['</section>']
    for s in secs:
        out.append('')
        if s.get('alias'):
            out += [f'<!-- {s.get("aliasNote", "")} -->', f'<span id="{s["alias"]}"></span>']
        out += [f'<h2 class="section-title" id="{s["id"]}">{esc(s["title"])}<small>{esc(s["en"])}</small></h2>', '', '<div class="tool-list">']
        for c in s['cards']:
            tags = ''
            if c.get('obs'):
                tags += f'<span class="pc-tag obs-tag">OBS{esc(c["obs"])}</span>'
            if c.get('pc'):
                tags += '<span class="pc-tag">PC向け</span>'
            if tags:
                tags = f'<span class="tag-set">{tags}</span>'   # 2つのタグが別の行に分かれないように
            head, tail = (f'<a class="tool-card" href="{attr(c["href"])}">', '</a>') if c.get('href') else ('<div class="tool-card">', '</div>')
            out += ['', f'  <!-- {c["id"]} -->', f'  {head}',
                    '    <div class="tool-head">',
                    '      <div class="tool-icon">',
                    '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">']
            out += [f'          {x}' for x in c['icon']]
            out += ['        </svg>', '      </div>', '      <div>',
                    f'        <div class="tool-tag">{esc(c["tag"])}{tags}</div>',
                    f'        <div class="tool-name">{esc(c["name"])}</div>',
                    '      </div>',
                    f'      <span class="kind-badge">{esc(c["kind"])}</span>',
                    '    </div>',
                    f'    <div class="tool-desc">{esc(c["desc"])}</div>',
                    '    <div class="card-actions">']
            if c.get('href'):
                out.append(f'      <span class="btn btn-primary">{esc(c.get("open", "ツールを開く →"))}</span>')
            for i, l in enumerate(c.get('links', [])):
                ext = ' target="_blank" rel="noopener"' if l.get('external') else ''
                out.append(f'      <a class="btn {"btn-primary" if i == 0 else "btn-secondary"}" href="{attr(l["href"])}"{ext}>{esc(l["label"])}</a>')
            out += ['    </div>', f'  {tail}']
        out += ['', '</div>']
    return out


def toolmenu_lines(root, rel):
    """ヘッダーの「ツール一覧 ▾」で開く大きなメニュー（_shared/tools.json から）。
    今のページ（rel の1つ目のフォルダ）のツールを光らせる。外のサイトにしかないものは新しいタブで開く"""
    data = json.loads((SHARED / 'tools.json').read_text(encoding='utf-8'))
    here = rel.parts[0] if rel is not None and len(rel.parts) > 1 else ''
    out = ['<div class="toolmenu" id="toolmenu" role="dialog" aria-modal="true" aria-label="ツールの一覧" hidden>',
           '  <div class="toolmenu-box">',
           '    <div class="toolmenu-head">',
           '      <input type="search" class="toolmenu-q" placeholder="ツールを探す（例：qr、歌、画像、OBS）" aria-label="ツールを探す" autocomplete="off">',
           f'      <a class="toolmenu-top" href="{attr(root or "./")}" title="どんまうんど Tools のトップ（ツールの一覧）"><img src="{attr(root)}image/logo.webp?v=20260929" alt="どんまうんど" width="720" height="182"><span>Tools</span></a>',
           '      <button type="button" class="toolmenu-close" aria-label="閉じる">×</button>',
           '    </div>',
           '    <div class="toolmenu-body">']
    for s in data['sections']:
        out += ['      <section class="toolmenu-sec">', f'        <h2>{esc(s["title"])}</h2>', '        <div class="toolmenu-grid">']
        for c in s['cards']:
            link = c.get('href')
            ext = False
            if not link:
                inner = [l for l in c.get('links', []) if not l.get('external')]
                link, ext = (inner[0]['href'], False) if inner else ((c.get('links') or [{}])[0].get('href'), True)
            if not link:
                continue
            href = link if ext else root + link
            on = not ext and here and link.split('/')[0] == here
            q = ' '.join([c['name'], c.get('tag', ''), c.get('kind', ''), c.get('desc', '')])
            extra = (' aria-current="page"' if on else '') + (' target="_blank" rel="noopener"' if ext else '')
            out += [f'          <a class="toolmenu-item{" on" if on else ""}" href="{attr(href)}" data-q="{attr(q)}" title="{attr(c.get("tag", ""))}"{extra}>',
                    '            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ''.join(c['icon']) + '</svg>',
                    f'            <span><b>{esc(c["name"])}{" ↗" if ext else ""}</b><small>{esc(c.get("tag", ""))}</small></span>',
                    '          </a>']
        out += ['        </div>', '      </section>']
    site = [('https://donnma.com/blog/', 'ブログ'), ('https://donnma.com/profile/', 'プロフィール'),
            ('https://donnma.com/link/', 'リンク'), ('https://donnma.com/form/', 'お問い合わせ'),
            ('https://donnma.booth.pm/', 'BOOTH'), ('https://twitter.com/donnma777', 'X（@donnma777）')]
    out += ['      <p class="toolmenu-none" hidden>見つかりませんでした</p>',
            '    </div>',
            '    <nav class="toolmenu-foot" aria-label="どんまうんど（donnma.com）">',
            f'      <a class="toolmenu-foot-top" href="https://donnma.com/" target="_blank" rel="noopener"><img src="{attr(root)}image/logo.webp?v=20260929" alt="どんまうんど" width="720" height="182"><span>TOP ↗</span></a>']
    out += [f'      <a href="{attr(u)}" target="_blank" rel="noopener">{esc(t)} ↗</a>' for u, t in site]
    cur = ' aria-current="page"' if here == 'updates' else ''
    out.append(f'      <a class="toolmenu-foot-updates" href="{attr(root)}updates/"{cur}>更新履歴</a>')
    out += ['    </nav>',
            '  </div>',
            '</div>',
            '<script>',
            '  (() => {',
            "    // ファイルを落とす場所でないところに落としても、ブラウザがそのファイルを開いて作業が消えないように。",
            "    // ツールの落とし場所が先に受け取れるよう、読み込みが終わってから（ツールの後に）つける。受け取られなかったときだけ「落とせない」にする",
            "    const hasFiles = e => [...((e.dataTransfer && e.dataTransfer.types) || [])].includes('Files');",
            "    const free = e => hasFiles(e) && !e.defaultPrevented && !(e.target && e.target.closest && e.target.closest('input[type=file]'));",
            "    addEventListener('load', () => {",
            "      addEventListener('dragover', e => { if (free(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'none'; } });",
            "      addEventListener('drop', e => { if (free(e)) e.preventDefault(); });",
            "    });",
            "    const m = document.getElementById('toolmenu');",
            "    const btns = () => document.querySelectorAll('.topnav-menu, [data-toolmenu]');",
            "    if (!m) return;",
            "    const q = m.querySelector('.toolmenu-q'), none = m.querySelector('.toolmenu-none');",
            r"    const kana = t => t.toLowerCase().replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));",
            "    const filter = () => {",
            r"      const w = kana(q.value.trim()).split(/\s+/).filter(Boolean);",
            "      let any = false;",
            "      for (const sec of m.querySelectorAll('.toolmenu-sec')) {",
            "        let n = 0;",
            "        for (const a of sec.querySelectorAll('.toolmenu-item')) { const hit = w.every(x => kana(a.dataset.q).includes(x)); a.hidden = !hit; if (hit) n++; }",
            "        sec.hidden = !n; any = any || n > 0;",
            "      }",
            "      none.hidden = any;",
            "    };",
            "    // 画面の上か下に広告（アンカー広告）が出ているときは、そのぶんメニューをずらす（広告はいちばん手前に出るので）",
            "    let adTimer = 0;",
            "    const fitAds = () => {",
            "      m.style.paddingTop = ''; m.style.paddingBottom = '';",
            "      const cs = getComputedStyle(m), pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;",
            "      let top = 0, bot = 0;",
            "      for (const a of document.querySelectorAll('ins.adsbygoogle')) {",
            "        const s = getComputedStyle(a);",
            "        if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden') continue;",
            "        const r = a.getBoundingClientRect();",
            "        if (r.height < 20 || r.width < 100) continue;",
            "        if (r.top <= 8) top = Math.max(top, r.bottom); else if (r.bottom >= innerHeight - 8) bot = Math.max(bot, innerHeight - r.top);",
            "      }",
            "      if (top) m.style.paddingTop = Math.max(pt, top + 8) + 'px';",
            "      if (bot) m.style.paddingBottom = Math.max(pb, bot + 8) + 'px';",
            "    };",
            "    const open = () => { m.hidden = false; document.documentElement.classList.add('toolmenu-open'); btns().forEach(b => b.setAttribute('aria-expanded', 'true')); q.value = ''; filter(); fitAds(); clearInterval(adTimer); adTimer = setInterval(fitAds, 600); q.focus(); };",
            "    const close = () => { m.hidden = true; clearInterval(adTimer); document.documentElement.classList.remove('toolmenu-open'); btns().forEach(b => b.setAttribute('aria-expanded', 'false')); };",
            "    // 「ツール一覧 ▾」と左上のロゴ（どんまうんど Tools）で開く。トップへは、メニューの「トップの一覧へ」から",
            "    document.addEventListener('click', e => { const b = e.target.closest('.topnav-menu, [data-toolmenu], a.topnav-brand'); if (!b) return; e.preventDefault(); (m.hidden ? open() : close()); });",
            "    m.addEventListener('click', e => { if (e.target === m || e.target.closest('.toolmenu-close')) close(); });",
            "    q.addEventListener('input', filter);",
            "    q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = m.querySelector('.toolmenu-item:not([hidden])'); if (a) a.click(); } });",
            "    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { e.stopPropagation(); close(); } }, true);",
            "    // ロゴがメニューを開くボタンだと分かるように",
            "    document.querySelectorAll('a.topnav-brand').forEach(a => { a.setAttribute('aria-haspopup', 'dialog'); a.setAttribute('aria-controls', 'toolmenu'); a.title = 'ツールの一覧を開く'; });",
            "    window.openToolMenu = open;",
            '  })();',
            '</script>']
    return out


# 一覧（tools.json）にないページのパンくず。フォルダ → [(名前, リンク), …]。リンクはサイトのトップから。最後が今のページ
CRUMBS = {
    'terms': [('利用規約・プライバシー', 'terms/')],
    'updates': [('更新履歴', 'updates/')],
    'discord-post-notify': [('WordPress プラグイン', '#wordpress'), ('Discord Post Notify', 'discord-post-notify/')],
}
# ツールの中のページ（親のパンくずの後ろに足す）
CRUMBS_SUB = {'hum-midi/guide': ('説明書', 'hum-midi/guide/')}


def crumbs(rel):
    """どんまうんど › Tools › 分類 › 今のページ。(名前, リンク) の並び。リンクはサイトのトップから"""
    if rel is None or len(rel.parts) < 2:
        return []
    here, folder = rel.parts[0], rel.parent.as_posix()
    way = CRUMBS.get(here)
    if not way:
        data = json.loads((SHARED / 'tools.json').read_text(encoding='utf-8'))
        for s in data['sections']:
            for c in s['cards']:
                links = [c['href']] if c.get('href') else [l['href'] for l in c.get('links', []) if not l.get('external')]
                if any(l.split('/')[0] == here for l in links):
                    way = way or [(s['title'], '#' + s['id']), (c['name'], here + '/')]
    if not way:
        raise SystemExit(f'パンくずの行き先が分かりません（tools.json か build.py の CRUMBS に足す）: {rel.as_posix()}')
    if folder != here:
        if folder not in CRUMBS_SUB:
            raise SystemExit(f'パンくずの名前がありません（build.py の CRUMBS_SUB に足す）: {rel.as_posix()}')
        way = way + [CRUMBS_SUB[folder]]
    return [('Tools', '')] + way


def crumbs_lines(root, rel, ld):
    """ヘッダーに出すパンくず。ld のときは、検索結果用の構造化データも出す（自前で書いてあるページは二重にしない）"""
    way = crumbs(rel)
    if not way:
        return []
    li = ['<li><a href="https://donnma.com/">どんまうんど</a></li>']
    li += [f'<li><a href="{attr((root + u) or "./")}">{esc(n)}</a></li>' for n, u in way[:-1]]
    li += [f'<li><span aria-current="page">{esc(way[-1][0])}</span></li>']
    out = ['<nav class="crumbs" aria-label="パンくずリスト">', '  <ol>'] + ['    ' + x for x in li] + ['  </ol>', '</nav>']
    if ld:
        items = [{'@type': 'ListItem', 'position': i, 'name': 'どんまうんど-Tools' if i == 1 else n, 'item': 'https://donnma.com/tool/' + u}
                 for i, (n, u) in enumerate(way, 1)]
        out += ['<script type="application/ld+json">',
                json.dumps({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': items}, ensure_ascii=False),
                '</script>']
    return out


# テンプレートのファイルではなく、プログラムで中身を作る目印
GENERATORS = {'tools': tools_list, 'updates': updates_all}


def build(text, rel=None):
    # パンくずの構造化データを自前で書いてあるページ（解説ページなど）
    ld = '"BreadcrumbList"' not in MARKS[0][3].sub('', text)
    for ext, start, end, mark in MARKS:
        def repl(m):
            # 値のない設定（back など）は '1' にする
            opts = {o.group(1): '1' if o.group(2) is None else o.group(2) for o in OPT.finditer(m.group('opts'))}
            if m.group('name') == 'to-top':
                opts.setdefault('label', '上に戻る')
            ind, name = m.group('indent'), m.group('name')
            head = f"{ind}{start} shared:{name}{m.group('opts')}{end}{m.group('nl')}"
            if name in GENERATORS:
                nl = m.group('nl')
                body = nl.join(ind + x if x else x for x in GENERATORS[name](opts)) + nl
            else:
                body = render(name, ext, opts, ind, m.group('nl'))
                # トップ以外のヘッダーには、パンくずと、開くメニューも足す
                if name == 'header' and ext == 'html' and opts.get('back'):
                    nl = m.group('nl')
                    root = opts.get('root', '')
                    body += nl.join(ind + x if x else x for x in crumbs_lines(root, rel, ld) + toolmenu_lines(root, rel)) + nl
            return f"{head}{body}{ind}{start} /shared:{name} {end}"
        text = mark.sub(repl, text)
    return text


def feed(check):
    """更新履歴の RSS（updates/feed.xml）。時刻は一律で日本時間の 18:00。直すところがあれば、そのファイル名を返す"""
    def when(d):
        d = datetime.date.fromisoformat(d)   # 曜日と月は、パソコンの言語に関係なく英語で書く
        return f'{"Mon Tue Wed Thu Fri Sat Sun".split()[d.weekday()]}, {d.day:02} {"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()[d.month - 1]} {d.year} 18:00:00 +0900'
    ups = updates_data()[:FEED_MAX]
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">', '<channel>',
           '  <title>どんまうんど Tools の更新履歴</title>', f'  <link>{SITE}updates/</link>',
           '  <description>新しく公開したツールと、追加した機能のお知らせ</description>', '  <language>ja</language>',
           f'  <atom:link href="{SITE}updates/feed.xml" rel="self" type="application/rss+xml"/>',
           f'  <lastBuildDate>{when(ups[0]["date"])}</lastBuildDate>']
    for u in ups:
        link = u['href'] if u['href'].startswith('http') else SITE + u['href']
        # guid が変わるとリーダーにもう一度届くので、日付とツールの id だけで作る
        out += ['  <item>', f'    <title>【{KINDS[u["kind"]]}】{esc(u["name"])}：{esc(u["text"])}</title>', f'    <link>{esc(link)}</link>',
                f'    <guid isPermaLink="false">donnma-tools:{u["date"]}:{esc(u["tool"])}</guid>', f'    <pubDate>{when(u["date"])}</pubDate>',
                f'    <description>{esc(u["text"])}</description>', '  </item>']
    text = '\n'.join(out + ['</channel>', '</rss>']) + '\n'
    path = ROOT / 'updates' / 'feed.xml'
    if path.exists() and path.read_text(encoding='utf-8') == text:
        return []
    if not check:
        path.write_text(text, encoding='utf-8')
    return ['updates/feed.xml']


SITE = 'https://donnma.com/tool/'
LASTMOD = SHARED / 'lastmod.json'


def page_hash(text):
    """ページの文章だけの控え（タイトル・説明文・本文）。共通部分・CSS・スクリプト・コメントは入れない"""
    text = MARKS[0][3].sub(lambda m: m.group(0) if m.group('name') in GENERATORS else '', text)
    desc = re.search(r'<meta name="description" content="([^"]*)"', text)
    text = re.sub(r'<(script|style|svg)\b.*?</\1>|<!--.*?-->', ' ', text, flags=re.S)
    text = re.sub(r'<[^>]+>', ' ', text)
    words = html.unescape((desc.group(1) if desc else '') + ' ' + text).split()
    return hashlib.sha256(''.join(words).encode('utf-8')).hexdigest()[:16]


def sitemap(check):
    """sitemap.xml の <lastmod> を直す。直すところがあれば、そのファイル名を返す"""
    path = ROOT / 'sitemap.xml'
    with open(path, encoding='utf-8', newline='') as f:
        text = f.read()
    old = json.loads(LASTMOD.read_text(encoding='utf-8')) if LASTMOD.exists() else {}
    today = datetime.date.today().isoformat()
    ups = {}
    for u in updates_data():
        ups.setdefault(u['href'], u['date'])   # 新しい順なので、最初のものがいちばん新しい
    new = {}

    def repl(m):
        rel = m.group('url')[len(SITE):]
        page = ROOT / rel / 'index.html'
        if not m.group('url').startswith(SITE) or not page.exists():
            raise SystemExit(f'sitemap.xml のページがありません: {m.group("url")}')
        h = page_hash(page.read_text(encoding='utf-8'))
        o = old.get(rel)
        new[rel] = o if o and o['hash'] == h else {'hash': h, 'date': today}
        date = max(new[rel]['date'], ups.get(rel, ''))
        return f"{m.group('ind')}<loc>{m.group('url')}</loc>{m.group('nl')}{m.group('ind')}<lastmod>{date}</lastmod>"

    out = re.sub(r'(?P<ind>[ \t]*)<loc>(?P<url>[^<]+)</loc>(?=(?P<nl>\r?\n))(?:\r?\n[ \t]*<lastmod>[^<]*</lastmod>)?', repl, text)
    if out == text and new == old:
        return []
    if not check:
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(out)
        rows = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in new.items())
        LASTMOD.write_text('{\n' + rows + '\n}\n', encoding='utf-8')
    return ['sitemap.xml']


def main():
    # Windows のコンソールでも日本語が化けないように
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    check = '--check' in sys.argv[1:]
    stale = []
    for path in sorted(ROOT.rglob('*.html')):
        rel = path.relative_to(ROOT)
        if rel.parts[0] in ('.git', '_shared'):
            continue
        with open(path, encoding='utf-8', newline='') as f:
            text = f.read()
        if 'shared:' not in text:
            continue
        new = build(text, rel)
        if new == text:
            continue
        stale.append(rel.as_posix())
        if not check:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(new)
    stale += feed(check) + sitemap(check)
    if check:
        for p in stale:
            print(f'書き換えが要ります: {p}')
        sys.exit(1 if stale else 0)
    print(f'{len(stale)} ファイルを書き換えました' + (': ' + ', '.join(stale) if stale else ''))


if __name__ == '__main__':
    main()
