/**
 * 把 index.html、css/style.css、js/app.js 和 favicon 合并为一个可离线分发的单文件 HTML。
 * 用法（在项目根目录或任意目录）：node scripts/build-standalone.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'index.html');
const cssPath = path.join(root, 'css', 'style.css');
const jsPath = path.join(root, 'js', 'app.js');
const faviconPath = path.join(root, 'assets', 'favicon.svg');
const outputPath = path.join(root, 'water-alarm-lab-standalone.html');

let html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');
const js = fs.readFileSync(jsPath, 'utf8');
const favicon = fs.readFileSync(faviconPath, 'utf8');
const faviconUri = `data:image/svg+xml,${encodeURIComponent(favicon.trim())}`;

const faviconLink = '<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">';
const cssLink = '<link rel="stylesheet" href="css/style.css">';
const scriptTag = '<script src="js/app.js"></script>';

for (const [needle, label] of [[faviconLink, 'favicon link'], [cssLink, 'stylesheet link'], [scriptTag, 'script tag']]) {
  if (!html.includes(needle)) throw new Error(`index.html 中找不到 ${label}：${needle}`);
}

html = html.replace(faviconLink, `<link rel="icon" href="${faviconUri}" type="image/svg+xml">`);
html = html.replace(cssLink, `<style>\n${css}\n  </style>`);
html = html.replace(scriptTag, `<script>\n${js}\n  </script>`);
html = html.replace(
  '<!DOCTYPE html>',
  '<!DOCTYPE html>\n<!-- 水位警报器 · 电路拼装实验室（单文件离线版，由 index.html / css/style.css / js/app.js 合并生成） -->',
);

if (html.includes('href="css/style.css"') || html.includes('src="js/app.js"') || html.includes('href="assets/favicon.svg"')) {
  throw new Error('单文件生成失败：仍存在外部资源引用');
}

fs.writeFileSync(outputPath, html, 'utf8');
console.log(`已生成 ${path.relative(process.cwd(), outputPath)}（${Buffer.byteLength(html, 'utf8')} 字节）`);
