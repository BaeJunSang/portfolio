# make-pdf.js가 부른다: python -I -X utf8 make-pdf-img.py <작업 목록 json>
# PDF 용량을 줄이려고 그림을 쓰이는 크기에 맞춰 JPEG(투명하면 PNG)로 다시 저장한다. 원본은 건드리지 않는다.
import io, json, os, sys
from PIL import Image
jobs = json.load(io.open(sys.argv[1], encoding='utf-8'))
for src, dst, w, blur in jobs:
    im = Image.open(src)
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if blur:
        from PIL import ImageFilter
        im = im.convert('RGB').filter(ImageFilter.GaussianBlur(w / 40))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if im.mode in ('RGBA', 'LA', 'P') and 'A' in im.getbands():
        im.convert('RGBA').save(dst, 'PNG', optimize=True)
    else:
        im.convert('RGB').save(dst, 'JPEG', quality=84, optimize=True, progressive=True)
