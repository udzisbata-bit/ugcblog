"""Режет листы из assets/src на отдельные картинки в assets/img и убирает розовый фон.
Запуск из корня проекта: python3 tools/slice.py  (нужны Pillow, numpy, scipy)"""
import pathlib
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, OUT = pathlib.Path('assets/src'), pathlib.Path('assets/img')
OUT.mkdir(parents=True, exist_ok=True)


def cut_magenta(img, glow=False):
    rgb = np.asarray(img.convert('RGB'), dtype=np.float32)
    key = np.median(np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3)]), axis=0)
    # насколько пиксель «розовый»: много красного и синего, мало зелёного
    pink = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    full = min(key[0], key[2]) - key[1]
    solid_bg = pink > full * 0.82
    # мягкий край и свечение обрабатываем только рядом с фоном, чтобы не дырявить сами предметы
    near = np.ones_like(solid_bg) if glow else ndimage.binary_dilation(solid_bg, iterations=9)
    alpha = np.ones(pink.shape, np.float32)
    alpha[near] = np.clip(1 - (pink[near] - 25) / (full - 40), 0, 1)
    alpha[solid_bg] = 0
    a = np.clip(alpha, 0.08, 1)[..., None]
    color = np.where(near[..., None], np.clip((rgb - (1 - a) * key) / a, 0, 255), rgb)
    # снимаем розовый ореол по краям и в свечении
    spill = np.where(near, np.maximum(np.minimum(color[..., 0], color[..., 2]) - color[..., 1], 0), 0)
    color[..., 0] -= spill * (1 if glow else 0.9)
    color[..., 2] -= spill * (1 if glow else 0.9)
    # убираем обрезки соседей: мелкие куски у боковых краёв ячейки
    label, n = ndimage.label(alpha > 0.1)
    if n > 1:
        sizes = ndimage.sum_labels(np.ones_like(alpha), label, range(1, n + 1))
        edge = set(label[:, :3].ravel()) | set(label[:, -3:].ravel())
        for i in edge - {0}:
            if sizes[i - 1] < sizes.max() * 0.08:
                alpha[label == i] = 0
    return Image.fromarray(np.dstack([color, alpha * 255]).astype(np.uint8), 'RGBA')


# у этих свечение заходит далеко на фон
GLOW = {'a_lamp', 'a_conscience', 'flame', 'star', 'zzz', 'a_sock'}


def cells(name, cols, rows):
    img = Image.open(SRC / f'{name}.jpg')
    w, h = img.width / cols, img.height / rows
    for r in range(rows):
        for c in range(cols):
            yield img.crop((round(c * w), round(r * h), round((c + 1) * w), round((r + 1) * h)))


def bbox(img):
    return img.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()


def save(img, name, height=None):
    if height and img.height > height:
        img = img.resize((round(img.width * height / img.height), height), Image.LANCZOS)
    img.save(OUT / f'{name}.webp', quality=86, method=6)


def icons(sheet, cols, rows, names, height):
    for cell, name in zip(cells(sheet, cols, rows), names):
        if name:
            cut = cut_magenta(cell, glow=name in GLOW)
            save(cut.crop(bbox(cut)), name, height)


