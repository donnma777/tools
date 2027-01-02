# どんまうんど-Tools

配信者向けのツールやアセットを無料公開しているリポジトリです。

- サイト: https://donnma.com/tool/
- 公式サイト: https://donnma.com/
- BOOTH: https://donnma.booth.pm/

---

## 利用規約

使うこと・自分で使うための編集はできますが、プログラムやオーバーレイのファイルそのものの二次配布・公開（編集したものも含む）はできません。特に配信オーバーレイ。ツールで作った画像（サムネイルなど）は、自由に配ったり公開したりできます。配布・公開したいときは、先に許可を取ってください。

詳しくは [利用規約](https://donnma.com/tool/terms/)（[LICENSE](LICENSE)）を見てください。

---

## ツール一覧

使い方・しくみ・開発メモは、各フォルダの README にあります。

| ツール | フォルダ | 内容 |
|--------|----------|------|
| 配信オーバーレイ | [overlay/](overlay/README.md) | OBSのブラウザソースで使うオーバーレイのテーマ集（1920×1080） |
| チャットCSSジェネレーター | [chat-css-generator/](chat-css-generator/README.md) | YouTube / Twitch のチャット欄の見た目をOBSのカスタムCSSで作る |
| 登録者数カウンター・目標ゲージ | [youtube-subscribers/](youtube-subscribers/README.md) | YouTubeの登録者数と目標ゲージをOBSに表示する |
| 時計・経過時間 | [clock/](clock/README.md) | OBS のブラウザソースで使う時計・もう1つの時刻・配信／録画の経過時間（設定は URL に入れる） |
| 配信スケジュールメーカー | [schedule/](schedule/README.md) | 1週間・1か月・週の時間割・1日の進行表から、スケジュール画像を作る（PNG）。OBS のブラウザソースに入れると今日の予定や今の枠を目立たせる（設定は URL） |
| 配信パネルメーカー | [panel/](panel/README.md) | 表・チェックリスト・カウンター・タイマー・テロップ・メモ・効果音つきの演出を作って OBS に出す。OBS のドックやホットキー（Lua スクリプト）で書き換えると、そのまま画面に出る |
| YouTube チャプターメーカー | [chapter/](chapter/README.md) | タイムスタンプを貼って、概要欄のチャプターに整える。YouTube の条件を確かめて直す・動画を見ながら区切る・時刻をずらす |
| 配信専用素材集 | [materials/](materials/README.md) | VTube Studio・OBS 用の透明 PNG（ひつじ・鬼の角・鬼のお面・パーティー帽・サングラス）。1枚ずつと ZIP |
| トーナメント表メーカー | [tournament/](tournament/README.md) | 大会のトーナメント表・試合テロップ・選曲をOBSや画像で使う |
| スコアアタック集計 | [ranking/](ranking/README.md) | 予選の点数・タイムから順位を出す（合計・曲ごとの順位の合計・理論値比、本戦ライン）。OBS では点数を入れるたびに変わる順位表 |
| ルーレット | [roulette/](roulette/README.md) | OBSのドックやChromeから回せるルーレット |
| あみだくじ | [amida/](amida/README.md) | 横線を足したり1人ずつ開けたりできるあみだくじ。OBSにも出せる |
| チーム分けメーカー | [team/](team/README.md) | 名前を貼るだけでランダムにチーム分け。★で散らす・= で同じチーム。OBSにも出せる |
| ビンゴカードメーカー | [bingo/](bingo/README.md) | 数字・言葉のビンゴカードを作り、印刷・スマホの URL で配る。抽選は OBS・大きく表示にも出せて、当たりはカードの番号で確かめる |
| サムネイルメーカー | [thumbnail/](thumbnail/README.md) | アイキャッチ・サムネイル・SNS共有画像を作る（スタンプ：集中線・吹き出し・絵文字など） |
| 背景透過ツール | [bg-remove/](bg-remove/README.md) | 画像の背景を色で抜いて透明にする |
| かんたん画像編集 | [image-edit/](image-edit/README.md) | モザイク・ぼかし・塗りつぶし・切り抜き（丸・角丸・ハート）・回転・大きさ・枠・並べる・明るさ・色・虫眼鏡・スポットライト・文字・図形・ペン・消しゴム・スタンプ（顔かくし・吹き出し・飾り・マイスタンプ）・画像を重ねる・背景の色・シルエット、エモート・スタンプの大きさで書き出し（送信しない） |
| かんたん動画編集 | [video-edit/](video-edit/README.md) | 配信の切り抜き：切る・縦動画・貼り付け字幕・VOICEVOX・画像と PSD・BGM・容量に合わせた MP4（Mediabunny を同梱。送信しない） |
| GIFアニメメーカー | [gif/](gif/README.md) | 画像を並べたり動画から切り出したりして GIF アニメを作る。Discord 絵文字・Twitch エモートなどの大きさ・容量に自動で合わせる（自前の GIF 書き出し `gif/gif-enc.js`。送信しない） |
| 名刺メーカー | [meishi/](meishi/README.md) | 名前・SNS・QRコードの名刺を作り、A4・10面 PDF や印刷所向けの PDF・PNG で保存（`qr/qr-core.js` を使う） |
| PSD レイヤー書き出し | [psd/](psd/README.md) | PSD を開いて、レイヤーの表示を切り替えたり、レイヤー・フォルダを PNG／ZIP で書き出したりする（ag-psd を使う） |
| カラーパレットメーカー | [palette/](palette/README.md) | 画像から色を取り出す・配色を作る・濃淡・コントラスト・色の見え方・CSS／PNG／共有 URL で書き出す |
| ファビコンメーカー | [favicon/](favicon/README.md) | 画像・文字・絵文字から favicon.ico・スマホのアイコン・site.webmanifest・head のコードをまとめて作る（送信しない） |
| 画像の圧縮・変換 | [image-compress/](image-compress/README.md) | 画像を軽く・JPEG/PNG/WebP に変換する（まとめて・○KB 以下・見比べ・ZIP。送信しない） |
| .htaccess メーカー | [htaccess/](htaccess/README.md) | https・www の統一、リダイレクト、キャッシュ・圧縮、ファイルを守る・IP 制限・Basic 認証の .htaccess を作る。転送の試し（計算） |
| OGPチェッカー | [ogp-checker/](ogp-checker/README.md) | URL を入れて、SNS に貼ったときの見え方と OGP の問題を調べる。タグを作る・転送とヘッダーの確認（調べ役は `api/ogp.php`・`api/redirects.php`） |
| robots.txt チェッカー | [robots-checker/](robots-checker/README.md) | Google・AI・X・AdSense などがページを読めるかを robots.txt から判定。サイトマップの確認・sitemap.xml を作る（調べ役は `api/robots.php`・`api/sitemap.php`） |
| マークダウンメーカー | [markdown/](markdown/README.md) | Markdown を書きながら見た目を確かめる。ボタンで入力・表づくり・貼り付けて変換・.md／HTML で保存（marked・DOMPurify・Turndown を使う） |
| テキスト比較（diff） | [diff/](diff/README.md) | 2つの文章の違いを行と文字で色分け（並べて・まとめて、空白・全角半角・大文字小文字・空の行を無視、差分のコピー） |
| フォルダツリーメーカー | [tree/](tree/README.md) | 字下げの一覧やフォルダから `├──` のツリーを作る（線の形8種・並べ方・コメントそろえ・.gitignore に従う読み込み・Markdown 用コピー・PNG） |
| QRコードメーカー | [qr/](qr/README.md) | URL・Wi-Fi・連絡先などのQRコードを、形・色・ロゴを変えて作る（期限なし）。画像からの読み取りも |
| 鼻歌 MIDI 変換 | [hum-midi/](hum-midi/README.md) | マイクの鼻歌・楽器や音声ファイルから音の高さを読み取って MIDI（.mid）にする（メトロノーム録音・ピアノロールで手直し・クオンタイズ・スケール補正・複数トラックと音色・ドラム（口ドラムの読み取り）・キーボード／MIDI キーボード／文字で入力・.mid の読み込み・コード伴奏・ハモリ・歌詞と合成の歌声・楽譜（MusicXML）・.wav 保存） |
| 履歴書メーカー | [rirekisho/](rirekisho/README.md) | 履歴書（厚労省・転職用・アルバイト用・学生用・JIS 風）・職務経歴書・エンジニアのスキルシート（A4 縦・横）を作り、PDF・Excel で保存（スプレッドシートにも貼れる）。AI に貼るプロンプトと答えの反映・記録（CSV）・見本・証明写真（L判に並べて印刷）つき |
| 共通の部品 | [common/](common/README.md) | ページ内の確認・お知らせ（`ask.js`）、おそろいのオーバーレイへのリンク（`overlay-link.js`。テーマを足したら1行足す） |

---

## 開発の共通ルール

- **`?v=` を上げる**：本番サーバーは画像・JS を長期間キャッシュします。JS を変更したら、読み込んでいる HTML の `?v=` を必ず上げてください（上げないと古い JS が配信されて動かなくなります）。どの HTML を直すかは各 README の「開発メモ」にあります。
- **`chat-css-generator/chat-core.js` は共有部品**：フォント一覧・文字効果をチャットCSS・登録者数・トーナメント表・ルーレット・あみだくじ・サムネイルが使っています。
- **`confirm()` / `alert()` を使わない**：OBSのドックでは出ないことがあるので、`common/ask.js` を使います。
- **オーバーレイの共通部分は直接編集しない**：live-tool-local の `overlay/_shared/` から `build.py` で流し込んでいます。
- **ヘッダー・フッターは `_shared/` で直す**：各ページの `<!-- shared:header -->`・`<!-- shared:footer -->` の間は `_shared/header.html`・`_shared/footer.html` から、`<style>` の中の `/* shared:header-footer */` の間は `_shared/header-footer.css` から流し込んでいます（全ページ同じ見た目）。直したら `python _shared/build.py` を実行してください（`--check` で書き換えが要るページだけを確認できます）。新しいページにも、ほかのページと同じ目印を置いてから実行します。目印に書ける設定は `_shared/build.py` の先頭にあります。
- **作業するページの見出しは細い帯**：`<header class="app-title">`（タイトル・ひとこと。スマホでは説明を折り返して全部出す）。CSS は `_shared/apptitle.css` を `/* shared:apptitle */` の目印に流し込みます。大きな見出し（`.hero`）はトップページと、さっと使う・読むページだけに残しています。
- **ヘッダーのロゴ（どんまうんど Tools ▾）で大きなメニュー**：`back` のあるヘッダーには、`build.py` が `tools.json` からメニュー（見出しごとのツール・検索の欄・今のページを光らせる）と、開閉の小さなスクリプトを足します。ツールを足したら `build.py` を実行すれば、全ページのメニューにも入ります。（Tools のトップへはメニューの「どんまうんど Tools」から）。ページの中のボタンに `data-toolmenu` を付けると、そこからも開けます。
- **トップページのツール一覧は `_shared/tools.json` で直す**：`index.html` の `<!-- shared:tools -->` の間（見出しへ飛ぶリンク・見出し・カード）は、`tools.json` から `build.py` で書き出しています。ツールを足すときは `tools.json` にカードを1つ足して `python _shared/build.py` を実行します。札（OBS専用・OBS対応・PC向け）も `tools.json` の `obs`・`pc` で付けます。書き方は `_shared/build.py` の先頭にあります。

---

## 公開・デプロイ

`main` ブランチに push すると、GitHub Actions（`.github/workflows/deploy.yml`）が次の2か所へ自動で公開します。

| 公開先 | URL | 検索エンジン | 中身 |
|--------|-----|--------------|------|
| 本番（Xserver） | https://donnma.com/tool/ | インデックスさせる | `main` をそのまま rsync |
| GitHub Pages | https://tools.donnma.com/ | `noindex` | `gh-pages` ブランチ |

- `gh-pages` ブランチは自動生成です。直接編集せず、`main` を更新してください（push のたびに上書きされます）。
- GitHub Pages 用のコピーは、すべての HTML の `<head>` に `<meta name="robots" content="noindex">` を自動で追加しています。検索結果には本番（donnma.com）だけが出るようにするためです。
- 本番・GitHub Pages とも、`.git/`・`.github/`・`_shared/`・`CNAME`（本番のみ。GitHub Pages 専用）と、すべての階層の `README.md` を除外しています。
- 本番への rsync は `--delete` 付きです。リポジトリから削除・移動したファイルは、サーバーからも自動で消えます。
- Xserver に SSH でつながらないときは、1分ほどで別の GitHub のサーバーに交代します（`deploy` → `deploy2` → `deploy3`）。3台ともだめなときだけ失敗になります。
- サーバーに手動で置いたファイル（`overlay/donnma/`）は、`deploy.yml` の `--filter='P ...'` で削除対象から外しています。サーバーに直接ファイルを置くときは、ここに追記してください。追記しないと、次のデプロイで消えます。
- 新しいページを追加したら `sitemap.xml` にも追記してください（`robots.txt` から参照しています）。 更新日（`<lastmod>`）は `python _shared/build.py` が入れるので、書かなくて大丈夫です（文章が変わった日か `updates.json` の日付。控えは `_shared/lastmod.json`）。
- ツールの公開や機能の追加をしたら、`_shared/updates.json` の先頭に1行足して `python _shared/build.py` を実行してください（トップの「最近の更新」・`updates/`・RSS の `updates/feed.xml` に出ます）。

### 更新履歴に載せるもの

| 内容 | 載せる？ | `kind` |
|------|---------|--------|
| 新しいツール・テーマ・アプリの公開 | 載せる | `new`（公開） |
| 使う人が「できることが増えた」と分かる機能 | 載せる | `add`（追加） |
| 使い方が変わる変更、機能の終了 | 載せる | `change`（変更） |
| 使えないほどの大きな不具合の修正 | 載せる | `fix`（修正） |
| 小さな不具合、見た目の調整、文章の直し、内部の作り・SEO | 載せない | - |

- 1行・40文字くらいまでで、「何ができるようになったか」を使う人の言葉で書く。
- 同じツールの同じ日の更新は1件にまとめる。
- 本番に公開した日の日付で書く。公開前には載せない。
- 一度載せたものは、誤字の直し以外では書き換えない（`date` と `tool` を変えると、RSS でもう一度届く）。
- RSS は新しい20件。時刻は一律で 18:00（`build.py` が入れる）。

種類の間違い・45文字を超える文・同じ日の重複・先の日付・並び順は、`build.py` が止めます。

---

## 関連リポジトリ

### Smart Access Control

WordPressプラグイン。クローラー・User-Agent・IPアドレスを組み合わせてアクセスを精密に制御します。AIクローラーやスクレイピングツールの許可/拒否、AIへの画像非表示などに対応。

- 解説: https://donnma.com/public-app-smart-access-control-v4-0-0/
- GitHub: https://github.com/donnma777/smart-access-control

### 便利ツール拡張機能まとめ

Chrome拡張機能をまとめたリポジトリ。広告ブロック・強制ダークモード・スクリーンショットを単体または統合版で提供。

- GitHub: https://github.com/donnma777/feature-browser-benri-tools

### Authenticator Autofill

Chrome拡張機能。2段階認証のコード・ログイン情報・個人情報・カード・メモを端末内で暗号化して保存します。Google認証システムの移行QR、Chrome・Bitwardenのパスワードの取り込みと、ほかのアプリ向けの書き出しに対応。通信はしません。

- GitHub: https://github.com/donnma777/authenticator-autofill

---

© 2026 [donnma.com](https://donnma.com/)
