import { readFileSync, writeFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url));
const encode = data => Buffer.from(data).toString('base64');
const src = read('index.html').toString();
if (!src.includes('<body data-recipient=')) throw Error('未找到收礼人设置');
if (!src.includes('id="trackTitle"')) throw Error('未找到在线歌名');
// 只嵌入干净的页面模板，避免混入本机目录或上次发布的照片。
const assets = {
  'index.html': encode(src.replace('<body ', '<body data-gallery="photos.json" ')),
  '404.html': encode(read('404.html')),
  '_headers': encode(read('_headers'))
};
const page = read('album.template.html').toString()
  .replace('__ZIP__', () => read('zip.mjs').toString().replace('export function* zipParts', 'function* zipParts'))
  .replace('__TREE__', encode(read('docs/album-tree.webp')))
  .replace('__SITE__', JSON.stringify(assets));
writeFileSync(new URL('album-maker.html', import.meta.url), page);
console.log('双击 album-maker.html 即可离线制作公开相册。');

// GitHub Pages 只发布 docs。预览入口使用相对链接，正式交付的贺卡保持独立。
const demo = src.replace('<body ', '<body data-gallery="" ')
  .replace('</body>', () => read('preview-nav.html').toString() + '</body>');
const online = page.replace('</p></div></header>',
  '</p><a href="./index.html" target="_blank" rel="noopener">查看圣诞树演示 ↗</a></div></header>');
if (!demo.includes('href="./album-maker.html"') || !online.includes('href="./index.html"')) {
  throw Error('请检查 GitHub Pages 预览入口');
}
writeFileSync(new URL('docs/index.html', import.meta.url), demo);
writeFileSync(new URL('docs/album-maker.html', import.meta.url), online);
writeFileSync(new URL('docs/.nojekyll', import.meta.url), '');
console.log('已同步 docs/ 下的 GitHub Pages 演示和在线工具。');
