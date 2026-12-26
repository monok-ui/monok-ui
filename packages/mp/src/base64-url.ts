/**
 * Pure zero-DOM ES2022 RFC 4648 Section 5 Base64URL UTF-8 encoder/decoder for uni-app
 * and WeChat Mini-Program runtimes, matching `packages/core/src/machines/base64-url.ts`.
 * Zero `Buffer`, `btoa`, `atob`, `TextEncoder`, or `TextDecoder` globals.
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const INV = new Int16Array(128).fill(-1);
for (let i = 0; i < ALPHABET.length; i += 1) {
  INV[ALPHABET.charCodeAt(i)] = i;
}

function stringToUtf8Bytes(str: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i += 1) {
    let cp = str.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        cp = 0x10000 + ((cp - 0xd800) << 10) + (next - 0xdc00);
        i += 1;
      }
    }
    if (cp <= 0x7f) {
      bytes.push(cp);
    } else if (cp <= 0x7ff) {
      bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp <= 0xffff) {
      bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      bytes.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f)
      );
    }
  }
  return bytes;
}

function utf8BytesToString(bytes: number[]): string | null {
  let out = '';
  for (let i = 0; i < bytes.length; ) {
    const b0 = bytes[i++]!;
    if (b0 <= 0x7f) {
      out += String.fromCharCode(b0);
    } else if ((b0 & 0xe0) === 0xc0) {
      if (i >= bytes.length) return null;
      const b1 = bytes[i++]!;
      out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
    } else if ((b0 & 0xf0) === 0xe0) {
      if (i + 1 >= bytes.length) return null;
      const b1 = bytes[i++]!;
      const b2 = bytes[i++]!;
      out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f));
    } else if ((b0 & 0xf8) === 0xf0) {
      if (i + 2 >= bytes.length) return null;
      const b1 = bytes[i++]!;
      const b2 = bytes[i++]!;
      const b3 = bytes[i++]!;
      const cp =
        (((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f)) - 0x10000;
      out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
    } else {
      return null;
    }
  }
  return out;
}

export function encodeMpBase64UrlUtf8(raw: string): string {
  const bytes = stringToUtf8Bytes(raw);
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]!;
    const hasB1 = i + 1 < bytes.length;
    const hasB2 = i + 2 < bytes.length;
    const b1 = hasB1 ? bytes[i + 1]! : 0;
    const b2 = hasB2 ? bytes[i + 2]! : 0;
    const n = (b0 << 16) | (b1 << 8) | b2;
    out += ALPHABET[(n >> 18) & 63];
    out += ALPHABET[(n >> 12) & 63];
    if (hasB1) out += ALPHABET[(n >> 6) & 63];
    if (hasB2) out += ALPHABET[n & 63];
  }
  return out;
}

export function decodeMpBase64UrlUtf8(encoded: string): string | null {
  const clean = encoded.replace(/=+$/, '');
  if (clean.length === 0) return '';
  if (clean.length % 4 === 1) return null;
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = clean.charCodeAt(i);
    const c1 = clean.charCodeAt(i + 1);
    const c2 = i + 2 < clean.length ? clean.charCodeAt(i + 2) : -1;
    const c3 = i + 3 < clean.length ? clean.charCodeAt(i + 3) : -1;
    if (c0 >= 128 || c1 >= 128 || (c2 >= 0 && c2 >= 128) || (c3 >= 0 && c3 >= 128)) return null;
    const v0 = INV[c0]!;
    const v1 = INV[c1]!;
    const v2 = c2 >= 0 ? INV[c2]! : 0;
    const v3 = c3 >= 0 ? INV[c3]! : 0;
    if (v0 < 0 || v1 < 0 || (c2 >= 0 && v2 < 0) || (c3 >= 0 && v3 < 0)) return null;
    const n = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
    bytes.push((n >> 16) & 0xff);
    if (c2 >= 0) bytes.push((n >> 8) & 0xff);
    if (c3 >= 0) bytes.push(n & 0xff);
  }
  return utf8BytesToString(bytes);
}
