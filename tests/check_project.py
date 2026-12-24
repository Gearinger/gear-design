"""Static integrity checks for the zero-build demo. Run: python tests/check_project.py"""
from html.parser import HTMLParser
from pathlib import Path
from collections import Counter
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.anchors = []
        self.resources = []
        self.idrefs = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.append(attrs['id'])
        for name in ('aria-controls', 'aria-labelledby', 'aria-describedby'):
            self.idrefs.extend(attrs.get(name, '').split())
        href = attrs.get('href', '')
        if tag == 'a' and href.startswith('#') and not href.startswith('#/'):
            self.anchors.append(href[1:])
        for name in ('src', 'href'):
            value = attrs.get(name, '')
            if value.startswith(('css/', 'js/')):
                self.resources.append(value.split("?", 1)[0].split("#", 1)[0])

page = Page()
page.feed((ROOT / 'index.html').read_text(encoding='utf-8'))
errors = []
skill_file = ROOT / 'skills' / 'gear-design-skill' / 'SKILL.md'
html = (ROOT / 'index.html').read_text(encoding='utf-8')
match = re.search(r'<script type="text/plain" id="skill-doc-src">(.*?)</script>', html, re.S)
if not skill_file.is_file() or not match or skill_file.read_text(encoding='utf-8').strip() != match.group(1).strip():
    errors.append('standalone skill and embedded download differ')
errors.extend(f'duplicate id: {key}' for key, count in Counter(page.ids).items() if count > 1)
errors.extend(f'missing anchor: {key}' for key in page.anchors if key not in page.ids)
errors.extend(f'missing ARIA reference: {key}' for key in page.idrefs if key not in page.ids)
errors.extend(f'missing resource: {name}' for name in page.resources if not (ROOT / name).is_file())
for css in (ROOT / 'css').glob('*.css'):
    for url in re.findall(r"url\([\"\']([^\"\']+)[\"\']\)", css.read_text(encoding='utf-8')):
        if not url.startswith(('data:', 'http:', 'https:')) and not (css.parent / url).is_file():
            errors.append(f'missing CSS asset: {css.name}: {url}')
for script in (ROOT / 'js').glob('*.js'):
    result = subprocess.run(['node', '--check', str(script)], capture_output=True, text=True)
    if result.returncode:
        errors.append(f'JavaScript syntax error: {script.name}: {result.stderr}')
if errors:
    print('\n'.join(errors))
    sys.exit(1)
print(f'OK: {len(page.ids)} IDs, {len(page.anchors)} anchors, {len(page.resources)} references, CSS assets and JavaScript syntax')
