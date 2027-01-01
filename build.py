"""Склеивает игру в один файл dist/index.html: python3 build.py"""
import pathlib, re

root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text(encoding='utf-8')
read = lambda p: (root / p).read_text(encoding='utf-8')
html = re.sub(r'<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">',
              lambda m: '<style>\n' + read(m[1]) + '</style>', html)
html = re.sub(r'<script src="([^"?]+)(?:\?[^"]*)?"></script>',
              lambda m: '<script>\n' + read(m[1]) + '</script>', html)
# картинки внутрь файла
import base64
def data_uri(m):
    raw = (root / m[1]).read_bytes()
    return "'data:image/webp;base64," + base64.b64encode(raw).decode() + "'"
html = re.sub(r"'(assets/img/[\w-]+\.webp)'", data_uri, html)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'index.html').write_text(html, encoding='utf-8')
print('Готово: dist/index.html')
