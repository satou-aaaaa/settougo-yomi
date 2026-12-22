# AGENTS.md

接頭語よみ：記号・10のべき・身近な量・並びから、SI接頭語（キロ・メガ・ミリ・マイクロなど。2022年に足された4つを含む24個）を当てる1日5問の学習ゲーム。記号から当てたときは、正解のあとに「10の何乗の範囲？」（6つ）も選ぶ。接頭語の決まりの問題も出る。`index.html` と `data.js`（問題の種類）を GitHub Pages で公開する。

## 準備（最初に一度）

```bash
bash scripts/setup.sh   # Node.js（版は .nvmrc）を確かめ、検査の依存とブラウザを入れる。何度実行してもよい
```

Claude Code のクラウドセッションでは `.claude/settings.json` のフックが自動で実行する。

## push する前の確認

```bash
node qa/run.mjs   # 問題（13種類×3000問：選び肢・答えは1つ・答えと2段目が出典の表どおり・出典）・今日の5問と上級（3年分）・とことん・通しで遊ぶ・続きから・2段目・復習・幅320px・PWA・引き継ぎ・見やすさ（CI の QA と同じ）
```

## このリポジトリの決まり

- 中身は千葉県 計量検定所「国際単位系（SI）」の接頭語の表（ヨタ〜ヨクトの20個）と、産総研 計量標準総合センター「第27回国際度量衡総会（CGPM）」の資料（ロナ R 27・クエタ Q 30・ロント r -27・クエクト q -30。URL は `data.js` の `SRC`）に書いてあることだけ（2026-12-21 に読んだ）。種類を足すときも資料を読み、`qa/run.mjs` の表（`TAB`・`FACT`）にも足す。QA は data.js とは別に書いた表で答えを確かめる。
- 扱うのは接頭語の名前・記号・10のべき・3つごとの並び・大文字と小文字・2022年の追加だけ。長さ・重さなどの量の感覚と単位の換算は出さない（単位の感覚 tani-kankaku と重ねない。1 □m ＝ 1,000 m の形の問題だけ「身近な量」として出す）。
- 問題は2つの形。名前の問題（記号・10のべき・身近な量・並び・大文字と小文字・2022年の4つ）は接頭語の名前から選ぶ。記号から当てる問題（`sym`・`sym2`・`case`・`new`）だけ、正解したら2段目で「10の何乗の範囲？」（10の1〜3乗／6〜12乗／15〜30乗／-1〜-3乗／-6〜-12乗／-15〜-30乗）を選ぶ。決まりの問題（`exp`・`hazure`・`kai`）は答え1つとまちがい2〜3つで、2段目は無い。やさしいは選び肢3つ、ふつう・むずかしいは4つ（むずかしいはまぎらわしい相手を必ず入れる。大文字・小文字がある記号はその相手、ほかは10のべきの符号だけがちがう相手）。並びの問題では、問いの接頭語を選び肢に入れない。2回目のヒントはまちがいを消して2つにしぼり、要点（`key`）も見せる。
- 今日の5問（やさしい2・ふつう2・むずかしい1、種類は重ねない）・上級（むずかしい3、今日のむずかしいと別）は日本時間の日付の種で決まり、だれでも同じ。`Math.random()` は練習・とことんの種だけ。乱数は `sort` の比較の中で引かない。`KINDS`・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる。公開後は変えず、変えるときは QA の `PINS`（3日分の5問と上級）を作り直して理由を PR に書く。`data.js` を変える PR は自動ではマージされない（`hold_paths`）。
- 上級の種類は 2026-12-24 から `hardPick`（`data.js` の部品。shared-workflows `template/parts/data/hardPick.js` の写しで、ここでは直さない）で回して選び、前の日の上級と重ならない（足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほか）。2026-12-24 より前の日は作ったときのまま。QA が見る（shared-workflows `incidents/2026-12-22-hard-kinds-repeat.md`）。
- ★はまちがい＋ヒントの数（0で★3・1で★2・2以上で★1）。上級はヒントなし。時間制限なし。
- 好きなだけ遊べる：チケット・ライフ・回数制限・🔒で開くモードを入れない（shared-workflows `routines/game-dev.md` F1〜F7。QA が見る）。とことん（`runs.e`）はまちがえても続き、「ここで降りる」で終わる。
- 1問を深くする：`depth.js` と `qa/depth-check.mjs` は shared-workflows `template/` の写しで、ここでは直さない。自信あり・2段目「10の何乗の範囲？」・復習（1→3→7日後）。記録 `sgo-v1`・文字 `sgo-fs`・復習 `sgo-depth`。
- 共有は遊ぶ人が押したときに開くリンクだけ。シェアの文に問題・答えを出さない。感想は Issue フォーム（`.github/ISSUE_TEMPLATE/feedback.yml`）を開くだけ。応援は Ko-fi へのただのリンクだけ。
- 外へ通信しない（CSP の `connect-src 'self'` を広げない）。見やすさ（`<!-- a11y:begin -->`〜`end`・`qa/a11y.mjs`）と引き継ぎ（`transfer.js`・`qa/transfer-check.mjs`）は shared-workflows `template/` の写しで、ここでは直さない。
- 画面の土台は六曜よみ（rokuyo-yomi）から写した（ひな形の部品は `node scripts/new-game.mjs` で入れた）。写し元の言葉が残っていないかを QA が見る。保存の読み直しは共通部品 GameStore（`<!-- store:begin -->`〜`end`。shared-workflows `template/store/store.js` の写しで、ここでは直さない）。
- PWA：画面のファイルを足したら `sw.js` の `SHELL` にも足し、中身を大きく変えたら `CACHE` の版を上げる。アイコンは `node tools/make-icons.cjs`、`og.png` は `node tools/make-og.cjs`。
- 公開リポジトリなので、個人情報・鍵を入れない。

## 公開

- GitHub Pages は `main` のルート（`/`）を公開する。PR の QA と Secret scan が ✅ になると `automerge.yml` が自動でマージする。止めたいときは下書きにするか、ラベル「自動マージしない」を付ける。
- `sw.js`・`manifest.webmanifest`・`data.js` を変える PR は自動ではマージされない（`hold_paths`）。CodeRabbit のレビューを読み、手でマージする直前に今の head へのレビューを読み直す。CodeRabbit は PR に `@coderabbitai review` とコメントして頼む。

## 共通のきまり

- PR の作り方・マージの仕方は satou-aaaaa/shared-workflows の `routines/pr.md`、全体のきまりは `routines/common.md` に従う（このファイルにはこのリポジトリだけの決まりを書く）。
- CI の部品（CI失敗Issue・死活監視・Lighthouse・ブランチ片付け・自動マージ）は shared-workflows の共通部品を呼ぶ。
  リポジトリ側の .github/workflows には呼び出しと設定値だけを書く。
- 新しいシステム・大きな機能は、コードより先に `docs/design/` にデザインドックを書き、決めごとは `docs/decisions/` の ADR に残す（shared-workflows の `routines/dev-flow.md`）。
- 画面のあるページは、目的ごとに `screens.js`（shared-workflows の `template/screens/screens.js`）で # の画面に分け、1ページに全部を積まない（`routines/ui-rules.md` U10〜U12）。
- Claude 以外の AI・人が作業するときは、shared-workflows の `routines/tool-map.md`（道具の置き換え）と `routines/without-claude.md` を読む。
