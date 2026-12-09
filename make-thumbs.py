# 작은 그림과 작업 공유 이미지 만들기: python make-thumbs.py   (필요: pip install pillow)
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
SOCIAL = os.path.join(ROOT, "assets", "social")
SIZE = 96


def works():
    js = 'const {WORKS}=require("./works.js");console.log(JSON.stringify(WORKS.map(w=>({id:w.id,hero:w.hero,focus:w.focus||"",feature:w.featured?.[0]}))))'
    return json.loads(subprocess.check_output(["node", "-e", js], cwd=ROOT, encoding="utf-8"))


def pos(focus):
    # "15% 50%" 같은 object-position에서 가로 비율만 쓴다(세로는 가운데)
    m = re.match(r"\s*([\d.]+)%", focus or "")
    return float(m.group(1)) / 100 if m else 0.5


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(SOCIAL, exist_ok=True)
    for w in works():
        center = (pos(w["focus"]), 0.5)
        with Image.open(os.path.join(ROOT, w["hero"])) as source:
            hero = ImageOps.exif_transpose(source).convert("RGB")
        ImageOps.fit(hero, (SIZE, SIZE), Image.LANCZOS, centering=center).save(
            os.path.join(OUT, w["id"] + ".webp"), quality=80, method=6
        )
        if w.get("feature"):
            with Image.open(os.path.join(ROOT, w["feature"])) as source:
                hero = ImageOps.exif_transpose(source).convert("RGB")
            center = (0.5, 0.5)
            ImageOps.fit(hero, (420, 280), Image.LANCZOS, centering=center).save(
                os.path.join(OUT, w["id"] + "-feature.webp"), quality=84, method=6
            )
        social = os.path.join(SOCIAL, w["id"] + ".jpg")
        ImageOps.fit(hero, (1200, 630), Image.LANCZOS, centering=center).save(
            social, quality=88, optimize=True
        )
        print(f"{w['id']}: 공유 이미지 {os.path.getsize(social) // 1024}KB")


if __name__ == "__main__":
    main()
