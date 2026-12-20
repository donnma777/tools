# robots.txt チェッカー

URL を入れると、そのサイトの robots.txt を読んで、Google・AI・X・AdSense などのクローラーがそのページを読めるかを判定するツールです。noindex（meta・X-Robots-Tag）やサイトマップに届くか、書き方の間違いも見ます。

| ファイル | 内容 |
|----------|------|
| `index.html` | 画面と判定（robots.txt を読む・どの行で決まるか） |
| `../api/robots.php` | 調べ役。robots.txt・ページ・サイトマップを取りに行って JSON で返す。判定はしない |
| `../api/sitemap.php` | 「サイトマップを確かめる」の調べ役。サイトマップを 5MB まで取ってきて（.gz はほどく）、中の同じホストの URL の頭 10 個に届くかも見る（中身は読まない）。2 回分に数える |
| `../api/_net.php` | 安全に取りに行く共通の部品（OGPチェッカーと同じ） |

## サイトマップ

- 確かめる（`showSitemap`）：XML は画面の `DOMParser` で読む（テキストの 1 行 1 URL も可）。urlset / sitemapindex・名前空間・50,000 個・URL の形・違うホスト・http と https のまざり・重なり・lastmod の形（W3C）と未来の日付・robots.txt で Googlebot に止められている URL（`judge`）・頭 10 個の返事（転送・4xx・X-Robots-Tag の noindex）。sitemapindex は一覧の「確かめる」で中のサイトマップを読む
- 作る（`#sm-maker`）：1 行 1 URL → 重なりをまとめて sitemap.xml（`&` などは逃がす、日本語は `URL` で % に）。lastmod は入れない・今日・日付。changefreq・priority は Google が使わないので出さない。入力は localStorage `donnma-robots-sitemap`

## 判定のしかた（`index.html` の `parse` / `judge`）

- RFC 9309 どおり：自分の名前の組（同じ名前の組はまとめる）→ なければ `*` の組。いちばん長く当てはまる行が勝ち、同じ長さなら Allow。`*` と行末の `$` が使える。`Disallow:` だけの行は「止めない」
- `User-agent: Googlebot/2.1` のような書き方は `/` より前だけを名前として見る
- `fallback`：Googlebot-Image と Applebot は、自分の組がなければ Googlebot の組を使う
- `ignoreStar`：AdSense（Mediapartners-Google）と AdsBot は `*` の組を見ない
- `ignores`：Discord は robots.txt を見ない
- パスは `encodeURI(decodeURI(…))` でそろえてから比べる（日本語と `%XX` を同じにする）
- robots.txt の返事が 4xx → 全部読める、5xx・つながらない → 全部読めない（Google の扱い）
- 「書き換えて試す」は、画面の中だけで判定し直す（サーバーの robots.txt は変えない）

クローラーを足すときは `BOTS` に1行足す。

## 開発メモ

- 判定を変えたら、`rb_test` と同じような例（長い行が勝つ・Allow が勝つ・`$`・名前の組・AdSense など）で確かめる。
- `robots.php` は `_net.php` の `ogp_start()`（CORS・回数の制限）を使うので、回数は OGPチェッカーと合わせて数える。
