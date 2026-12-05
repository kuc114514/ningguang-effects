#!/usr/bin/env python3
"""Original dependency-free publication checks; not a legal audit."""
from pathlib import Path
import re
from html.parser import HTMLParser
ROOT = Path(__file__).resolve().parents[1]
ALLOWED = {'.md', '.html', '.css', '.js', '.py', '.kt', '.json', '.mjs', '.cjs', '.yml'}
issues = []
files = [p for p in ROOT.rglob('*') if p.is_file() and not {'.git', 'node_modules', '_site', 'dist'}.intersection(p.relative_to(ROOT).parts)]
for p in files:
    rel = p.relative_to(ROOT)
    if p.name not in {'LICENSE', '.gitignore'} and p.suffix not in ALLOWED:
        issues.append(f'Unexpected file: {rel}')
    text = p.read_text(encoding='utf-8')
    for pattern in [r'gh[pousr]_[A-Za-z0-9]{30,}', r'github_pat_[A-Za-z0-9_]{30,}', r'-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----']:
        if re.search(pattern, text): issues.append(f'Credential pattern: {rel}')
    if p.suffix == '.md':
        for link in re.findall(r'\]\(([^)]+)\)', text):
            if ':' not in link and not link.startswith('#'):
                target = (p.parent / link.split('#')[0]).resolve()
                if not target.exists(): issues.append(f'Broken relative link: {rel} -> {link}')
class Page(HTMLParser):
    def __init__(self): super().__init__(); self.ids=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        for key in ('src','href'):
            if key in a:
                value=a[key]
                if ':' in value or value.startswith('//'): issues.append('Nonlocal demo resource')
                elif not (ROOT/'demo'/value.split('#')[0]).exists(): issues.append('Missing demo resource '+value)
total_ids=0
for html, script in [('index.html','app.js'), ('material-lab.html','lab.js')]:
    page=Page();page.feed((ROOT/'demo'/html).read_text())
    total_ids+=len(page.ids)
    if len(page.ids)!=len(set(page.ids)): issues.append('Duplicate element IDs: '+html)
    js=(ROOT/'demo'/script).read_text()
    for ident in re.findall(r"\$\('([^']+)'\)",js):
        if ident not in page.ids: issues.append('Unknown DOM ID '+ident)
    for forbidden in [r'\bfetch\s*\(',r'XMLHttpRequest',r'WebSocket',r'innerHTML\s*=',r'\beval\s*\(']:
        if re.search(forbidden,js): issues.append('Network/HTML injection primitive: '+script+' '+forbidden)
print(f'Checked {len(files)} text files; {total_ids} static HTML IDs across both demos')
if issues:
    print('\n'.join(issues)); raise SystemExit(1)
print('PASS: file allowlist, credential patterns, relative links, demo assets, IDs, no network primitives')
print('Manual source/privacy/license review and browser/device tests still required.')
