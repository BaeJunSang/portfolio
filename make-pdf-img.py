# make-pdf.js가 부른다: python -I -X utf8 make-pdf-img.py <작업 목록 json>
# PDF 용량을 줄이려고 그림을 쓰이는 크기에 맞춰 JPEG(투명하면 PNG)로 다시 저장한다. 원본은 건드리지 않는다.
import io, json, os, sys
from PIL import Image
jobs = json.load(io.open(sys.argv[1], encoding='utf-8'))
for src, dst, w, blur in jobs:
    im = Image.open(src)
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if blur == 'sea':
        # 구름 바다 띠: 1920×400으로 자르고(object-position 50% 96%와 같은 자리), 위쪽을 쪽 바탕색으로 녹여 굽는다.
        # CSS 그라데이션을 그림 위에 겹치면 Chromium이 쪽마다 그림을 새로 래스터화해 PDF가 2.7MB 커진다
        im = im.convert('RGB'); top = round((im.height - 400) * .96); im = im.crop((0, top, w, top + 400))
        bg = Image.new('RGB', im.size, (244, 246, 251)); mask = Image.new('L', im.size)
        for y in range(400):
            t = y / 400
            a = 255 if t <= 0 else round(255 * (1 - (.4 * t / .35 if t < .35 else .4 + .6 * (t - .35) / .4))) if t < .75 else 0
            mask.paste(a, (0, y, w, y + 1))
        im = Image.composite(bg, im, mask)
    elif blur:
        from PIL import ImageFilter
        im = im.convert('RGB').filter(ImageFilter.GaussianBlur(w / 40))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if im.mode in ('RGBA', 'LA', 'P') and 'A' in im.getbands():
        im.convert('RGBA').save(dst, 'PNG', optimize=True)
    else:
        im.convert('RGB').save(dst, 'JPEG', quality=84, optimize=True, progressive=True)
