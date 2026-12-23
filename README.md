# JpInput

**日本語フォームの入力ゆれを、属性だけで整えるライブラリ**

全角英数、半角カナ、ばらばらなハイフンを、欄を離れたときに直します。入力チェック、Enterでの誤送信対策、二重送信の防止もまとめて付けられます。

![入力した直後](docs/img/before.png)

## こんなときに

- 申込みフォームに、全角の電話番号や半角カナが届いて困っている
- 取り込み先のシステムが、決まった形しか受け付けない
- Enter を押しただけで送信されてしまうのを防ぎたい
- 送信ボタンの連打で、同じ申込みが2件届くのを防ぎたい

## デモ・マニュアル

[https://monou-jp.github.io/jpinput/](https://monou-jp.github.io/jpinput/)

手元で確認する場合は、`docs/index.html` をブラウザで開いてください。

## 特徴

- `data-jpinput="tel"` のように、変換の種類を書くだけ
- 入力中は書き換えないので、カーソルが飛ばずIMEの変換も壊れない
- カナの長音「ー」は残し、数字の間の「ー」だけハイフンに直す
- 電話・郵便番号・メール・カナ・法人番号・インボイス登録番号のチェック
- 「全角20文字・半角40文字」のような幅での文字数制限
- Enterで次の欄へ進む、Enterでは送信しない、の切り替え
- 二重送信の防止（通信エラー時は自動で解除）
- 依存ライブラリなし、1ファイル（圧縮版は約9KB）

## 使い方の流れ

![使い方の流れ](docs/img/flow.svg)

## 使い方

```html
<form data-jpinput-enter="next" data-jpinput-once>
  <input name="kana" data-jpinput="kana" data-jpinput-check="katakana">
  <input name="tel"  data-jpinput="tel"  data-jpinput-check="tel">
  <input name="zip"  data-jpinput="zip"  data-jpinput-check="zip">
  <button>送信</button>
</form>
<script src="jpinput.js" defer></script>
```

圧縮版を使う場合は、`jpinput.min.js` に読み替えてください。

CDN から読み込む場合:

```html
<script src="https://cdn.jsdelivr.net/gh/monou-jp/jpinput@1.0.0/jpinput.min.js" defer></script>
```

## 画面の例

### 欄を離れたあと

![欄を離れたあと](docs/img/after.png)

## 指定できる項目

| 指定 | 既定値 | 内容 |
|---|---|---|
| `data-jpinput` | なし | 変換。空白で区切ると順番にかける |
| `data-jpinput-check` | なし | チェック: `tel` `zip` `email` `katakana` `hiragana` `number` `houjin` `invoice` |
| `data-jpinput-maxwidth` | なし | 半角=1、全角=2 で数えた上限 |
| `data-jpinput-message` | なし | エラー文の上書き |
| `data-jpinput-error` | なし | エラー文を出す要素のセレクタ |
| `data-jpinput-enter`（form） | なし | `next`: 次の欄へ / `none`: 何もしない |
| `data-jpinput-ime`（form） | なし | 変換確定のEnterを、ほかのスクリプトに渡さない |
| `data-jpinput-once`（form） | `15` | 二重送信を防ぐ。値は自動解除までの秒数 |

## JavaScript から使う

```js
JpInput.convert('０９０ー１２３４ー５６７８', 'tel');   // '090-1234-5678'
JpInput.check('T123', 'invoice');                 // エラー文（問題なければ ''）
JpInput.width('山田ｶﾅ');                          // 6
JpInput.pipes.mycode = s => s.replace(/^A-/, ''); // 変換を追加
```

**使える変換**

| 名前 | 内容 |
|---|---|
| `half` / `full` | 全角英数記号→半角 / 半角→全角 |
| `fullkana` / `halfkana` | 半角カナ→全角 / 全角カナ→半角 |
| `katakana` / `hiragana` | ひらがな→カタカナ / カタカナ→ひらがな |
| `hyphen` / `nohyphen` | いろいろな横棒を半角ハイフンに統一 / 取り除く |
| `tel` / `zip` / `email` | 電話 / 郵便番号 / メール向けの整形 |
| `number` / `comma` / `digits` | 数値だけにする / 3桁区切り / 数字以外を除く |
| `trim` / `space` / `fullspace` / `nospace` | 前後の空白を除く / 空白を半角1つ / 全角1つ / すべて除く |
| `upper` / `lower` / `oneline` / `nokishu` | 大文字 / 小文字 / 改行を空白に / 機種依存文字の置き換え |
| `name` / `kana` / `address` / `code` | よく使う組み合わせ（氏名 / フリガナ / 住所 / 番号） |

## 注意点

- **固定電話の市外局番は、区切りを推測しません。** 桁数が地域で違うためです。03・06・携帯・050・0120・0570・0800・0990 は自動で区切り、それ以外は入力されたハイフンを残します。
- `type="number"` や `type="date"` の欄では動きません。数字の欄は `type="text" inputmode="numeric"` にしてください。
- 法人番号は検査数字まで、インボイス登録番号は形だけを確認します。実在するかどうかは確認しません。
- ブラウザ側の処理は回避できます。サーバ側のチェックも必ず行ってください。
- フリガナの自動入力は含みません。必要なら vanilla-autokana などと併用できます。

## 動作環境

Chrome・Edge・Firefox・Safari の最近の版を想定しています。Internet Explorer では動きません。
動作確認は Chromium で行っています。ほかのブラウザで使う場合は、公開前に確認してください。

## テスト

```
npm test
```

Node.js 18 以降で動きます。

## ライセンス

[BSD 3-Clause License](LICENSE)

制作: [門王](https://monou.jp)