def frames(sheets):
    """Кадры анимации: общий холст, общий пол и центр по ногам — персонаж не прыгает.
    sheets: (лист, колонки, ряды, имена, номер стоячего кадра для выравнивания роста)."""
    placed, standing = [], None
    for sheet, cols, rows, names, ref in sheets:
        cuts = [cut_magenta(c, glow=True) for c in cells(sheet, cols, rows)]
        boxes = [bbox(c) for c in cuts]
        floors = [max(b[3] for b in boxes[r * cols:(r + 1) * cols]) for r in range(rows)]
        # все листы приводим к росту человека на первом
        height_here = boxes[ref][3] - boxes[ref][1]
        standing = standing or height_here
        k = standing / height_here
        for i, (cut, box, name) in enumerate(zip(cuts, boxes, names)):
            part = cut.crop(box)
            part = part.resize((round(part.width * k), round(part.height * k)), Image.LANCZOS)
            feet = np.nonzero(np.asarray(part)[int(part.height * 0.9):, :, 3] > 30)[1]
            placed.append((name, part, (feet.min() + feet.max()) / 2, round((floors[i // cols] - box[3]) * k)))
    half = int(max(max(c, p.width - c) for _, p, c, _ in placed)) + 2
    height = max(p.height + lift for _, p, _, lift in placed) + 2
    for name, part, center, lift in placed:
        canvas = Image.new('RGBA', (half * 2, height))
        canvas.paste(part, (round(half - center), height - lift - part.height))
        save(canvas, name)


# Наряд = пара листов blogger_<имя>.jpg и moves_<имя>.jpg; без них игра берёт базовый костюм
POSES = ['idle', 'blink', 'film1', 'film2', 'excited', 'rich', 'sad', 'sleep']
MOVES = ['dance1', 'dance2', 'dance3', 'dance4', 'yawn', 'eat', 'facepalm', 'shock']
blogger = []
for outfit in ['', '_rags', '_hoodie', '_oldmoney']:
    for sheet, names, ref in [('blogger', POSES, 0), ('moves', MOVES, 6)]:
        if (SRC / f'{sheet}{outfit}.jpg').exists():
            blogger.append((sheet + outfit, 4, 2, [n + outfit for n in names], ref))
frames(blogger)
frames([('cat', 4, 1, ['cat1', 'cat2', 'cat_blink', 'cat_sleep'], 0)])
for i, cell in enumerate(cells('rooms', 2, 3)):
    save(cell.crop((3, 3, cell.width - 3, cell.height - 3)).convert('RGB'), f'room{i + 1}')
icons('fx', 4, 2, ['coin', 'cash', 'heart', 'like', 'angry', 'star', 'flame', 'zzz'], 96)
icons('items', 4, 3, ['a_lamp', 'a_takes', 'a_glasses', 'a_conscience', 'a_sock', 'a_button',
                      's_energy', 's_pr', 's_gold', 's_neon', 's_shaurma', 'trend'], 150)
icons('upgrades', 4, 2, ['u_wipe', 'u_elbows', 'u_phonk', 'u_shawarma', 'u_fake', 'u_socks', None, 'u_course'], 110)
icons('events', 4, 4, ['e_brand', 'e_hater', 'e_algo', 'e_freak', 'e_mom', 'e_tax', 'e_crypto', 'e_soup',
                       'e_crowd', 'e_strike', 'e_copycat', 'e_podcast', 'e_expose', 'e_offline',
                       'e_comeback', 'e_ad'], 220)

names = sorted(p.stem for p in OUT.glob('*.webp'))
pathlib.Path('js/assets.js').write_text(
    '/* Создаётся tools/slice.py. Своя картинка: положить в assets/img и добавить строку */\n'
    'Game.art = {\n' + ''.join(f"  {n}: 'assets/img/{n}.webp',\n" for n in names) + '};\n',
    encoding='utf-8')
print(len(names), 'картинок')


def cut_green(img):
    rgb = np.asarray(img.convert('RGB'), dtype=np.float32)
    green = rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2])
    alpha = np.clip(1 - (green - 20) / 170, 0, 1)
    alpha[alpha < 0.08] = 0
    rgb[..., 1] -= np.maximum(green, 0)   # снимаем зелёный ореол
    return Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')


TRASH = ['clothes', 'pizza', 'bag', 'cans', 'noodles', 'paper', 'socks', 'stain', 'web']
if (SRC / 'trash.jpg').exists():
    for cell, name in zip(cells('trash', 3, 3), TRASH):
        cut = cut_green(cell)
        save(cut.crop(bbox(cut)), f't_{name}', 180)

names = sorted(p.stem for p in OUT.glob('*.webp'))
pathlib.Path('js/assets.js').write_text(
    '/* Создаётся tools/slice.py. Своя картинка: положить в assets/img и добавить строку */\n'
    'Game.art = {\n' + ''.join(f"  {n}: 'assets/img/{n}.webp',\n" for n in names) + '};\n',
    encoding='utf-8')
