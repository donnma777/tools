# 共通の部品

## ask.js

ページの中に出す確認・お知らせです。OBSのカスタムブラウザドックやソースの「対話」では `confirm()` / `alert()` が出ないことがあるので、ツールのページではこちらを使います。

```js
DonnmaAsk.ask(msg, { yes, no })  // はい → true／いいえ → false／Esc・外側クリック → null
DonnmaAsk.notice(msg)
```

使っているツール：トーナメント表・ルーレット・あみだくじ・チャットCSS・登録者数

配信オーバーレイは HTML 1ファイルで完結させるため、これを読み込まず、同じ仕組みを `overlayAsk()` / `overlayNotice()` として持っています（[overlay/README.md](../overlay/README.md)）。

## handoff.js

ツールからツールへ、画像をそのまま渡します。ブラウザの IndexedDB（`donnma-handoff`）に置いて、URL の `#handoff=<id>` で受け取ります。どこにも送りません。受け取ったら消し、受け取られなかったものは 1 日たつと次に渡すときに片づけます。

```js
DonnmaHandoff.send('../image-edit/', blobOrPromise, 'name')  // 押した処理の中で呼ぶ（先にタブを開くため）
DonnmaHandoff.receive().then(f => f && openFile(f))           // #handoff= があれば File を返す
```

使っているツール：かんたん画像編集 ⇄ 背景透過ツール

## zip.js

ZIP を作ります（圧縮しないで入れるだけ。名前は UTF-8）。

```js
DonnmaZip.make([{ name: 'a.png', data: Uint8Array }])  // → Blob（application/zip）
```

使っているツール：かんたん画像編集（エモートの書き出し）・ファビコンメーカー

