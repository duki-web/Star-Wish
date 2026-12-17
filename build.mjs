import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const source = join(root, 'public-photos');
const limit = 25 * 1024 * 1024;
const images = existsSync(source) ? readdirSync(source, { withFileTypes: true })
  .filter(file => file.isFile() && !file.name.startsWith('.') && /[.](jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name))
  .map(file => file.name).sort() : [];

if (images.length > 120) console.warn('仅发布按文件名排序的前 120 张公开图片。');
const gallery = images.slice(0, 120).map((name, i) => {
  if (statSync(join(source, name)).size > limit) throw new Error(name + ' 超过 25 MiB，请压缩后重新构建。');
  return { name, url: 'gallery/' + (i + 1) + extname(name).toLowerCase() };
});
const html = readFileSync(join(root, 'index.html'), 'utf8');
if (!html.includes('<body ')) throw new Error('缺少用于配置相册的 body 标签');
const manifest = gallery.length ? 'photos.json' : '';
const page = html.replace('<body ', '<body data-gallery="' + manifest + '" ');
if (Buffer.byteLength(page) > limit) throw new Error('首页超过 25 MiB');

// 只发布静态页面和公开图片，避免残留已经移除的照片。
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const file of ['404.html', '_headers']) copyFileSync(join(root, file), join(dist, file));
writeFileSync(join(dist, 'index.html'), page);
writeFileSync(join(dist, 'photos.json'), JSON.stringify(gallery, null, 2) + String.fromCharCode(10));
if (gallery.length) mkdirSync(join(dist, 'gallery'));
for (const { name, url } of gallery) copyFileSync(join(source, name), join(dist, url));
console.log('已生成 dist/，公开照片 ' + gallery.length + ' 张。');
