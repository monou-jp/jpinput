# 貢献のしかた

JpInput への不具合の報告、提案、プルリクエストを歓迎します。

## 不具合の報告・提案

[Issues](https://github.com/monou-jp/jpinput/issues) から、テンプレートに沿って書いてください。不具合は、次があると早く直せます。

- 入力した値と、期待した結果・実際の結果
- 使った属性（`data-jpinput="..."` など）
- ブラウザと版

脆弱性は Issues に書かず、[SECURITY.md](SECURITY.md) の方法でお知らせください。

## 開発の準備

Node.js 22 以降が必要です（ライブラリ自体は依存なしで、開発用のツールだけが使います）。

```sh
git clone https://github.com/monou-jp/jpinput.git
cd jpinput
npm install
npm test
```

## 変更の手順

1. 編集するのは `src/jpinput.js`（型は `src/jpinput.d.ts`）です。`dist/` と `docs/jpinput*.js` は直接編集しないでください。
2. 動きを変えたら、`test/` にテストを足してください。DOM の動きは `test/dom.test.js`（jsdom）に書きます。
3. `npm test` と `npm run build` を実行し、作られた `dist/` と `docs/` のファイルもコミットしてください（CDN が `dist/` を配信するため）。
4. 属性・変換・検査を増やしたときは、`README.md`、`docs/index.html`、`src/jpinput.d.ts`、`CHANGELOG.md` も更新してください。

## 方針

- **依存ライブラリは足しません。** 1ファイルで読み込めることを保ちます。
- **入力中に値を書き換えません。** IME の変換やカーソル位置を壊さないためです。変換は `change`（欄を離れたとき）と送信の時点だけで行います。
- 変換は、2回かけても結果が変わらない（冪等）ようにします。テストで全変換を確かめています。
- 推測で値を変えません（例: 市外局番の区切り）。読めないものは触らずに残します。
- 正規表現は、長い入力で時間が爆発しない形にしてください（入れ子の量指定子や、全位置での先読みを避ける）。
- 文言は「です・ます」で、利用者に分かる言葉にします。

## リリース（管理者向け）

1. `package.json`、`src/jpinput.js` の `VERSION` と先頭のコメントの版を上げる
2. `CHANGELOG.md` を更新し、`npm test && npm run build`
3. コミットして `vX.Y.Z` のタグを付けて push し、GitHub の Releases を作る
