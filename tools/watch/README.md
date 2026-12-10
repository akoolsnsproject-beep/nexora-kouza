# 講座の写真・手順・中身の見張り（定期タスク用）

毎週、講座で写真を使っているダウンロードページを見て、ボタンや手順が変わっていたら、写真と説明を新しくする案を作る。

**オーナーの決まり（2026-12-05）：講座（main・公式LINEのシート）には、オーナーが確認して OK してから入れる。** 定期タスクは直した案を確認用のブランチと PR にまとめ、前と後を並べた画像を付けて知らせるところまで。マージとシートへの反映は、OK をもらってから。

## 使うもの
- `checks.json`：見るページと、あるはずの文字（must）。消えたら「変わった」。
- `shots.json`：写真の撮り方（どのパソコンのChromeか、どのボタンに枠を付けるか）。
- `../annot.py`：赤枠とラベル、モザイクを付ける。
- 写真は `docs/img/shots/<名前>.jpg`。**同じ名前で上書きすれば、講座のページ（HTML）は直さなくてよい。**

## 1回の流れ
1. `checks.json` の各ページを WebFetch で読み、must の文字があるか調べる（`{v}` は版の数字。版が上がっただけなら変化にしない）。
2. 全部そろっていれば、何もしないで終わる（コミットも通知もしない）。
3. 変わったページがあれば、そのページの写真（shots）を撮り直す。
   - Chromeの順番は **Windows → Mac**（Claude in Chrome。名前は list_connected_browsers で見て、Windows=osPlatform が Windows のもの、Mac=Browser 1）。Windows の写真（browser=win）は Windows のChromeで、Mac の写真（browser=mac）は Mac のChromeで撮る。any はどちらでもよい。
   - 決まった方のChromeがつながっていないときは、その写真は撮らずに、オーナーに「パソコンを起こしてほしい」と知らせる。
   - 自分で開いたタブだけを使い、終わったら閉じる。ダウンロードは押さない。
4. 枠の位置は、ページで JavaScript を動かしてボタンの四角（getBoundingClientRect）を調べ、`annot.py --boxes` に渡す。撮った写真を見て、枠とラベルが合っているか必ず確かめる。個人の名前などが写ったらモザイク。
5. ボタンの名前などが変わって、説明の文も直す必要があるときは、そのキーを使っている全部のページを直す：
   `docs/p/`、`docs/f/`、`docs/*.html`、それと公式LINEの2つのシート（下）。
6. main には push しない。ブランチ `watch/YYYY-MM-DD` に commit して push し、PR を作る（マージしない）。PR の本文に「何が変わったか」と、前と後を並べた比べ画像（`tools/watch/review/` に置く）を入れる。
7. 公式LINEのシート（claude.ai のアーティファクト）にも同じ画像・ページを publish_files で上げる。**これは PR がマージされたあとだけ**（OK の前には上げない）。先に list_files で今の版を見る。
   - 「Claude自動化講座」slug `ac12da12-9b01-4907-9000-8f204223b8f9`（画像は `img/shots/<名前>.jpg`）
   - 「Claude自動化講座（サブスク版）」slug `a1cf7d22-6564-454c-ae2a-d1990c32c62e`（公開中。shared_live="public"、artifact_title を付ける。STEP1〜4だけ）
   - その画像を使っているページがシートに無いときは上げなくてよい。
8. `checks.json` の must を新しい画面に合わせて直し、`baseline_checked` の日付を変える。
9. オーナーに日本語で短く知らせる（何が変わって、どう直す案か、PR のリンク、「OK なら Claude に『講座の更新OK』と送ってね」）。

## 自動ではできないこと（知らせるだけ）
- インストーラーの画面（`checks.json` の installers）。新しい版で画面が変わることがある。Windowsの許可や管理者の確認が必要なので、自動では撮らない。
  版が大きく上がったとき（Python の 3.15→3.16 など）や、ページに「新しいインストーラー」などの知らせが出たときは、オーナーに「撮り直しが必要かも」と知らせる。
- インスタ・Facebook の画面（ログインが必要）。
- Python は「standalone installer は 3.15 で終わり」と出ている。Windows のページから standalone installer の文字が消えたら、講座のPythonの手順を「インストールマネージャー」に書きかえる必要がある。これは必ずオーナーに知らせる（勝手に手順を作りかえない）。

