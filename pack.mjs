import { createWriteStream, readFileSync, renameSync, rmSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { zipParts } from './zip.mjs';

const dist = new URL('./dist/', import.meta.url);
const output = new URL('christmas-tree-pages.zip', import.meta.url);
const temp = new URL('christmas-tree-pages.' + process.pid + '.tmp', import.meta.url);
const manifest = readFileSync(new URL('photos.json', dist));
const photos = JSON.parse(manifest);
function* files() {
  for (const path of ['index.html', '404.html', '_headers']) {
    yield [path, readFileSync(new URL(path, dist))];
  }
  yield ['photos.json', manifest];
  for (const { url } of photos) {
    if (!/^gallery[/][1-9][0-9]*[.](jpe?g|png|webp|gif|bmp|avif)$/.test(url)) {
      throw Error('无效的图片路径，请重新构建');
    }
    yield [url, readFileSync(new URL(url, dist))];
  }
}
try {
  await pipeline(zipParts(files()), createWriteStream(temp, { flags: 'wx' }));
  renameSync(temp, output);
  console.log('已生成 christmas-tree-pages.zip，公开照片 ' + photos.length + ' 张。');
} finally {
  rmSync(temp, { force: true });
}
