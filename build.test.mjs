import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Script } from 'node:vm';
import { zipParts } from './zip.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'tree-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'docs'));
  for (const file of ['index.html', '404.html', '_headers', 'build.mjs', 'pack.mjs', 'zip.mjs',
    'make-album.mjs', 'preview-nav.html', 'album.template.html', 'docs/album-tree.webp']) {
    copyFileSync(new URL(file, import.meta.url), join(root, file));
  }
  const publish = join(root, 'public-photos');
  const dist = join(root, 'dist');
  const build = () => execFileSync(process.execPath, [join(root, 'build.mjs')], { stdio: 'pipe' });
  const list = () => JSON.parse(readFileSync(join(dist, 'photos.json'), 'utf8'));
  return { root, publish, dist, build, list };
}

test('工具嵌入最新页面，能解析自定义歌名且不会附带相册文件', t => {
  const { root, publish } = fixture(t);
  mkdirSync(publish);
  writeFileSync(join(publish, 'private.jpg'), 'hidden-content');
  const src = join(root, 'index.html');
  const html = readFileSync(src, 'utf8').replace(/(id="trackTitle"[^>]*>)[^<]*/, '$1新歌');
  writeFileSync(src, html);
  execFileSync(process.execPath, [join(root, 'make-album.mjs')]);
  const maker = readFileSync(join(root, 'album-maker.html'), 'utf8');
  const script = maker.match(/<script>(.*?)<[/]script>/s)[1];
  new Script(script);
  const files = JSON.parse(script.match(/const site = (.*?);/)[1]);
  assert.deepEqual(Object.keys(files).sort(), ['404.html', '_headers', 'index.html']);
  const site = Buffer.from(files['index.html'], 'base64').toString();
  assert.equal(site, html.replace('<body ', '<body data-gallery="photos.json" '));
  assert.ok(site.includes('>新歌</span>') && site.includes(' : onlineTitle;'));
  const demo = readFileSync(join(root,'docs','index.html'),'utf8');
  const online = readFileSync(join(root,'docs','album-maker.html'),'utf8');
  assert.ok(demo.includes('href="./album-maker.html"') && online.includes('href="./index.html"'));
  assert.ok(demo.includes('data-gallery=""') && !demo.includes('private.jpg'));
  assert.ok(!site.includes('maker-link') && !maker.includes('查看圣诞树演示'));
  assert.ok(existsSync(join(root,'docs','.nojekyll')));
});

test('ZIP 目录、长度和 CRC32 正确，文件名为 UTF-8', () => {
  const name = '雪.jpg';
  const bytes = Buffer.concat([...zipParts([[name, Buffer.from('123456789')]])]);
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
  assert.equal(bytes.readUInt16LE(6), 0x800);
  assert.equal(bytes.readUInt32LE(14), 0xcbf43926);
  assert.equal(bytes.readUInt32LE(18), 9);
  const offset = bytes.readUInt32LE(bytes.length - 6);
  assert.equal(bytes.readUInt32LE(offset), 0x02014b50);
  assert.equal(bytes.toString('utf8', 30, offset), name + '123456789');
  assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50);
});

test('部署包只含构建清单列出的文件', t => {
  const { root, publish, build, dist } = fixture(t);
  mkdirSync(publish);
  writeFileSync(join(publish, '雪.jpg'), 'public-image');
  build();
  writeFileSync(join(dist, 'secret.txt'), 'not-for-export');
  execFileSync(process.execPath, [join(root, 'pack.mjs')]);
  const bytes = readFileSync(join(root, 'christmas-tree-pages.zip'));
  assert.equal(bytes.readUInt16LE(bytes.length - 12), 5);
  assert.ok(bytes.includes('gallery/1.jpg') && bytes.includes('public-image'));
  assert.ok(!bytes.includes('not-for-export') && !bytes.includes('album-maker.html'));
});

test('默认构建排除私有目录，开场动画脚本完整且语法有效', t => {
  const { root, dist, build, list } = fixture(t);
  mkdirSync(join(root, 'photos'));
  writeFileSync(join(root, 'photos', 'hidden.jpg'), 'private');
  build();
  assert.deepEqual(readdirSync(dist).sort(), ['404.html', '_headers', 'index.html', 'photos.json']);
  assert.deepEqual(list(), []);
  const page = readFileSync(join(dist, 'index.html'), 'utf8');
  assert.ok(page.includes('<body data-gallery="" '));
  const script = page.match(/<script[^>]*>(.*?)<[/]script>/s)[1];
  new Script(script);
  assert.ok(script.includes('drawFlight(INTRO.t,true)'));
  assert.ok(script.includes('drawImpacts(INTRO.t)'));
});

test('公开相册支持特殊文件名，移除图片后没有旧文件残留', t => {
  const { publish, dist, build, list } = fixture(t);
  mkdirSync(join(publish, 'nested'), { recursive: true });
  for (const file of ['02.png', '01 雪 #%.JPG', '.hidden.jpg', 'bad.html', 'nested/test.jpg']) {
    writeFileSync(join(publish, file), file);
  }
  build();
  assert.deepEqual(list(), [
    { name: '01 雪 #%.JPG', url: 'gallery/1.jpg' },
    { name: '02.png', url: 'gallery/2.png' }
  ]);
  for (const { name, url } of list()) assert.equal(readFileSync(join(dist, url), 'utf8'), name);
  rmSync(join(publish, '02.png'));
  build();
  assert.equal(list().length, 1);
  assert.equal(existsSync(join(dist, 'gallery/2.png')), false);
});

test('最多发布 120 张图，拒绝超过 25 MiB 的文件', t => {
  const { publish, dist, build, list } = fixture(t);
  mkdirSync(publish);
  for (let i = 100; i <= 220; i++) writeFileSync(join(publish, i + '.webp'), 'image');
  build();
  assert.equal(list().length, 120);
  assert.equal(readdirSync(join(dist, 'gallery')).length, 120);
  truncateSync(join(publish, '100.webp'), 25 * 1024 * 1024 + 1);
  assert.throws(build, /25 MiB/);
});
