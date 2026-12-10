#!/usr/bin/env python3
"""Validate data/library.json against the pdfs on disk. Exits 1 on any problem."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open(os.path.join(ROOT, 'data', 'library.json'), encoding='utf-8'))
stds = d.get('standards', [])
errs = []
codes = {}
for s in stds:
    c = s.get('code', '')
    if c in codes: errs.append(f'duplicate code: {c}')
    codes[c] = 1
    f = s.get('file')
    if f:
        if f.startswith('http://') or f.startswith('https://'):
            pass  # externally hosted (GitHub Release asset); existence checked at publish time
        else:
            p = os.path.join(ROOT, f.replace('/', os.sep))
            if not os.path.isfile(p): errs.append(f'missing file for {c}: {f}')
        if not s.get('pages'): errs.append(f'missing pages for {c}')
        if not s.get('file_size'): errs.append(f'missing file_size for {c}')
    else:
        errs.append(f'no file for {c}')
refs = {s.get('file') for s in stds if s.get('file')}
pdfs_dir = os.path.join(ROOT, 'pdfs')
orphans = [f for f in os.listdir(pdfs_dir) if f.endswith('.pdf') and 'pdfs/' + f not in refs] if os.path.isdir(pdfs_dir) else []
for o in orphans: errs.append(f'orphan pdf not in catalog: {o}')
ids = [s.get('id') for s in stds]
if len(ids) != len(set(ids)): errs.append('duplicate ids')
if errs:
    print('VALIDATION FAILED')
    for e in errs: print(' -', e)
    sys.exit(1)
print(f'OK: {len(stds)} standards, all files present, no orphans, unique codes/ids')
