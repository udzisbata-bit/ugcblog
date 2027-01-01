"""Режет листы питомцев (зелёный фон): python3 tools/pets.py из корня проекта."""
import pathlib
import numpy as np
from PIL import Image
from scipy import ndimage

OUT = pathlib.Path('assets/img')
SHEETS = [('pets_cats', 8, ['ginger', 'black', 'gold', 'blue', 'white'], 150),
          ('pets_beasts', 12, ['dragon', 'unicorn', 'griffin', 'kitsune', 'wolf'], 170)]

for sheet, cols, ids, height in SHEETS:
    rgb = np.asarray(Image.open(f'assets/src/{sheet}.jpg').convert('RGB'), dtype=np.float32)
    green = rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2])
    alpha = np.clip(1 - (green - 20) / 170, 0, 1)
    alpha[alpha < 0.08] = 0
    rgb[..., 1] -= np.maximum(green, 0)
    rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    # фигуры стоят неровно: ищем их по связным пятнам, а не по сетке
    label, n = ndimage.label(ndimage.binary_dilation(alpha > 0.35, iterations=2))
    boxes = ndimage.find_objects(label)
    area = ndimage.sum_labels(alpha > 0.35, label, range(1, n + 1))
    main = sorted(np.argsort(area)[::-1][:cols * len(ids)])
    cy = {i: (boxes[i][0].start + boxes[i][0].stop) / 2 for i in main}
    rows = [sorted(main, key=cy.get)[r * cols:(r + 1) * cols] for r in range(len(ids))]
    for pet, row in zip(ids, rows):
        row = sorted(row, key=lambda i: boxes[i][1].start)
        parts = []
        for i in row:
            part = rgba[boxes[i]].copy()
            part[label[boxes[i]] != i + 1, 3] = 0
            parts.append(Image.fromarray(part, 'RGBA'))
        w, h = max(p.width for p in parts), max(p.height for p in parts)
        for k, p in enumerate(parts):   # общий холст и общий пол, чтобы питомец не прыгал
            canvas = Image.new('RGBA', (w, h))
            canvas.paste(p, ((w - p.width) // 2, h - p.height))
            if h > height:
                canvas = canvas.resize((round(w * height / h), height), Image.LANCZOS)
            canvas.save(OUT / f'p_{pet}_{k}.webp', quality=86, method=6)

names = sorted(p.stem for p in OUT.glob('*.webp'))
pathlib.Path('js/assets.js').write_text(
    '/* Создаётся tools/slice.py. Своя картинка: положить в assets/img и добавить строку */\n'
    'Game.art = {\n' + ''.join(f"  {n}: 'assets/img/{n}.webp',\n" for n in names) + '};\n',
    encoding='utf-8')
print(len(names))
