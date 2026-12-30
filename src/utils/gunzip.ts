/* Reads gzip in browsers without DecompressionStream, such as an iPad with iOS 15.
 * Follows RFC 1951 and 1952. Only teacher links use it, so clear code matters more than speed. */
const LENGTH = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const LENGTH_BITS = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
const DISTANCE = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
const ORDER = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];

interface Tree { count: number[]; symbol: number[] }
function tree(lengths: readonly number[]): Tree {
  const count = new Array<number>(16).fill(0), symbol: number[] = [];
  for (const length of lengths) count[length]++;
  count[0] = 0;
  for (let length = 1; length < 16; length++) lengths.forEach((value, index) => { if (value === length) symbol.push(index); });
  return { count, symbol };
}

/** The unpacked bytes. Throws when the data is damaged or becomes larger than the limit. */
export function gunzip(data: Uint8Array, limit: number): Uint8Array {
  if (data[0] !== 0x1f || data[1] !== 0x8b || data[2] !== 8) throw new Error('Not gzip');
  const flags = data[3];
  let at = 10, buffer = 0, held = 0, size = 0;
  if (flags & 4) at += 2 + data[at] + data[at + 1] * 256;
  for (const flag of [8, 16]) if (flags & flag) { while (at < data.length && data[at]) at++; at++; }
  if (flags & 2) at += 2;
  const out = new Uint8Array(limit);
  const write = (byte: number) => { if (size >= limit) throw new Error('Too large'); out[size++] = byte; };
  const byte = () => { if (at >= data.length) throw new Error('Cut short'); return data[at++]; };
  const bits = (need: number) => {
    while (held < need) { buffer |= byte() << held; held += 8; }
    const value = buffer & ((1 << need) - 1);
    buffer >>>= need; held -= need;
    return value;
  };
  const read = ({ count, symbol }: Tree) => {
    let code = 0, first = 0, index = 0;
    for (let length = 1; length < 16; length++) {
      code |= bits(1);
      if (code - count[length] < first) return symbol[index + code - first];
      index += count[length]; first = (first + count[length]) << 1; code <<= 1;
    }
    throw new Error('Bad code');
  };
  for (let last = 0; !last;) {
    last = bits(1);
    const type = bits(2);
    if (type === 3) throw new Error('Bad block');
    if (type === 0) {
      buffer = held = 0;
      const length = byte() | byte() << 8;
      if ((length ^ 0xffff) !== (byte() | byte() << 8)) throw new Error('Bad block');
      for (let n = 0; n < length; n++) write(byte());
      continue;
    }
    let words: Tree, distances: Tree;
    if (type === 1) {
      words = tree(Array.from({ length: 288 }, (_, n) => n < 144 ? 8 : n < 256 ? 9 : n < 280 ? 7 : 8));
      distances = tree(new Array(30).fill(5));
    } else {
      const wordCount = bits(5) + 257, distanceCount = bits(5) + 1, codeCount = bits(4) + 4;
      const codes = new Array<number>(19).fill(0), lengths: number[] = [];
      for (let n = 0; n < codeCount; n++) codes[ORDER[n]] = bits(3);
      const codeTree = tree(codes);
      while (lengths.length < wordCount + distanceCount) {
        const symbol = read(codeTree);
        if (symbol < 16) { lengths.push(symbol); continue; }
        if (symbol === 16 && !lengths.length) throw new Error('Bad lengths');
        const value = symbol === 16 ? lengths[lengths.length - 1] : 0;
        for (let n = symbol === 16 ? 3 + bits(2) : symbol === 17 ? 3 + bits(3) : 11 + bits(7); n > 0; n--) lengths.push(value);
      }
      words = tree(lengths.slice(0, wordCount));
      distances = tree(lengths.slice(wordCount));
    }
    for (;;) {
      const symbol = read(words);
      if (symbol < 256) { write(symbol); continue; }
      if (symbol === 256) break;
      const length = LENGTH[symbol - 257] + bits(LENGTH_BITS[symbol - 257]);
      const index = read(distances), distance = DISTANCE[index] + bits(index < 4 ? 0 : (index >> 1) - 1);
      if (!(distance <= size)) throw new Error('Bad distance');
      for (let n = 0; n < length; n++) write(out[size - distance]);
    }
  }
  return out.slice(0, size);
}
