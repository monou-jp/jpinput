#!/usr/bin/env node
// src/ から dist/ を作り、GitHub Pages（docs/）にも同じものを置く
//   node scripts/build.js          ビルド
//   node scripts/build.js --check  dist/ と docs/ が src/ と合っているかだけ確認（CI 用）
'use strict';
const fs = require('node:fs'), path = require('node:path');
const { minify } = require('terser');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const check = process.argv.includes('--check');

(async () => {
  const src = read('src/jpinput.js');
  const v = /var VERSION = '([^']+)'/.exec(src);
  if (!v || v[1] !== pkg.version || !src.includes('JpInput v' + pkg.version + ' '))
    throw new Error('src/jpinput.js の版（VERSION と先頭のコメント）を package.json の ' + pkg.version + ' に合わせてください');

  const min = await minify(src, {
    compress: { passes: 2 },
    mangle: true,
    format: { comments: false, preamble: '/*! JpInput v' + pkg.version + ' | (c) 2026 門王 (https://monou.jp) | BSD-3-Clause */', ascii_only: false }
  });

  const out = {
    'dist/jpinput.js': src,
    'dist/jpinput.min.js': min.code + '\n',
    'dist/jpinput.d.ts': read('src/jpinput.d.ts'),
    'docs/jpinput.js': src,
    'docs/jpinput.min.js': min.code + '\n'
  };

  let stale = [];
  for (const [file, body] of Object.entries(out)) {
    const full = path.join(root, file);
    const now = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
    if (now === body) continue;
    if (check) { stale.push(file); continue; }
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body);
    console.log('wrote', file, (Buffer.byteLength(body) / 1024).toFixed(1) + 'KB');
  }
  if (stale.length) {
    console.error('次のファイルが src/ と合っていません。npm run build を実行してください:\n  ' + stale.join('\n  '));
    process.exit(1);
  }
  const gz = require('node:zlib').gzipSync(min.code).length;
  console.log((check ? 'ok: ' : '') + 'jpinput.min.js ' + (Buffer.byteLength(min.code) / 1024).toFixed(1) + 'KB (gzip ' + (gz / 1024).toFixed(1) + 'KB)');
})().catch(e => { console.error(e.message || e); process.exit(1); });
