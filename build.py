"""Rebuild the single-file offline demo after editing the source."""
from pathlib import Path
root = Path(__file__).resolve().parent
html = (root/'template.html').read_text(encoding='utf8')
for script in ['model.js','app.js']:
    html = html.replace('<!--'+script+'-->', (root/script).read_text(encoding='utf8'))
(root/'index.html').write_text(html,encoding='utf8')
