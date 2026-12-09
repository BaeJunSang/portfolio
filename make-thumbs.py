# 첫 화면 작업 칸의 작은 그림 만들기: python make-thumbs.py   (필요: pip install pillow)
#
# works.js의 대표 그림(hero)마다 가운데(focus가 있으면 그쪽)를 정사각형으로 잘라 96px로 줄여
# assets/thumbs/<id>.webp로 저장한다(한 장에 몇 KB). 작업을 더하거나 대표 그림을 바꾸면 다시 돌린다(check.js가 빠진 것을 알려 줌).
import json
import os
import re
import subprocess

from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "assets", "thumbs")
SIZE = 96


def works():
    js = 'const {WORKS}=require("./works.js");console.log(JSON.stringify(WORKS.map(w=>({id:w.id,hero:w.hero,focus:w.focus||""}))))'
    return json.loads(subprocess.check_output(["node", "-e", js], cwd=ROOT, text=True))


def pos(focus):
    # "15% 50%" 같은 object-position에서 가로 비율만 쓴다(세로는 가운데)
    m = re.match(r"\s*([\d.]+)%", focus or "")
    return float(m.group(1)) / 100 if m else 0.5


def main():
    os.makedirs(OUT, exist_ok=True)
    for w in works():
        im = ImageOps.exif_transpose(Image.open(os.path.join(ROOT, w["hero"]))).convert("RGB")
        im = ImageOps.fit(im, (SIZE, SIZE), Image.LANCZOS, centering=(pos(w["focus"]), 0.5))
        p = os.path.join(OUT, w["id"] + ".webp")
        im.save(p, quality=80, method=6)
        print(f"{w['id']}: {os.path.getsize(p) // 1024 or 1}KB")


if __name__ == "__main__":
    main()
