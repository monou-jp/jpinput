const test = require('node:test'), assert = require('node:assert/strict');
const J = require('../src/jpinput.js');
const eq = (v, s, e) => assert.equal(J.convert(v, s), e, v + ' / ' + s);

test('全角・半角・カナ', () => {
  eq('ＡＢＣ　１２３－ア', 'half', 'ABC 123-ア'); eq('abc 1', 'full', 'ａｂｃ　１'); eq('ｶﾞｷﾞﾊﾟｳﾞｧｰ｡', 'fullkana', 'ガギパヴァー。'); eq('ガパヴぎ', 'halfkana', 'ｶﾞﾊﾟｳﾞｷﾞ');
  eq('やまだ ﾀﾛｳ', 'kana', 'ヤマダ　タロウ'); eq('ヤマダヴ', 'hiragana', 'やまだゔ'); eq('　山田   太郎 ', 'name', '山田　太郎');
});
test('ハイフンだけ直し、カナの長音は残す', () => {
  eq('1－2ー3−4‐5', 'hyphen', '1-2-3-4-5'); eq('センタービル３ー２', 'address', 'センタービル３-２'); eq('サーバー', 'hyphen', 'サーバー');
});
test('電話番号。市外局番の区切りは推測しない', () => {
  eq('０９０１２３４５６７８', 'tel', '090-1234-5678'); eq('0312345678', 'tel', '03-1234-5678'); eq('03（1234）5678', 'tel', '03-1234-5678'); eq('(079)000-1111', 'tel', '079-000-1111');
  eq('0790001111', 'tel', '0790001111'); eq('0120123456', 'tel', '0120-123-456'); eq('08001234567', 'tel', '0800-123-4567'); eq('08012345678', 'tel', '080-1234-5678'); eq('+81 90-1234-5678', 'tel', '+81 90-1234-5678'); eq('内線123', 'tel', '内線123');
});
test('郵便番号・数値・メール', () => {
  eq('〒１２３ー４５６７', 'zip', '123-4567'); eq('12345', 'zip', '12345'); eq('￥１，２００円', 'number', '1200'); eq('▲1,200', 'number', '-1200'); eq('約100', 'number', '約100'); eq('1234567.5', 'comma', '1,234,567.5'); eq('ａ＠ｂ．ｊｐ ', 'email', 'a@b.jp'); eq('①㈱Ⅳ㎎', 'nokishu', '(1)(株)IVmg');
});
test('2回かけても結果が変わらない', () => {
  for (const s of Object.keys(J.pipes)) for (const v of ['０９０ー１２３４ー５６７８', 'ｶﾞｷﾞ　山田', '￥1,200円', '①㈱', '〒123-4567', '03(1234)5678']) { const a = J.convert(v, s); assert.equal(J.convert(a, s), a, s + ' ' + v); }
});
test('番号の横棒を除く', () => eq('ｔ７０００－０１２０５０００２', 'code nohyphen upper', 'T7000012050002'));
test('検査', () => {
  const ok = (v, c) => assert.equal(J.check(v, c), '', v), ng = (v, c) => assert.notEqual(J.check(v, c), '', v);
  ok('03-1234-5678', 'tel'); ng('123-4567', 'tel'); ok('', 'tel'); ok('a@b.jp', 'email'); ng('a@b', 'email'); ng('あ@b.jp', 'email'); ok('ヤマダ　タロウ', 'katakana'); ng('やまだ', 'katakana');
  ok('7000012050002', 'houjin'); ng('7000012050003', 'houjin'); ok('T7000012050002', 'invoice'); ng('T123', 'invoice');
  assert.equal(J.width('山田ｶﾅab𠮷'), 10); assert.notEqual(J.check('山田太郎', '', 7), ''); assert.throws(() => J.convert('a', 'constructor')); assert.throws(() => J.check('a', 'nai'));
});
