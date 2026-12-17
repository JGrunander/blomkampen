'use strict';
// Deliberately narrow: only exact picture-label typography blocks in index.css.
// Full-file equality after normalizing allowlisted declarations proves that
// no other byte, property, selector, rule, import or file has changed.
const PATH = 'src/index.css';
const SIZE = '(\\d+(?:\\.\\d+)?)';
const WRAP = '.sound-picture-label[data-compact="true"] .sound-picture-label-text:has(> .sound-picture-syllable + .sound-picture-syllable) {\n  white-space: normal;\n}\n';
const ANCHOR = '.sound-picture-label-text:has(> .sound-picture-syllable + .sound-picture-syllable) {\n  color: #000000;\n  white-space: nowrap;\n}\n';
function shape(css) {
  if(typeof css !== 'string' || (css.match(/--sound-label-size\s*:/g)||[]).length !== 2) return null;
  let normalized=css;
  function once(pattern, replacement) {
    const matches=[...normalized.matchAll(pattern)];
    if(matches.length!==1) throw Error('missing or ambiguous allowlisted declaration');
    normalized=normalized.replace(pattern,replacement);
    return Number(matches[0][1]);
  }
  try {
    const normal=once(new RegExp('^\\.sound-picture-label \\{\\n  --sound-label-size: '+SIZE+'rem;$','gm'),
      '.sound-picture-label {\n  --sound-label-size: <normal>rem;');
    const compact=once(new RegExp('^\\.sound-picture-label\\[data-compact="true"\\] \\.sound-picture-label-text \\{\\n  font-size: calc\\(var\\(--sound-label-size\\) - '+SIZE+'px\\);\\n\\}$','gm'),
      '.sound-picture-label[data-compact="true"] .sound-picture-label-text {\n  font-size: calc(var(--sound-label-size) - <compact>px);\n}');
    const wide=once(new RegExp('^@container sound-play \\(min-width: 25rem\\) \\{\\n  \\.sound-picture-label \\{\\n    --sound-label-size: '+SIZE+'rem;\\n  \\}\\n\\}$','gm'),
      '@container sound-play (min-width: 25rem) {\n  .sound-picture-label {\n    --sound-label-size: <wide>rem;\n  }\n}');
    if(normal<0.9||normal>1.5||wide<normal||wide>1.7||wide>normal*1.25||compact<0.5||compact>2) return null;
    if(normalized.split(ANCHOR).length!==2) return null;
    const wrapped=normalized.includes(ANCHOR+WRAP);
    if(wrapped) normalized=normalized.replace(ANCHOR+WRAP,ANCHOR);
    return {normal,wide,compact,wrapped,normalized};
  } catch { return null; }
}
function select(files) {
  if(!Array.isArray(files)||files.length!==1||files[0].status!=='M'||files[0].path!==PATH||files[0].before===files[0].after) return null;
  const before=shape(files[0].before),after=shape(files[0].after);
  if(!before||!after||before.normalized!==after.normalized) return null;
  const {normalized:_,...a}=before,{normalized:__,...b}=after;
  if(JSON.stringify(a)===JSON.stringify(b))return null;
  return {scope:'picture-label-css',reason:'exact allowlisted picture label typography; all other source bytes unchanged',entries:[],shards:[1],
    coverage:['content:build','word-bank-qa','unit:picture labels, answer privacy and screen fit','browser:picture labels on main and Dela at mobile, tablet and desktop sizes','browser:mobile portrait smoke'],typography:{before:a,after:b}};
}
module.exports={shape,select};
