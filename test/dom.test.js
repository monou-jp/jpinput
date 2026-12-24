// ブラウザ上の動き（jsdom）
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');
const SRC = fs.readFileSync(path.join(__dirname, '../src/jpinput.js'), 'utf8');

function page(body) {
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errors.push(e); });
  vc.on('error', e => errors.push(e));
  const dom = new JSDOM('<!DOCTYPE html><body>' + body + '</body>', { runScripts: 'outside-only', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.Element.prototype.getClientRects = function () { return [{}]; };   // jsdom は配置を計算しないため、見えている扱いにする
  w.eval(SRC);
  const $ = s => w.document.querySelector(s);
  const change = el => el.dispatchEvent(new w.Event('change', { bubbles: true }));
  const key = (el, init) => { const e = new w.KeyboardEvent('keydown', Object.assign({ key: 'Enter', bubbles: true, cancelable: true }, init)); el.dispatchEvent(e); return e; };
  return { w, $, change, key, errors };
}

test('欄を離れたときに変換し、input と jpinput:convert を出す', () => {
  const { w, $, change } = page('<input id="a" data-jpinput="tel">');
  const a = $('#a'), log = [];
  a.addEventListener('input', () => log.push('input'));
  a.addEventListener('jpinput:convert', e => log.push(e.detail.before + '>' + e.detail.after));
  a.value = '０９０１２３４５６７８'; change(a);
  assert.equal(a.value, '090-1234-5678'); assert.deepEqual(log, ['input', '０９０１２３４５６７８>090-1234-5678']);
  assert.equal(typeof w.JpInput.convert, 'function');
});

test('検査に通らないと setCustomValidity と aria-invalid、直すと戻る', () => {
  const { $, change, w } = page('<input id="a" data-jpinput="zip" data-jpinput-check="zip" data-jpinput-error="#e"><p id="e"></p>');
  const a = $('#a');
  a.value = '12345'; change(a);
  assert.equal(a.validity.customError, true); assert.equal(a.getAttribute('aria-invalid'), 'true');
  assert.match($('#e').textContent, /郵便番号/); assert.equal(a.getAttribute('aria-describedby'), 'e');
  a.value = '1234567'; a.dispatchEvent(new w.Event('input', { bubbles: true }));
  assert.equal(a.validity.customError, false); assert.equal(a.hasAttribute('aria-invalid'), false); assert.equal($('#e').textContent, '');
});

test('エラー文の上書き', () => {
  const { $, change } = page('<input id="a" data-jpinput-check="katakana" data-jpinput-message="カタカナでお願いします">');
  $('#a').value = 'abc'; change($('#a'));
  assert.equal($('#a').validationMessage, 'カタカナでお願いします');
});

test('セレクタの書き間違いや未対応の名前でも止まらない', () => {
  const p = page('<input id="a" data-jpinput="nai tel" data-jpinput-check="tel" data-jpinput-error="#[bad">');
  const orig = p.w.console.error; const seen = []; p.w.console.error = e => seen.push(String(e));
  p.$('#a').value = 'x'; p.change(p.$('#a'));
  p.w.console.error = orig;
  assert.equal(p.$('#a').value, 'x'); assert.equal(p.$('#a').validity.customError, true);
  assert.ok(seen.some(s => /未対応の変換/.test(s))); assert.ok(seen.some(s => /セレクタ/.test(s)));
});

test('type=password や readonly の欄は触らない', () => {
  const { $, change } = page('<input id="p" type="password" data-jpinput="half"><input id="r" readonly data-jpinput="half" value="ＡＢ">');
  $('#p').value = 'ＡＢ'; change($('#p')); change($('#r'));
  assert.equal($('#p').value, 'ＡＢ'); assert.equal($('#r').value, 'ＡＢ');
});

test('JpInput.apply(form) は form 属性で外に置いた欄も含め、結果を返す', () => {
  const { w, $ } = page('<form id="f"><input data-jpinput="zip" data-jpinput-check="zip" value="１２３４５６７"></form><input id="o" form="f" data-jpinput-check="tel" value="abc">');
  assert.equal(w.JpInput.apply($('#f')), false);
  assert.equal($('#f input').value, '123-4567'); assert.equal($('#o').validity.customError, true);
  $('#o').value = '03-1234-5678'; assert.equal(w.JpInput.validate($('#f')), true);
});

test('送信ボタンを押した時点で、触っていない欄も整える', () => {
  const { $ } = page('<form id="f"><input name="t" data-jpinput="tel" value="０３１２３４５６７８"><button id="b">送信</button></form>');
  $('#f').addEventListener('submit', e => e.preventDefault());
  $('#b').click();
  assert.equal($('input').value, '03-1234-5678');
});

test('requestSubmit() でも整え、問題があれば送信を止める', () => {
  const { $, w } = page('<form id="f"><input data-jpinput="half" data-jpinput-check="alnum" value="ａｂ－"></form>');
  let sent = 0; $('#f').addEventListener('submit', e => { if (!e.defaultPrevented) sent++; e.preventDefault(); });
  $('#f').requestSubmit();
  assert.equal($('input').value, 'ab-'); assert.equal(sent, 0);
  $('input').value = 'ab'; $('input').dispatchEvent(new w.Event('input', { bubbles: true }));
  $('#f').requestSubmit(); assert.equal(sent, 1);
});

test('novalidate の form は止めない', () => {
  const { $ } = page('<form id="f" novalidate><input data-jpinput-check="alnum" value="あ"></form>');
  let sent = 0; $('#f').addEventListener('submit', e => { if (!e.defaultPrevented) sent++; e.preventDefault(); });
  $('#f').requestSubmit(); assert.equal(sent, 1);
});

test('Enter: next で次の欄へ、Shift で前へ、none で送信しない', () => {
  const { $, key, w } = page('<form data-jpinput-enter="next"><input id="a"><input type="hidden"><input id="r" readonly><select id="b"><option>1</option></select><input id="c"></form><form data-jpinput-enter="none"><input id="n"></form>');
  $('#a').focus(); const e = key($('#a'));
  assert.equal(e.defaultPrevented, true); assert.equal(w.document.activeElement.id, 'b');
  $('#c').focus(); key($('#c'), { shiftKey: true }); assert.equal(w.document.activeElement.id, 'b');
  assert.equal(key($('#n')).defaultPrevented, true);
});

test('IME の変換確定の Enter では動かない', () => {
  const { $, key, w } = page('<form data-jpinput-enter="next"><input id="a"><input id="b"></form>');
  $('#a').focus();
  const e = key($('#a'), { isComposing: true });
  assert.equal(e.defaultPrevented, false); assert.equal(w.document.activeElement.id, 'a');
});

test('data-jpinput-ime で確定の Enter をほかのスクリプトに渡さない', () => {
  const { $, key, w } = page('<form data-jpinput-ime><input id="a"></form>');
  let got = 0; $('#a').addEventListener('keydown', () => got++);
  $('#a').dispatchEvent(new w.CompositionEvent('compositionstart', { bubbles: true }));
  key($('#a')); assert.equal(got, 0);
  $('#a').dispatchEvent(new w.CompositionEvent('compositionend', { bubbles: true }));
  key($('#a'), { keyCode: 229 }); assert.equal(got, 0);
});

test('二重送信の防止と解除', async () => {
  const { $, w } = page('<form id="f" data-jpinput-once="0.05"><button id="b">送信</button></form>');
  const f = $('#f'); let sent = 0;
  f.addEventListener('submit', () => { sent++; });     // 送信そのものは jsdom では行われない
  const fire = () => { const e = new w.SubmitEvent('submit', { bubbles: true, cancelable: true }); f.dispatchEvent(e); return e; };
  assert.equal(fire().defaultPrevented, false); assert.equal(f.getAttribute('aria-busy'), 'true');
  assert.equal(fire().defaultPrevented, true);
  await new Promise(r => setTimeout(r, 120));
  assert.equal(f.hasAttribute('aria-busy'), false); assert.equal(fire().defaultPrevented, false);
  w.JpInput.release(f); assert.equal(fire().defaultPrevented, false); assert.equal(sent, 4);
});

test('JS で送信を止めている form はロックしない', () => {
  const { $, w } = page('<form id="f" data-jpinput-once></form>');
  $('#f').addEventListener('submit', e => e.preventDefault());
  $('#f').dispatchEvent(new w.SubmitEvent('submit', { bubbles: true, cancelable: true }));
  assert.equal($('#f').hasAttribute('aria-busy'), false);
});

test('文字数の表示（読み込み時・入力時・幅の上限）', () => {
  const { $, w } = page('<input id="a" data-jpinput-maxwidth="6" data-jpinput-counter="#c" value="山田"><span id="c"></span><textarea id="t" data-jpinput-counter="#d">ab😀</textarea><span id="d"></span>');
  assert.equal($('#c').textContent, '4 / 6'); assert.equal($('#d').textContent, '3');
  $('#a').value = '山田太郎'; $('#a').dispatchEvent(new w.Event('input', { bubbles: true }));
  assert.equal($('#c').textContent, '8 / 6'); assert.equal($('#c').hasAttribute('data-over'), true);
});

test('jpinput:validate イベント', () => {
  const { $, change } = page('<input id="a" data-jpinput-check="digits">');
  let d; $('#a').addEventListener('jpinput:validate', e => { d = e.detail; });
  $('#a').value = 'x'; change($('#a'));
  assert.equal(d.valid, false); assert.match(d.message, /数字/);
});
