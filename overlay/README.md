# 配信オーバーレイ (OBS Studio)

OBS Studio のブラウザソースで使える配信オーバーレイのテーマ集です。
解像度は 1920×1080 を想定しています。

| テーマ | フォルダ |
|--------|----------|
| GAMING | `gaming/` |
| CYBERPUNK VAPORWAVE | `cyberpunk-gaming/` |
| GAMING GIRLY NEON | `gaming_girly_neon/` |
| SWEET LOLITA ROSE | `sweet_lolita_rose/` |
| 和 WA | `wa/` |
| POP | `pop/` |
| CITY POP | `citypop/` |
| MINIMAL | `minimal/` |
| MINIMAL BLACK | `minimal-black/` |
| AURORA | `aurora/` |
| PIXEL | `pixel/` |
| COMIC | `comic/` |
| NOTE | `note/` |
| AQUA | `aqua/` |
| KISSA | `kissa/` |
| CHALK | `chalk/` |
| STATION | `station/` |
| CAMP | `camp/` |
| ARCANA | `arcana/` |
| KNIT | `knit/` |
| DESKTOP | `desktop/` |
| COSMO | `cosmo/` |
| MATSURI | `matsuri/` |
| ROYAL | `royal/` |
| NEWS | `news/` |
| SWEETS | `sweets/` |
| CRANE | `crane/` |
| DETECTIVE | `detective/` |
| STEAM | `steam/` |
| GARDEN | `garden/` |

各フォルダにオーバーレイ本体（`.html`）、待機画面（`waiting.html`）、説明書（`index.html` または `説明書.html`）、説明書に載せる紹介画像（`images/`）、ローカルプレビュー用の `サーバー起動.bat` が入っています。

## 使い方

1. お好みのテーマフォルダを選ぶ
2. OBS Studio の「ブラウザソース」でHTMLファイルを読み込む
3. 空いている場所をダブルクリックしてパーツを追加・編集する（HTMLファイル冒頭の `CONFIG` でも初期のテキスト・カラーを変えられます）
4. 説明書で詳細な使い方を確認する

## 機能

- **自動保存・プリセット**：今の画面は自動でブラウザに保存されます。メニューの「⚙️ 設定」から、名前を付けたプリセットの保存・読み込みや、画像込みのファイル書き出し／読み込みができます。
- **OBS接続**：OBS の WebSocket サーバー（OBS 28 以降）に接続すると、Chrome で編集した内容を OBS のブラウザソースにそのまま反映できます（リアルタイム／確定したときだけ）。
- **ストップウォッチの配信連動**：ストップウォッチの ≡ メニューで、配信・録画・リプレイバッファ・仮想カメラと連動できます（開始・停止は時間を押すか ≡ メニュー、リセットも ≡ メニュー）。OBS でそれを始めると自動で数え、止めると 0 に戻ります（OBS のブラウザソースの中で動きます。読み込み直しても続きから数えます）。
- **表示更新**：同じURLを別タブで開いている画面へ編集内容を反映できます（`file://` 直接ではなく `http://` 経由で開く必要があります。`サーバー起動.bat` で手元確認用のローカルサーバーを立ち上げられます）。
- **表示専用・締め付け**：`CONFIG.features` で設定画面の各機能を隠したり、`editLock: true` で画面の編集を一切できなくしたりできます（ゲームセンターなど向け）。OBS接続の初期値は `CONFIG.obs` に書けます。
- **待機画面**：`waiting.html` は配信の前・休憩中・終わりに出す画面です（同じテーマの見た目）。場面の切り替え・残り時間・背景（柄・画像・単色、場面ごとにも）・表示する部品・プリセット・OBS接続ができます。画面をダブルクリックすると設定画面が開きます。

## 開発メモ

- 共通機能（保存・プリセット・OBS接続・設定画面）のコードは、開発用リポジトリ（live-tool-local）の `overlay/_shared/` で管理し、`build.py` で各テーマの HTML に流し込んでいます。各 HTML の `shared-css` / `shared-html` / `shared-js` の目印の間は直接編集しないでください。
- HTML 1ファイルで完結させるため、ページ内の確認・お知らせは `common/ask.js` を読み込まず、同じ仕組みを `overlay/_shared/overlay-shared.js` の `overlayAsk()` / `overlayNotice()` として持っています。
- 待機画面の共通部分は、live-tool-local の `overlay/_shared/waiting/` で管理し、`build_waiting.py` で各テーマの `waiting.html` に流し込んでいます（`waiting-css` / `waiting-html` / `waiting-js` の目印の間は直接編集しない）。
- サーバーに手動で置いている `overlay/donnma/` はこのリポジトリにはありません（デプロイで消えないよう `deploy.yml` で保護しています）。
