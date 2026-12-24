# JpInput

[![CI](https://github.com/monou-jp/jpinput/actions/workflows/ci.yml/badge.svg)](https://github.com/monou-jp/jpinput/actions/workflows/ci.yml)
[![License: BSD-3-Clause](https://img.shields.io/badge/License-BSD_3--Clause-blue.svg)](LICENSE)

**日本語フォームの入力ゆれを、属性だけで整えるライブラリ**

全角英数、半角カナ、ばらばらなハイフン、和暦の日付を、欄を離れたときに直します。入力チェック、文字数（幅）の表示、Enterでの誤送信対策、二重送信の防止もまとめて付けられます。依存ライブラリなし・1ファイル（圧縮版 約13KB、gzip 約5KB）です。

**デモ・マニュアル: https://monou-jp.github.io/jpinput/**

![ばらばらな入力が、決まった形にそろう](docs/img/normalize.svg)

## こんなときに

- 申込みフォームに、全角の電話番号や半角カナが届いて困っている
- 取り込み先のシステムが、決まった形・決まった桁数しか受け付けない
- IMEの変換確定や、Enter を押しただけで送信されてしまうのを防ぎたい
- 送信ボタンの連打で、同じ申込みが2件届くのを防ぎたい

## 特徴

- `data-jpinput="tel"` のように、変換の種類を書くだけ
- 入力中は書き換えないので、カーソルが飛ばずIMEの変換も壊れない
- カナの長音「ー」は残し、数字の間の「ー」だけハイフンに直す
- 和暦（令和6年4月1日・R6.4.1）を含む日付を `2024-04-01` にそろえる
- 電話・郵便番号・メール・カナ・日付・法人番号・インボイス登録番号など15種のチェック
- 「全角20文字・半角40文字」のような幅での文字数制限と、残りの表示
- Enterで次の欄へ進む、Enterでは送信しない、の切り替え
- 二重送信の防止（通信エラー時・「戻る」で戻ったときは自動で解除）
- `aria-invalid` / `aria-describedby` の付与、React・Vue でもそのまま動く
- TypeScript の型定義付き。Node.js ではサーバ側のチェックにも使える

| 入力した直後 | 欄を離れたあと |
|---|---|
| ![入力した直後](docs/img/before.png) | ![欄を離れたあと](docs/img/after.png) |

## インストール

### ファイルを置く（おすすめ）

[`dist/jpinput.min.js`](dist/jpinput.min.js) をダウンロードしてサイトに置き、読み込みます。

```html
<script src="/js/jpinput.min.js" defer></script>
```

### CDN

```html
<script src="https://cdn.jsdelivr.net/gh/monou-jp/jpinput@1.1.0/dist/jpinput.min.js" defer></script>
```

版は必ず固定してください。v1.0.0 はリポジトリ直下の `jpinput.min.js` です（`@1.0.0/jpinput.min.js`）。

### npm / バンドラー

```sh
npm install github:monou-jp/jpinput
```

```js
import JpInput from 'jpinput';   // 読み込んだ時点で、ページ全体の属性が有効になる
```

## 使い方

```html
<form data-jpinput-enter="next" data-jpinput-once>
  <input name="kana" data-jpinput="kana" data-jpinput-check="katakana">
  <input name="tel"  data-jpinput="tel"  data-jpinput-check="tel">
  <input name="zip"  data-jpinput="zip"  data-jpinput-check="zip">
  <input name="birth" data-jpinput="date" data-jpinput-check="date">
  <button>送信</button>
</form>
<script src="jpinput.min.js" defer></script>
```

すぐに試せる例が [`examples/basic.html`](examples/basic.html) にあります。リポジトリを clone して、ブラウザで開いてください（サーバ不要）。

### 属性

| 属性 | 付ける場所 | 内容 |
|---|---|---|
| `data-jpinput` | input / textarea | 変換。空白で区切ると順番にかける |
| `data-jpinput-check` | input / textarea | 検査。空白で区切ると順番に確かめる |
| `data-jpinput-maxwidth` | input / textarea | 半角=1、全角=2 で数えた上限 |
| `data-jpinput-counter` | input / textarea | 文字数を表示する要素のセレクタ（上限を超えると `data-over` が付く） |
| `data-jpinput-message` | input / textarea | エラー文の上書き |
| `data-jpinput-error` | input / textarea | エラー文を出す要素のセレクタ |
| `data-jpinput-enter` | form | `next`: 次の欄へ / `none`: 何もしない |
| `data-jpinput-ime` | form | 変換確定のEnterを、ほかのスクリプトに渡さない |
| `data-jpinput-once` | form | 二重送信を防ぐ。値は自動解除までの秒数（既定 15） |

### 変換

| 名前 | 内容 |
|---|---|
| `half` / `full` | 全角英数記号→半角 / 半角→全角 |
| `fullkana` / `halfkana` | 半角カナ→全角 / 全角カナ→半角 |
| `katakana` / `hiragana` | ひらがな→カタカナ / カタカナ→ひらがな |
| `hyphen` / `nohyphen` | いろいろな横棒を半角ハイフンに統一 / 取り除く |
| `tel` / `zip` / `email` | 電話 / 郵便番号 / メール向けの整形 |
| `date` | 和暦・区切り・8桁の日付を `YYYY-MM-DD` に |
| `number` / `comma` / `digits` | 数値だけにする / 3桁区切り / 数字以外を除く |
| `trim` / `space` / `fullspace` / `nospace` | 前後の空白を除く / 空白を半角1つ / 全角1つ / すべて除く |
| `upper` / `lower` / `oneline` | 大文字 / 小文字 / 改行を空白に |
| `nokishu` / `noemoji` | 機種依存文字の置き換え / 絵文字・サロゲートペアの文字の除去 |
| `name` / `kana` / `address` / `code` | よく使う組み合わせ（氏名 / フリガナ / 住所 / 番号） |

### 検査

`tel` `zip` `email` `katakana` `hiragana` `halfkana` `number` `digits` `alnum` `ascii` `zenkaku` `noemoji` `date` `houjin` `invoice`

空の欄は検査しません。必須にする場合は `required` を併用してください。各検査の詳細は[マニュアル](https://monou-jp.github.io/jpinput/#checks)を参照してください。

### JavaScript

```js
JpInput.convert('０９０ー１２３４ー５６７８', 'tel');   // '090-1234-5678'
JpInput.check('T123', 'invoice');                 // エラー文（問題なければ ''）
JpInput.width('山田ｶﾅ');                          // 6
JpInput.apply(form);                              // いま変換・検査し、問題なければ true
JpInput.release(form);                            // 二重送信の防止を解除

JpInput.pipes.mycode = s => s.replace(/^A-/, '');                          // 変換を追加
JpInput.checks.member = { test: s => /^M\d{6}$/.test(s), message: '…' };  // 検査を追加
```

値が変わると `input` と `jpinput:convert`（`detail: { before, after }`）、検査のたびに `jpinput:validate`（`detail: { valid, message }`）が出ます。

### 見た目

CSS は持っていません。付く属性に合わせてスタイルを書いてください。

```css
[aria-invalid="true"] { border-color: #b3261e; }
.counter[data-over]   { color: #b3261e; }
form[aria-busy="true"] button { opacity: .5; }
```

## 注意点

- **固定電話の市外局番は、区切りを推測しません。** 桁数が地域で違うためです。03・06・携帯・050・0120・0570・0800・0990 は自動で区切り、それ以外は入力されたハイフンを残します。
- `type="number"` や `type="date"` の欄では動きません。数字の欄は `type="text" inputmode="numeric"` にしてください。`type="password"` も触りません。
- 法人番号は検査数字まで、インボイス登録番号は形だけを確認します。実在するかどうかは確認しません。
- **ブラウザ側の処理は回避できます。サーバ側のチェックも必ず行ってください。** Node.js では `require('jpinput')` で同じ変換・検査を使えます。
- フリガナの自動入力は含みません。必要なら vanilla-autokana などと併用できます。

## 動作環境

Chrome・Edge・Firefox・Safari の最近の版。Internet Explorer では動きません。変換・検査は Node.js でも動きます。

## 開発

```sh
npm install        # 開発用の依存（terser・jsdom）。Node.js 22 以降
npm test           # テスト
npm run build      # src/ から dist/ と docs/ のファイルを作る
```

ファイルの配置:

```
src/        元のソースと型定義（編集するのはここ）
dist/       配布用（npm run build で作る。CDN・npm から使われる）
docs/       GitHub Pages（デモ・マニュアル）
examples/   すぐに試せる使用例
test/       テスト（node:test・jsdom）
scripts/    ビルド
```

不具合の報告や提案は [Issues](https://github.com/monou-jp/jpinput/issues) へ。プルリクエストの前に [CONTRIBUTING.md](CONTRIBUTING.md) を読んでください。脆弱性は [SECURITY.md](SECURITY.md) の方法で非公開でお知らせください。変更の履歴は [CHANGELOG.md](CHANGELOG.md) にあります。

## ライセンス

[BSD 3-Clause License](LICENSE)

制作: [門王](https://monou.jp)
