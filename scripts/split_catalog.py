#!/usr/bin/env python3
"""Lossless preparation of a catalog split. Never replaces the input file."""
import argparse, hashlib, json, os, pathlib, tempfile

def encode(value):
    return (json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')

def split(source, destination, max_entries=250):
    source, dest = pathlib.Path(source), pathlib.Path(destination)
    if max_entries < 1: raise ValueError('max_entries must be positive')
    raw = source.read_bytes()
    bank = json.loads(raw)
    if not isinstance(bank, dict) or not isinstance(bank.get('entries'), list): raise ValueError('Invalid catalog')
    if dest.exists(): raise FileExistsError('Destination must not exist')
    dest.mkdir(parents=True)
    metadata = dict(bank); entries = metadata.pop('entries')
    files = []
    for offset in range(0, len(entries), max_entries):
        name = 'entries-%04d.json' % (offset // max_entries)
        data = encode(entries[offset:offset + max_entries]); (dest / name).write_bytes(data)
        files.append({'name': name, 'sha256': hashlib.sha256(data).hexdigest(), 'count': len(entries[offset:offset + max_entries])})
    manifest = {'version': 1, 'metadata': metadata, 'parts': files, 'entryCount': len(entries), 'sourceSha256': hashlib.sha256(raw).hexdigest()}
    (dest / 'manifest.json').write_bytes(encode(manifest))
    if assemble(dest) != bank: raise ValueError('Reconstruction differs from original')
    return manifest

def assemble(dest):
    dest = pathlib.Path(dest)
    manifest = json.loads((dest / 'manifest.json').read_bytes())
    if manifest.get('version') != 1 or not isinstance(manifest.get('metadata'), dict) or not isinstance(manifest.get('parts'), list): raise ValueError('Invalid manifest')
    names = set(); entries = []
    for part in manifest['parts']:
        name = part['name']
        if not isinstance(name,str) or pathlib.PurePath(name).name != name or name in names or not name.startswith('entries-') or not name.endswith('.json'): raise ValueError('Invalid part name')
        names.add(name); data = (dest / name).read_bytes()
        if hashlib.sha256(data).hexdigest() != part['sha256']: raise ValueError('Part checksum mismatch: ' + name)
        items = json.loads(data)
        if not isinstance(items,list) or len(items) != part['count']: raise ValueError('Part count mismatch: ' + name)
        entries.extend(items)
    if len(entries) != manifest['entryCount']: raise ValueError('Total count mismatch')
    bank = dict(manifest['metadata'])
    if 'entries' in bank: raise ValueError('Unexpected entries in metadata')
    bank['entries'] = entries
    return bank

def main():
    parser = argparse.ArgumentParser(); sub = parser.add_subparsers(dest='action', required=True)
    s = sub.add_parser('split'); s.add_argument('source'); s.add_argument('directory'); s.add_argument('--entries-per-part', type=int, default=250)
    a = sub.add_parser('assemble'); a.add_argument('directory'); a.add_argument('output')
    args = parser.parse_args()
    if args.action == 'split':
        m=split(args.source,args.directory,args.entries_per_part); print('Prepared',len(m['parts']),'parts;',m['entryCount'],'entries. Original unchanged.')
    else:
        output=pathlib.Path(args.output)
        if output.exists(): raise FileExistsError('Output exists; use a new path to avoid overwriting data')
        data=encode(assemble(args.directory)); output.write_bytes(data); print('Reconstructed',output)
if __name__ == '__main__': main()
