# 変更履歴

この形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) にならい、版の付け方は [Semantic Versioning](https://semver.org/lang/ja/) に従います。

## [1.1.0] - 2026-12-24

### 追加
- 変換 `date`: 和暦（令和6年4月1日・R6.4.1・平成元年など）、区切り付き、8桁の日付を `YYYY-MM-DD` にそろえる
- 変換 `noemoji`: 絵文字やサロゲートペアの文字（𠮷 など）を取り除く
- 検査 `date` `digits` `alnum` `ascii` `zenkaku` `halfkana` `noemoji`
- 属性 `data-jpinput-counter`: 文字数（幅）の表示。上限を超えると `data-over` が付く
- `JpInput.apply()` が結果（すべて問題なければ `true`）を返すように。別名 `JpInput.validate()`
- イベント `jpinput:validate`（`detail: { valid, message }`）
- エラー文の要素に id があれば、欄に `aria-describedby` を付ける
- TypeScript の型定義（`dist/jpinput.d.ts`）
- ビルドの仕組み（`npm run build`）、jsdom を使ったブラウザ上の動きのテスト、CI
- 使用例 `examples/basic.html`、CONTRIBUTING・SECURITY などの文書

### 修正
- 初期値のある欄が、Enter での送信時に変換・検査されないことがあった
- `requestSubmit()` など、ボタンを通らない送信で変換・検査されなかった。問題があれば送信を止める（`novalidate` は尊重）
- `JpInput.apply(form)` が、`form="..."` 属性で外に置いた欄を含めていなかった
- `data-jpinput-error` のセレクタが正しくないと、例外で検証全体が止まっていた
- 未対応の変換名があると例外で欄が素通りしていた。コンソールに出して、検査は続ける
- `ﾜﾞ` `ｦﾞ` が全角（ヷ・ヺ）にならなかった。カナの検査で `ヽヾ` `ゝゞ` が通らなかった
- `number` が `-¥1,200` のような符号付きの金額を読めなかった
- 二重送信の防止のタイマーが重なることがあった
- IME の変換中に欄を離れると、変換中の状態が残ることがあった

### セキュリティ
- `comma` が非常に長い数字を受け取ると、処理に桁数の2乗の時間がかかり画面が固まった（ReDoS に近い問題）。ループで区切るように変更
- 組み合わせ（presets）が循環していても止まるように
- `pipes` に関数以外のプロパティ名が指定されても呼ばないように

### 変更
- ファイルの配置を変更: ソースは `src/`、配布用は `dist/`。CDN の URL は `@1.1.0/dist/jpinput.min.js` になります（v1.0.0 の URL はそのまま使えます）
- `type="number"` と送信ボタン類の欄を、明示的に対象外に

## [1.0.0] - 2026-12-24

- 最初の公開

[1.1.0]: https://github.com/monou-jp/jpinput/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/monou-jp/jpinput/releases/tag/v1.0.0
