// Each network block adds columns to the same row-major matrix. The WebAssembly
// loader copies a completed prefix before the next block starts.
export function vectorBuffer(count: number, dimensions: number) {
  const capacity = count * dimensions;
  return typeof ArrayBuffer.prototype.resize === 'function'
    ? new ArrayBuffer(0, { maxByteLength: capacity })
    : new ArrayBuffer(capacity);
}

export function appendBlock(buffer: ArrayBuffer, block: Int8Array, count: number, lo: number, hi: number) {
  const width = hi - lo;
  if (width <= 0 || block.length !== count * width) throw new Error('Invalid vector block');
  if (buffer.resizable) buffer.resize(count * hi);
  const codes = new Int8Array(buffer, 0, count * hi);
  if (!lo) {
    codes.set(block);
    return codes;
  }
  // Walk backwards so a wider row never overwrites an unread row.
  for (let row = count - 1; row >= 0; row--) {
    codes.copyWithin(row * hi, row * lo, (row + 1) * lo);
    codes.set(block.subarray(row * width, (row + 1) * width), row * hi + lo);
  }
  return codes;
}
