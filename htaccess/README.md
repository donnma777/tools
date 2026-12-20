# .htaccess メーカー

チェックを入れるだけで、Apache（Xserver などのレンタルサーバー）の `.htaccess` を作るツールです。1 ファイル・ライブラリなし・サーバーには何も送りません。

| 設定 | 出すもの |
|------|----------|
| URL をそろえる | https への転送・www なし／ありの統一（ドメインがわかれば 1 回の転送に）・`/index.html` を付けずに開く・HSTS |
| 引っ越し | 1 行 1 つの「古いパス 新しいパス」（最後が `*` ならその下をまとめて `$1`）・サイトごと別ドメインへ。301 / 302 |
| 守る | `Options -Indexes`・見られたくないファイル（`^\.`・.bak・.sql・.log など、`.git` は 404）・nosniff など 3 つのヘッダー・X-Powered-By を消す・WordPress の wp-config.php / xmlrpc.php・決まった IP だけのファイル・入れない IP・Basic 認証 |
| 速くする | mod_deflate・mod_expires（画像とフォント、CSS・JS の期間を選ぶ） |
| そのほか | ErrorDocument 404・`AddDefaultCharset UTF-8` |

- 転送の順は「サイトごとの引っ越し → 個別の引っ越し → index.html → https・www」。index.html と個別の引っ越しは、そろえた先（`https://ドメイン`）へ直接送るので 1 回で済む。
- Basic 認証と「入れない IP」を一緒に使うときは、`<RequireAll>` の中に `Require valid-user` を入れる（外に並べると、どちらか片方で通ってしまうため）。
- 「転送を試す」は、選んだ設定から JS で計算する（`simulate`）。本当の動きは OGPチェッカーの「転送を調べる」で確かめる。
- 設定は localStorage `donnma-htaccess`。保存は `htaccess.txt`（ブラウザが `.` で始まる名前を変えるため）。
