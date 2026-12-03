# 사이트 본문 글꼴 다시 만들기: python make-font.py   (필요: pip install fonttools brotli)
#
# Pretendard Variable(SIL OFL 1.1)에서 사이트에 실제로 쓰인 글자만 뽑아 assets/fonts/site-sans.woff2(약 100KB)로 저장한다.
# CDN의 조각 글꼴은 페이지마다 400KB 넘게 받아야 해서 대신 쓴다. 뽑은 파일은 원본을 고친 것이므로 OFL에 따라
# 글꼴 이름을 "Site Sans"로 바꾸고 저작권·라이선스 표기는 그대로 둔다.
# 새 글자를 넣고 다시 만들지 않아도 깨지지 않는다: 없는 글자는 CDN의 Pretendard 조각으로 채워진다(check.js가 알려 줌).
import io
import os
import sys
import tempfile
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.abspath(__file__))
SOURCES = ["projects.js", "main.js", "index.html", "project.html", "404.html", "pdf.html"]  # check.js의 GLYPH_SOURCES와 같게
STATIC_WEIGHTS = (400, 500, 600, 700, 800)  # 요약본이 쓰는 굵기
SRC_URL = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/variable/woff2/PretendardVariable.woff2"
OUT = os.path.join(ROOT, "assets", "fonts", "site-sans.woff2")
LIST = os.path.join(ROOT, "assets", "fonts", "site-sans.txt")  # 만들 때 쓰인 글자 목록: check.js가 지금 글자와 비교한다


def used_chars():
    text = "".join(open(os.path.join(ROOT, f), encoding="utf-8").read() for f in SOURCES)
    return sorted({c for c in text if ord(c) > 0x7E and not c.isspace()})


def main():
    cache = os.path.join(tempfile.gettempdir(), "PretendardVariable-1.3.9.woff2")
    if not os.path.exists(cache):
        urllib.request.urlretrieve(SRC_URL, cache)
    chars = used_chars()
    unicodes = set(range(0x20, 0x7F)) | {ord(c) for c in chars} | {0xA0, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026}

    font = TTFont(cache)
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=sorted(unicodes))
    sub.subset(font)
    # 굵기 축은 사이트가 쓰는 400~800만 남긴다 (부분 인스턴스: 가변 글꼴은 그대로)
    buf = io.BytesIO()
    font.save(buf)
    font = instancer.instantiateVariableFont(TTFont(io.BytesIO(buf.getvalue())), {"wght": (400, 800)})

    name = font["name"]
    for rec in list(name.names):
        if rec.nameID in (1, 3, 4, 6, 16, 25):
            text = rec.toUnicode().replace("Pretendard Variable", "Site Sans").replace("PretendardVariable", "SiteSans").replace("Pretendard", "Site Sans")
            name.setName(text, rec.nameID, rec.platformID, rec.platEncID, rec.langID)
    name.setName("Subset of Pretendard Variable (SIL OFL 1.1, https://github.com/orioncactus/pretendard) with only the characters this site uses; renamed per OFL.", 10, 3, 1, 0x409)

    font.flavor = "woff2"
    font.save(OUT)
    # 요약본(pdf.html)용 고정 굵기: 가변 글꼴은 PDF에 Type3로 들어가 뷰어에 따라 흐리게 보인다
    font.flavor = None
    buf = io.BytesIO()
    font.save(buf)
    for w in STATIC_WEIGHTS:
        static = instancer.instantiateVariableFont(TTFont(io.BytesIO(buf.getvalue())), {"wght": w}, updateFontNames=True)
        static.flavor = "woff2"
        static.save(os.path.join(ROOT, "assets", "fonts", f"site-sans-{w}.woff2"))
    cmap = font.getBestCmap()
    covered = "".join(c for c in chars if ord(c) in cmap)
    with open(LIST, "w", encoding="utf-8", newline="\n") as f:
        f.write("".join(chars) + "\n")
    missing = "".join(c for c in chars if ord(c) not in cmap)
    print(f"OK: assets/fonts/site-sans.woff2 ({os.path.getsize(OUT) // 1024}KB, 글자 {len(covered)}개)"
          + (f" / 원본에 없어 대체 글꼴로 나오는 글자: {missing}" if missing else ""))


if __name__ == "__main__":
    sys.exit(main())
