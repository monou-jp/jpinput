/*!
 * JpInput v1.1.0 - 日本語フォームの入力ゆれを、属性だけで整えるライブラリ
 * Copyright (c) 2026 門王 (https://monou.jp)
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 *
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * 3. Neither the name of the copyright holder nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
(function (root, factory) {
    'use strict';
    var api = factory(root);
    if (typeof module === 'object' && module.exports) module.exports = api;
    else if (root) root.JpInput = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function (window) {
    'use strict';

    var document = window && window.document;
    var VERSION = '1.1.0';
    var DASH = /[‐‑‒–—―−－ｰ─━﹣]/g;
    var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

    // ---------- 変換 ----------
    var HK = 'ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ｡｢｣､･ﾞﾟ';
    var FK = 'ヲァィゥェォャュョッーアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン。「」、・゛゜';
    var toFull = {}, toHalf = {}, i;
    for (i = 0; i < HK.length; i++) { toFull[HK[i]] = FK[i]; toHalf[FK[i]] = HK[i]; }
    'ガギグゲゴザジズゼゾダヂヅデドバビブベボヴヷヺ'.split('').forEach(function (c, n) {
        var h = 'ｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾊﾋﾌﾍﾎｳﾜｦ'[n] + 'ﾞ'; toFull[h] = c; toHalf[c] = h;
    });
    'パピプペポ'.split('').forEach(function (c, n) { var h = 'ﾊﾋﾌﾍﾎ'[n] + 'ﾟ'; toFull[h] = c; toHalf[c] = h; });

    var NOKISHU = {
        '㈱': '(株)', '㈲': '(有)', '㈹': '(代)', '№': 'No.', '℡': 'TEL', '㏍': 'K.K.', '㍾': '明治', '㍽': '大正', '㍼': '昭和', '㍻': '平成', '㋿': '令和',
        '㎜': 'mm', '㎝': 'cm', '㎞': 'km', '㎎': 'mg', '㎏': 'kg', '㏄': 'cc', '㎡': 'm2', '㍉': 'ミリ', '㌔': 'キロ', '㌢': 'センチ', '㍍': 'メートル', '㌘': 'グラム', '㍑': 'リットル', '㌫': 'パーセント'
    };
    // 和暦の元年 - 1。頭文字（M/T/S/H/R）でも書ける
    var ERA = { '明治': 1867, '大正': 1911, '昭和': 1925, '平成': 1988, '令和': 2018, M: 1867, T: 1911, S: 1925, H: 1988, R: 2018 };

    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    function realDate(y, m, d) {
        var t = new Date(Date.UTC(y, m - 1, d));
        return y >= 1000 && t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
    }

    var pipes = {
        trim: function (s) { return s.replace(/^[\s　]+|[\s　]+$/g, ''); },
        nospace: function (s) { return s.replace(/[\s　]+/g, ''); },
        space: function (s) { return s.replace(/[ \t 　]+/g, ' '); },          // 連続した空白・全角空白を半角1つに
        fullspace: function (s) { return s.replace(/[ \t 　]+/g, '　'); },    // 同じく全角1つに（姓名の間など）
        half: function (s) { return s.replace(/[！-～]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/　/g, ' ').replace(/￥/g, '¥'); },
        full: function (s) { return pipes.fullkana(s).replace(/[!-~]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0xFEE0); }).replace(/ /g, '　'); },
        fullkana: function (s) { return s.replace(/[ｳｶ-ﾄﾊ-ﾎﾜｦ]ﾞ|[ﾊ-ﾎ]ﾟ|[｡-ﾟ]/g, function (c) { return toFull[c] || c; }); },
        halfkana: function (s) { return pipes.katakana(s).replace(/[ァ-ヴヷヺー。「」、・゛゜]/g, function (c) { return toHalf[c] || c; }); },
        katakana: function (s) { return pipes.fullkana(s).replace(/[ぁ-ゖゝゞ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }); },
        hiragana: function (s) { return pipes.fullkana(s).replace(/[ァ-ヶヽヾ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); },
        hyphen: function (s) {
            // 数字・英字にはさまれた長音「ー」もハイフンとみなす（カナの長音は残す）
            return s.replace(DASH, '-').replace(/([0-9A-Za-z０-９Ａ-Ｚａ-ｚ])ー(?=[0-9A-Za-z０-９Ａ-Ｚａ-ｚ])/g, '$1-');
        },
        nohyphen: function (s) { return pipes.hyphen(s).replace(/-/g, ''); },
        upper: function (s) { return s.toUpperCase(); },
        lower: function (s) { return s.toLowerCase(); },
        digits: function (s) { return pipes.half(s).replace(/\D/g, ''); },
        oneline: function (s) { return s.replace(/[\r\n]+/g, ' '); },
        nokishu: function (s) {
            return s.replace(/[①-⑳]/g, function (c) { return '(' + (c.charCodeAt(0) - 0x2460 + 1) + ')'; })
                .replace(/[Ⅰ-Ⅻ]/g, function (c) { return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][c.charCodeAt(0) - 0x2160]; })
                .replace(/[\s\S]/g, function (c) { return NOKISHU[c] || c; });
        },
        // 絵文字・異体字セレクタ・サロゲートペアの文字（𠮷 など）を取り除く。Shift_JIS の基幹システムへ渡す欄向け
        noemoji: function (s) { return s.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[︎️‍⃣]/g, ''); },
        number: function (s) {       // １，２００円 → 1200（数値として読めなければ触らない）
            var t = pipes.nospace(pipes.half(pipes.hyphen(s))).replace(/^([+-]?)[¥\\$]/, '$1').replace(/[円,]/g, '').replace(/^[△▲]/, '-');
            return /^[+-]?\d+(\.\d+)?$/.test(t) ? t : s;
        },
        comma: function (s) {
            var t = pipes.number(s), m = /^([+-]?)(\d+)(\.\d+)?$/.exec(t), d, k, out = '';
            if (!m) return s;
            d = m[2];                       // 正規表現の先読みは桁数の2乗かかるため、ループで区切る
            for (k = d.length; k > 3; k -= 3) out = ',' + d.slice(k - 3, k) + out;
            return m[1] + d.slice(0, k) + out + (m[3] || '');
        },
        email: function (s) { return pipes.nospace(pipes.half(s.replace(/[＠]/g, '@').replace(DASH, '-'))); },
        zip: function (s) {
            var t = pipes.half(pipes.hyphen(s)).replace(/^[\s〒]+/, '').replace(/[\s-]/g, '');
            return /^\d{7}$/.test(t) ? t.slice(0, 3) + '-' + t.slice(3) : pipes.trim(s);
        },
        // 区切り位置が番号だけで決まるものだけハイフンを補う。市外局番は桁数が地域で違うため推測しない
        tel: function (s) {
            var t = pipes.trim(pipes.half(pipes.hyphen(s)));
            if (/^\+/.test(t)) return t.replace(/[^\d+\- ]/g, '');
            t = t.replace(/^\(?(\d{2,5})\)\s*/, '$1-').replace(/\((\d{1,4})\)/, '-$1-').replace(/[\s.]+/g, '-').replace(/-+/g, '-');
            var d = t.replace(/-/g, '');
            if (!/^0\d{8,10}$/.test(d)) return t;
            if (/^0[5-9]0[1-9]\d{7}$/.test(d)) return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
            if (/^(0120|0570|0990)\d{6}$/.test(d)) return d.slice(0, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7);
            if (/^0800\d{7}$/.test(d)) return d.slice(0, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7);
            if (/^0[36]\d{8}$/.test(d)) return d.slice(0, 2) + '-' + d.slice(2, 6) + '-' + d.slice(6);
            return t;
        },
        // 令和6年4月1日 / R6.4.1 / 2024年4月1日 / 2024/4/1 / 20240401 → 2024-04-01（実在しない日付は触らない）
        date: function (s) {
            var t = pipes.nospace(pipes.half(pipes.hyphen(s))), m, y;
            if ((m = /^(明治|大正|昭和|平成|令和|[MTSHRmtshr])\.?(元|\d{1,2})[年.\/-](\d{1,2})[月.\/-](\d{1,2})日?$/.exec(t))) {
                y = ERA[m[1].toUpperCase()] + (m[2] === '元' ? 1 : +m[2]);
            } else if ((m = /^(\d{4})[年.\/-](\d{1,2})[月.\/-](\d{1,2})日?$/.exec(t) || /^(\d{4})(\d{2})(\d{2})$/.exec(t))) {
                y = +m[1];
            } else return s;
            var mo = +m[m.length - 2], d = +m[m.length - 1];
            return realDate(y, mo, d) ? y + '-' + pad2(mo) + '-' + pad2(d) : s;
        }
    };
    var presets = { name: 'trim fullkana fullspace', kana: 'trim katakana fullspace', address: 'trim fullkana hyphen space', code: 'half hyphen nospace' };

    function names(spec) { return Array.isArray(spec) ? spec : String(spec || '').trim().split(/[\s,]+/).filter(Boolean); }
    function convert(value, spec, depth) {
        if ((depth = depth || 0) > 8) throw new Error('JpInput: 組み合わせの入れ子が深すぎます');
        return names(spec).reduce(function (v, name) {
            if (has(presets, name)) return convert(v, presets[name], depth + 1);
            if (!has(pipes, name) || typeof pipes[name] !== 'function') throw new Error('JpInput: 未対応の変換です: ' + name);
            return String(pipes[name](v));
        }, String(value == null ? '' : value));
    }

    // ---------- 検査 ----------
    function houjin(s) {      // 法人番号の検査数字
        if (!/^\d{13}$/.test(s)) return false;
        var sum = 0, n;
        for (n = 1; n <= 12; n++) sum += +s[13 - n] * (n % 2 ? 1 : 2);
        return +s[0] === 9 - sum % 9;
    }
    var checks = {
        tel: { test: function (s) { var d = s.replace(/[-\s]/g, ''); return /^\+\d{8,15}$/.test(d) || (/^0\d{9,10}$/.test(d) && /^[\d-]+$/.test(s)); }, message: '電話番号を正しく入力してください（例: 03-1234-5678）' },
        zip: { test: function (s) { return /^\d{3}-?\d{4}$/.test(s); }, message: '郵便番号は7桁で入力してください（例: 123-4567）' },
        email: { test: function (s) { return s.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(s) && !/[^\x21-\x7E]/.test(s); }, message: 'メールアドレスを正しく入力してください' },
        katakana: { test: function (s) { return /^[ァ-ヺー・ヽヾ\s　]+$/.test(s); }, message: '全角カタカナで入力してください' },
        hiragana: { test: function (s) { return /^[ぁ-ゖー・ゝゞ\s　]+$/.test(s); }, message: 'ひらがなで入力してください' },
        halfkana: { test: function (s) { return /^[ｦ-ﾟ ]+$/.test(s); }, message: '半角カタカナで入力してください' },
        number: { test: function (s) { return /^[+-]?(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(s); }, message: '数字で入力してください' },
        digits: { test: function (s) { return /^\d+$/.test(s); }, message: '数字のみで入力してください' },
        alnum: { test: function (s) { return /^[0-9A-Za-z]+$/.test(s); }, message: '半角英数字で入力してください' },
        ascii: { test: function (s) { return /^[\x20-\x7E]+$/.test(s); }, message: '半角英数字・記号で入力してください' },
        zenkaku: { test: function (s) { return !/[\x00-\x7E｡-ﾟ]/.test(s); }, message: '全角で入力してください' },
        noemoji: { test: function (s) { return s === pipes.noemoji(s); }, message: '絵文字や一部の漢字（𠮷 など）は使えません' },
        date: { test: function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return !!m && realDate(+m[1], +m[2], +m[3]); }, message: '日付を正しく入力してください（例: 2024-04-01）' },
        houjin: { test: houjin, message: '法人番号（13桁）が正しくありません' },
        invoice: { test: function (s) { return /^T[1-9]\d{12}$/.test(s); }, message: '登録番号は「T」と13桁の数字で入力してください' }
    };
    // 半角=1、全角=2 で数えた幅（文字数制限が「全角20・半角40」のような基幹システム向け）
    function width(s) {
        var n = 0, k = 0, c;
        s = String(s == null ? '' : s);
        for (; k < s.length; k++) {
            c = s.codePointAt(k);
            if (c > 0xFFFF) k++;
            n += c < 0x80 || (c >= 0xFF61 && c <= 0xFF9F) ? 1 : 2;
        }
        return n;
    }
    function check(value, spec, maxWidth) {
        var s = String(value == null ? '' : value), list = names(spec), k;
        if (s === '') return '';
        for (k = 0; k < list.length; k++) {
            if (!has(checks, list[k])) throw new Error('JpInput: 未対応の検査です: ' + list[k]);
            if (!checks[list[k]].test(s)) return checks[list[k]].message;
        }
        if (maxWidth && width(s) > maxWidth) return '全角' + Math.floor(maxWidth / 2) + '文字（半角' + maxWidth + '文字）以内で入力してください';
        return '';
    }

    var api = { version: VERSION, convert: convert, check: check, width: width, pipes: pipes, presets: presets, checks: checks };
    if (!document) return api;

    // ---------- 入力欄 ----------
    var SEL = ['', '-check', '-maxwidth', '-counter'].map(function (a) { return 'input[data-jpinput' + a + '],textarea[data-jpinput' + a + ']'; }).join(',');
    var SKIP = /^(password|file|checkbox|radio|hidden|range|color|number|date|time|month|week|datetime-local|submit|button|reset|image)$/;

    function warn(e) { if (window.console) window.console.error(e); }
    function target(node, attr) {     // セレクタの書き間違いで処理全体が止まらないようにする
        var sel = node.getAttribute(attr);
        try { return sel ? document.querySelector(sel) : null; } catch (e) { warn(new Error('JpInput: ' + attr + ' のセレクタが正しくありません: ' + sel)); return null; }
    }
    function setNative(node, v) {      // React などが値の変化に気づけるよう、素の setter を使う
        var proto = node.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(node, v);
    }
    function maxWidth(node) { return +node.getAttribute('data-jpinput-maxwidth') || 0; }
    function count(node) {
        var out = target(node, 'data-jpinput-counter');
        if (!out) return;
        var max = maxWidth(node), n = max ? width(node.value) : Array.from(node.value).length;
        out.textContent = max ? n + ' / ' + max : String(n);
        if (max && n > max) out.setAttribute('data-over', ''); else out.removeAttribute('data-over');
    }
    function validate(node) {
        var msg;
        try { msg = check(node.value, node.getAttribute('data-jpinput-check'), maxWidth(node)); } catch (e) { warn(e); msg = ''; }
        if (msg) msg = node.getAttribute('data-jpinput-message') || msg;
        if (msg) { node.setCustomValidity(msg); node.__jpBad = true; node.setAttribute('aria-invalid', 'true'); }
        else if (node.__jpBad) { node.setCustomValidity(''); node.__jpBad = false; node.removeAttribute('aria-invalid'); }
        var out = target(node, 'data-jpinput-error');
        if (out) {
            out.textContent = msg;
            if (out.id && !(' ' + (node.getAttribute('aria-describedby') || '') + ' ').includes(' ' + out.id + ' '))
                node.setAttribute('aria-describedby', ((node.getAttribute('aria-describedby') || '') + ' ' + out.id).trim());
        }
        node.dispatchEvent(new CustomEvent('jpinput:validate', { bubbles: true, detail: { valid: !msg, message: msg } }));
        return !msg;
    }
    function usable(node) { return node.matches && node.matches(SEL) && !SKIP.test(node.type) && !node.readOnly && !node.disabled; }
    function apply(node) {
        if (!usable(node)) return true;
        var before = node.value, after = before;
        try { after = convert(before, node.getAttribute('data-jpinput')); } catch (e) { warn(e); }
        if (after !== before) {
            setNative(node, after);
            node.dispatchEvent(new Event('input', { bubbles: true }));
            node.dispatchEvent(new CustomEvent('jpinput:convert', { bubbles: true, detail: { before: before, after: after } }));
        }
        count(node);
        return validate(node);
    }
    function fields(rootNode) {
        // form は form="..." 属性で外に置かれた欄も含めるため elements を使う
        var list = rootNode.tagName === 'FORM' ? Array.prototype.slice.call(rootNode.elements) : Array.prototype.slice.call(rootNode.querySelectorAll(SEL));
        if (rootNode.tagName !== 'FORM' && rootNode.matches && rootNode.matches(SEL)) list.unshift(rootNode);
        return list;
    }
    // 変換と検査をまとめて行う。すべて問題なければ true
    api.apply = function (rootNode) {
        var ok = true;
        fields(rootNode || document).forEach(function (n) { if (!apply(n)) ok = false; });
        return ok;
    };
    api.validate = api.apply;

    // 変換は欄を離れたとき（change）だけ。入力の途中で書き換えるとカーソルが飛び、IME の変換も壊れる
    window.addEventListener('change', function (e) { if (e.target && e.target.matches) apply(e.target); }, true);
    window.addEventListener('input', function (e) {
        var t = e.target;
        if (!t || !t.matches || !t.matches(SEL)) return;
        if (t.hasAttribute('data-jpinput-counter')) count(t);
        if (t.__jpBad && !e.isComposing) validate(t);
    }, true);
    // Enter での送信は change の前に検証が走ることがあるため、送信ボタン・Enter の時点でも整える
    window.addEventListener('click', function (e) {
        var b = e.target && e.target.closest && e.target.closest('button,input[type=submit],input[type=image]');
        if (b && b.form && b.type !== 'button' && b.type !== 'reset') api.apply(b.form);
    }, true);
    // requestSubmit() など、ボタンを通らない送信でも整える。問題があれば送信を止める
    window.addEventListener('submit', function (e) {
        var f = e.target, s = e.submitter;
        if (!f || f.tagName !== 'FORM') return;
        if (!api.apply(f) && !f.noValidate && !(s && s.formNoValidate)) {
            e.preventDefault();
            if (f.reportValidity) f.reportValidity();
        }
    }, true);

    // ---------- Enter と IME ----------
    var composing = false, endedAt = 0;
    window.addEventListener('compositionstart', function () { composing = true; }, true);
    window.addEventListener('compositionend', function (e) { composing = false; endedAt = e.timeStamp; }, true);
    window.addEventListener('focusout', function () { composing = false; }, true);   // 変換中に欄を離れたときに残らないように
    window.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        var t = e.target, form = t && t.form;
        // 変換確定の Enter。Safari は確定後に keyCode 229 の keydown が届く
        if (e.isComposing || composing || (e.keyCode === 229 && e.timeStamp - endedAt < 500)) {
            if (form && form.hasAttribute('data-jpinput-ime')) { e.stopPropagation(); if (!e.isComposing && !composing) e.preventDefault(); }
            return;
        }
        if (!form || t.tagName !== 'INPUT' || /^(submit|button|image|reset|file)$/.test(t.type)) return;
        var mode = form.getAttribute('data-jpinput-enter');       // next: 次の欄へ / none: 何もしない
        if (mode === 'none') e.preventDefault();
        else if (mode === 'next') {
            e.preventDefault();
            var list = Array.prototype.filter.call(form.elements, function (x) {
                return x.tagName !== 'FIELDSET' && x.tagName !== 'OUTPUT' && x.type !== 'hidden' && !x.disabled && !x.readOnly && x.tabIndex >= 0 && x.getClientRects().length;
            });
            var n = list[list.indexOf(t) + (e.shiftKey ? -1 : 1)];
            if (n) { n.focus(); if (n.select && n.tagName === 'INPUT' && !SKIP.test(n.type)) n.select(); }
        } else api.apply(form);
    }, true);

    // ---------- 二重送信の防止 ----------
    document.addEventListener('submit', function (e) {
        var f = e.target;
        if (!f || !f.hasAttribute || !f.hasAttribute('data-jpinput-once')) return;
        if (f.__jpSent) { e.preventDefault(); return; }
        if (e.defaultPrevented) return;                 // JS で送信を止めている（非同期送信など）場合は関与しない
        f.__jpSent = true;
        var sec = +f.getAttribute('data-jpinput-once') || 15;
        f.setAttribute('aria-busy', 'true');
        clearTimeout(f.__jpTimer);
        f.__jpTimer = setTimeout(function () { release(f); }, sec * 1000);      // 通信エラーで画面が残ったときに押せるよう戻す
    });
    function release(f) { clearTimeout(f.__jpTimer); f.__jpSent = false; f.removeAttribute('aria-busy'); }
    api.release = release;
    window.addEventListener('pageshow', function (e) {
        if (e.persisted) Array.prototype.forEach.call(document.querySelectorAll('form[data-jpinput-once]'), release);
    });

    // 文字数の表示は、読み込んだ時点の値でも出しておく
    function initCounters() { Array.prototype.forEach.call(document.querySelectorAll('[data-jpinput-counter]'), count); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCounters);
    else initCounters();

    return api;
});
