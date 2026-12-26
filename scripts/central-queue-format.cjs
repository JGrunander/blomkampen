'use strict';
// The release queue is one GitHub comment with a hard limit of 65 536 bytes. One
// package per line keeps it readable for people and leaves room for its receipts.
const LIMIT = 65536;
function serializeQueue(queue) {
  const { packages, ...rest } = queue;
  const head = JSON.stringify(rest).slice(0, -1);
  return head + (head === '{' ? '' : ',') + '"packages":[\n' + packages.map(item => JSON.stringify(item)).join(',\n') + '\n]}';
}
module.exports = { LIMIT, serializeQueue };
