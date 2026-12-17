// ZIP STORE，逐个写入文件。静态站点和离线工具共用同一份实现。
const table = Uint32Array.from({length:256}, (_,n) => {
  for(let i=0;i<8;i++) n = (n>>>1) ^ ((n&1) ? 0xedb88320 : 0);
  return n;
});
function crc32(bytes) {
  let c = 0xffffffff;
  for(const n of bytes) c = (c>>>8)^table[(c^n)&255];
  return (c^0xffffffff)>>>0;
}
const encoder = new TextEncoder();
export function* zipParts(entries) {
  const directory = [];
  let count = 0;
  let offset = 0, dirSize = 0;
  for(const [path,bytes] of entries) {
    const name = encoder.encode(path);
    const local = new Uint8Array(30), header = new DataView(local.buffer);
    header.setUint32(0,0x04034b50,true);
    header.setUint16(4,20,true);
    header.setUint16(6,0x0800,true);
    header.setUint16(12,33,true);
    header.setUint32(14,crc32(bytes),true);
    header.setUint32(18,bytes.length,true);
    header.setUint32(22,bytes.length,true);
    header.setUint16(26,name.length,true);
    const central = new Uint8Array(46), index = new DataView(central.buffer);
    index.setUint32(0,0x02014b50,true);
    index.setUint16(4,20,true);
    central.set(local.subarray(4),6);
    index.setUint32(42,offset,true);
    yield local; yield name; yield bytes;
    count++;
    directory.push(central,name);
    offset += local.length+name.length+bytes.length;
    dirSize += central.length+name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,count,true);
  end.setUint16(10,count,true);
  end.setUint32(12,dirSize,true);
  end.setUint32(16,offset,true);
  yield* directory;
  yield new Uint8Array(end.buffer);
}
