// When a JPEG photo was taken, from its EXIF "DateTimeOriginal" (or "DateTime") → "2014-12-05", or '' if it has none.
export function exifDate(buf) {
  const v = new DataView(buf);
  if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return '';
  for (let o = 2; o + 4 <= v.byteLength;) {
    if (v.getUint8(o) !== 0xff) return '';
    const mark = v.getUint8(o + 1), len = v.getUint16(o + 2);
    if (mark === 0xe1 && v.getUint32(o + 4) === 0x45786966) return tiffDate(v, o + 10); // "Exif"
    if (mark === 0xda) return ''; // image data starts: no EXIF
    o += 2 + len;
  }
  return '';
}

function tiffDate(v, t) {
  try {
    const le = v.getUint16(t) === 0x4949;
    const u16 = (o) => v.getUint16(t + o, le), u32 = (o) => v.getUint32(t + o, le);
    const tags = (ifd) => { const m = {}; for (let i = 0, n = u16(ifd); i < n; i++) { const e = ifd + 2 + i * 12; m[u16(e)] = e; } return m; };
    const text = (e) => { let s = ''; const at = u32(e + 8); for (let i = 0; i < 19; i++) s += String.fromCharCode(v.getUint8(t + at + i)); return s; };
    const ifd0 = tags(u32(4));
    const sub = ifd0[0x8769] ? tags(u32(ifd0[0x8769] + 8)) : {};
    const s = sub[0x9003] ? text(sub[0x9003]) : ifd0[0x0132] ? text(ifd0[0x0132]) : '';
    const m = /^(\d{4}):(\d\d):(\d\d)/.exec(s);
    return m && m[1] > '1970' ? `${m[1]}-${m[2]}-${m[3]}` : '';
  } catch { return ''; }
}