## インストーラーの画面（Windowsが自動で撮る）
- Windows のタスクスケジューラ「NEXORA-kouza-installer-shots」が、毎日12:47とログオン時に `tools/win/run.ps1` を動かす。
- Python・VS Code・VOICEVOX の新しい版が出たときだけ、インストーラーを開いて画面を撮り、赤枠・モザイクを付けて、確認用のブランチ `watch/win-shots` に push する（main には入れない）。定期タスクがこのブランチを PR にして、オーナーに確認する。インストールはしない（キャンセルで閉じる）。版が同じなら数秒で何もせず終わる。画面がロック中のときも撮らない。
- 結果は `tools/watch/last_windows_run.json`（changed・alerts）。
- 定期タスクは毎回、**シートの画像とGitHubの画像を見比べて（sha256）、違うものをシートにも上げる**。だから Windows が撮った新しい画像も、次の定期タスクでシートに入る。
- alerts（新しい画面が出た・撮れなかった・standalone installer が無くなった）があれば、オーナーに知らせる。`W_VS_NEW*.jpg` は新しく出た画面。講座の説明に足すかはオーナーに聞く。
- Git のインストーラーは管理者の確認が要るので、自動では撮らない。
- セットアップ（1回だけ）：Windows の PowerShell に
  `irm https://raw.githubusercontent.com/akoolsnsproject-beep/nexora-kouza/main/tools/win/setup.ps1 | iex`

## 中身のリサーチ（毎週・2026-12-10 から）
写真やボタンだけでなく、講座の**中身（やり方・決まり・できること）**が古くなっていないかも調べる。
1. `topics.json` のテーマごとに、`sources`（公式）を先に WebFetch で読み、足りなければ WebSearch で `last_checked` より後に出た変更（新しい機能・名前の変更・手順の変更・やめた機能・決まりの変更）をさがす。
2. 講座のページ（`pages`）を読んで、今の講座の書き方とくらべる。**講座の手順が実際に変わる・まちがいになる**ものだけを「変化」にする（便利な新機能のお知らせだけなら、PR の本文に「足すとよさそう」として1行書くだけ）。
3. 変化があれば、直した文の案を同じ `watch/YYYY-MM-DD` ブランチに入れる。Windows 版と Mac 版、`docs/p/`・`docs/f/`・`docs/` 直下をそろえる。出どころ（公式のURLと日付）を PR の本文に書く。
4. 比べ画像（`tools/watch/review/`）に、前と後の文を並べる。
5. 手順が大きく変わる・講座の1つのステップを作りなおすほどのときは、勝手に作りかえず、案を2〜3個書いて聞く。
6. 調べ終わったら `topics.json` の `last_checked` を今日にする（変化がなくても。変化がないときは commit・通知はしない）。

## 説明の絵の作りなおし（2026-12-10 から）
説明のAIの絵（`docs/img/ex/`・`docs/img/g0/`・`docs/img/road/` など）は、**文字を絵に描かず、ページの側で重ねている**。
- 言葉が変わるだけなら、ページの文字（`<b class=... style="left:..;top:..">`）を直すだけ。絵は作りなおさない。
- 流れそのものが変わったとき（手順が増えた・へった・順番が変わった・使う道具が変わった）だけ、新しい絵の案を作る。
  1. 前の絵と同じ絵柄にする：参考画像に今の絵（または `docs/img/ex/e8.jpg` などロボの入った絵）を使い、プロンプトは「The same cute chibi white robot as the reference image（白い丸いヘルメット・黒いバイザーにオレンジの目・胸にオレンジのNバッジ）、dark charcoal background、warm orange neon glow」に、新しい場面を足す。文字を入れる場所には「COMPLETELY EMPTY label plates（オレンジのふちの空の札）」を描かせ、「no text, no letters, no numbers, no logos」を必ず入れる。形は 16:9。
  2. 作り方：Higgsfield の Web の画面（Claude in Chrome で https://higgsfield.ai/ja/ai/image?model=nano-banana-pro 、生成ボタンが「無制限」になっていること）で作る。**クレジットは使わない**（MCP の generate_image は使わない）。Chrome がつながっていないときは作らず、PR の本文に英語のプロンプトと「パソコンが開いたら作る」と書く。
  3. できた絵の札の位置をしらべて（オレンジのふちの四角の中心を % で）、ページの文字をその位置に重ねる。スマホ幅400pxとパソコン幅1440pxで画像にして、文字が札からはみ出していないか見る。
  4. 新しい絵も、ほかの直す案と同じ PR に入れる（OK をもらってからマージ）。

## OK をもらったら（どの Claude のチャットでも）
- オーナーが「講座の更新OK」などと言ったら、開いている `watch/` の PR を確かめてマージし、そのあと 7 のシートへの反映と 8 をする。
- 「ここは直さないで」と言われた所は、その PR から外してからマージする。いらない PR は閉じる。
