# かんたん動画編集

配信の切り抜きを、ブラウザの中だけで作るツールです。動画はどこにも送りません。Windows の Chrome・Edge 向け（WebCodecs の H.264・AAC を使う）。

| ところ | 中身 |
|------|------|
| 切る | 分ける・消す・並べ替え・つなげる・静かな所をまとめて切る |
| 形 | 元のまま・9:16・1:1・16:9。いっぱいに／全体＋ぼかし／上下 2 段。画面をドラッグ・ホイールで合わせる |
| 画像 | 間につなげる・上に重ねる。PSD はレイヤーを選べる（`*` は 1 つだけ選ぶ、`!` はいつも出す）。口を開けた絵があれば口パク |
| 字幕 | 文章を貼ると声の位置に合わせて置く。SRT・VTT・YouTube の文字起こしは時刻を使う。Enter で分ける・Backspace でつなぐ・再生しながら Enter で合わせる |
| AI | お願いの文をコピーして、答え（JSON か SRT）を貼る。ページから AI には送らない |
| 声 | VOICEVOX（AivisSpeech・SHAREVOX も選べる）。声の間は元の音と BGM を下げる |
| 音 | 音の大きさ・BGM（くり返し・終わりで小さく） |
| 保存 | MP4（きれいに・Discord 10MB・好きな容量）・SRT・クレジット |

## しくみ

- 切れ端（`S.segs`）も字幕（`S.caps`）も、元の動画の時間で持つ。切っても字幕がずれない
- 再生と書き出しは、同じ `render()`（絵）と `placeMix()`（音）を使う
- 声の位置は、0.01 秒ごとの音の大きさを 0.15 秒ぶんならし、大津の方法で境目を決める
- 途中の保存は IndexedDB（`donnma-video-edit`）。動画は入れず、名前と大きさで同じファイルか見る
- Windows の AAC は 96kbps より下を作れない

## 部品

- `mediabunny.min.js`：[Mediabunny](https://github.com/Vanilagy/mediabunny) 1.66.8（MPL-2.0、無改変。`mediabunny-LICENSE.txt`）
- `psd-draw.js`：PSD を重ねる。重ね方は `../psd/index.html` と同じなので、直すときは両方。読み込みは `../psd/ag-psd.min.js`
