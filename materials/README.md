# 配信専用素材集

VTube Studio・OBS 用の透明 PNG を配るページ。

- 種類ごとに `files/image/`・`files/audio/`（音声はまだない）と、まとめの ZIP（`files/donnma-materials-種類.zip`。中の名前は日本語）。`img/`：画面に出す軽い絵
- 見本に写っている「どんま」は素材ではない
- 中身の一覧は手元の `development/sozai/素材.py`。`作る.py` が絵・ZIP・OGP、`ページ.py` が index.html を作る（index.html は直接直さない）
- 音声を足すとき：`files/audio/` に WAV（試し聞き用に同じ名前の mp3 も）→ ZIP → `素材.py` に書く。見出し・使い方・試し聞きは自動で出る
- 素材を足したら `python _shared/build.py`、`updates.json` に1行。同じ名前で差し替えたら `?v=` を上げる（サーバーのキャッシュが1年）
- 素材はこのページだけで配る。ひつじだけは BOOTH（9593687）にもあるので、直すときは両方
