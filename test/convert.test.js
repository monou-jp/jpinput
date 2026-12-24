// v1.1.0 で追加・修正した変換と検査
const test = require('node:test'), assert = require('node:assert/strict');
const J = require('../src/jpinput.js');
const eq = (v, s, e) => assert.equal(J.convert(v, s), e, v + ' / ' + s);
const ok = (v, c) => assert.equal(J.check(v, c), '', v + ' / ' + c);
const ng = (v, c) => assert.notEqual(J.check(v, c), '', v + ' / ' + c);

test('ﾜﾞ・ｦﾞ と踊り字', () => {
  eq('ﾜﾞｦﾞ', 'fullkana', 'ヷヺ'); eq('ヷヺ', 'halfkana', 'ﾜﾞｦﾞ');
  ok('イスヾ', 'katakana'); ok('いすゞ', 'hiragana'); ok('ﾔﾏﾀﾞ ﾀﾛｳ', 'halfkana'); ng('ヤマダ', 'halfkana');
});

test('日付（和暦・区切り・8桁）', () => {
  eq('令和6年4月1日', 'date', '2024-04-01'); eq('R6.4.1', 'date', '2024-04-01'); eq('r６．４．１', 'date', '2024-04-01');
  eq('平成元年1月8日', 'date', '1989-01-08'); eq('S64/1/7', 'date', '1989-01-07'); eq('２０２４／１２／３１', 'date', '2024-12-31');
  eq('20240229', 'date', '2024-02-29'); eq('2024年 4月 1日', 'date', '2024-04-01');
  eq('20230229', 'date', '20230229'); eq('2024/13/1', 'date', '2024/13/1'); eq('明日', 'date', '明日');
  ok('2024-02-29', 'date'); ng('2023-02-29', 'date'); ng('2024/04/01', 'date');
});

test('数値の符号と通貨記号', () => {
  eq('-¥1,200', 'number', '-1200'); eq('－￥１，２００円', 'number', '-1200'); eq('$100', 'number', '100'); eq('△1200', 'comma', '-1,200');
});

test('3桁区切りは長い数字でも一瞬で終わる', () => {
  const big = '9'.repeat(200000), t = Date.now();
  const r = J.convert(big, 'comma');
  assert.ok(Date.now() - t < 500, 'slow');
  assert.equal(r.replace(/,/g, ''), big); assert.equal(r.slice(0, 6), '99,999');
  eq('1234', 'comma', '1,234'); eq('123', 'comma', '123'); eq('-1234567.891', 'comma', '-1,234,567.891');
});

test('絵文字・サロゲートペアの除去', () => {
  eq('山田😀太郎𠮷', 'noemoji', '山田太郎'); eq('★☆♪', 'noemoji', '★☆♪'); eq('1️⃣', 'noemoji', '1');
  ok('山田★', 'noemoji'); ng('𠮷田', 'noemoji');
});

test('半角・全角などの検査', () => {
  ok('abc123', 'alnum'); ng('abc-1', 'alnum'); ok('a-b_c@1', 'ascii'); ng('aあ', 'ascii');
  ok('山田　太郎', 'zenkaku'); ng('山田 太郎', 'zenkaku'); ng('ﾀﾛｳ', 'zenkaku'); ok('0123', 'digits'); ng('01-23', 'digits');
  ng('a'.repeat(250) + '@b.jp', 'email');
});

test('検査は複数を順に、空白区切りでも配列でも指定できる', () => {
  assert.match(J.check('ｱ', 'zenkaku katakana'), /全角/); assert.equal(J.check('ア', ['zenkaku', 'katakana']), '');
});

test('組み合わせの入れ子が循環しても止まる', () => {
  J.presets.loop = 'loop';
  try { assert.throws(() => J.convert('a', 'loop'), /入れ子/); } finally { delete J.presets.loop; }
});

test('pipes に関数でないものを入れても呼ばない', () => {
  assert.throws(() => J.convert('a', 'hasOwnProperty')); assert.throws(() => J.convert('a', '__proto__'));
});
