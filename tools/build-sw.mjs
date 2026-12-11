// 產生 sw.js 的預先快取清單與版本號（說明見 AGENTS.md「PWA 與離線」）。
//   node tools/build-sw.mjs          改寫 sw.js
//   node tools/build-sw.mjs check    只檢查 sw.js 是不是最新的（不改檔）
// 改了頁面、題庫、圖示或音檔之後都要跑一次再 commit。
// VERSION 是頁面、題庫、圖示內容的雜湊；AUDIO_VERSION 是所有音檔內容的雜湊，
// 音檔有重做時才會變，手機上存過的舊音檔才會清掉重新下載。
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

// 安裝時就存起來的檔案（音檔不在這裡，點過才存）
const ENTRIES = [
  'index.html',
  'vocab-quiz.html',
  'grammar-practice.html',
  'grammar-exam.html',
  'pwa.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'data',
];

function walk(p) {
  const full = join(root, p);
  if (statSync(full).isDirectory()) {
    return readdirSync(full).sort().flatMap((name) => walk(join(p, name)));
  }
  return [p.split(sep).join('/')];
}

function hashFiles(files) {
  const hash = createHash('sha256');
  for (const f of files) {
    const buf = readFileSync(join(root, f));
    hash.update(f);
    // 文字檔把 CRLF 當 LF 算，Windows 上 git 的換行轉換不會讓版本號亂變
    hash.update(/\.(png|mp3)$/.test(f) ? buf : buf.toString('utf8').replace(/\r\n/g, '\n'));
  }
  return hash.digest('hex').slice(0, 10);
}

const assets = ENTRIES.flatMap(walk);
const version = hashFiles(assets);
const audioVersion = hashFiles(walk('audio'));
const block = [
  '// ==== 以下由 tools/build-sw.mjs 產生，請勿手改 ====',
  `const VERSION = '${version}';`,
  `const AUDIO_VERSION = '${audioVersion}';`,
  'const ASSETS = [',
  ...assets.map((a) => `  '${a}',`),
  '];',
  '// ==== 產生區結束 ====',
].join('\n');

const swPath = join(root, 'sw.js');
const src = readFileSync(swPath, 'utf8').replace(/\r\n/g, '\n');
const re = /\/\/ ==== 以下由 tools\/build-sw\.mjs 產生[\s\S]*?\/\/ ==== 產生區結束 ====/;
if (!re.test(src)) throw new Error('sw.js 找不到產生區標記');
const out = src.replace(re, block);

if (process.argv[2] === 'check') {
  if (out === src) {
    console.log(`sw.js 是最新的：版本 ${version}，音檔版本 ${audioVersion}`);
  } else {
    console.error('sw.js 不是最新的，請執行 node tools/build-sw.mjs');
    process.exit(1);
  }
} else {
  writeFileSync(swPath, out);
  console.log(`sw.js 已更新：版本 ${version}，音檔版本 ${audioVersion}，預先快取 ${assets.length} 個檔案`);
}
