# 사이트 본문 글꼴 다시 만들기: python make-font.py   (필요: pip install fonttools brotli)
#
# Pretendard Variable(SIL OFL 1.1)에서 사이트에 실제로 쓰인 글자만 뽑아 assets/fonts/site-sans.woff2(약 100KB)로 저장한다.
# CDN의 조각 글꼴은 페이지마다 400KB 넘게 받아야 해서 대신 쓴다. 뽑은 파일은 원본을 고친 것이므로 OFL에 따라
# 글꼴 이름을 "Site Sans"로 바꾸고 저작권·라이선스 표기는 그대로 둔다.
# 제목 글꼴도 같은 글자로 함께 만든다: 카페24 써라운드(Cafe24 Ssurround, 모든 사용자 무료·상업 사용 가능, https://fonts.cafe24.com)
# → assets/fonts/site-round.woff2. 원본은 이 PC에 설치된 글꼴 파일(없으면 건너뛴다).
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
SOURCES = ["works.js", "site.js", "index.html", "work.html", "resume.html", "404.html"]  # check.js의 GLYPH_SOURCES와 같게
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
    cmap = font.getBestCmap()
    covered = "".join(c for c in chars if ord(c) in cmap)
    with open(LIST, "w", encoding="utf-8", newline="\n") as f:
        f.write("".join(chars) + "\n")
    missing = "".join(c for c in chars if ord(c) not in cmap)
    print(f"OK: assets/fonts/site-sans.woff2 ({os.path.getsize(OUT) // 1024}KB, 글자 {len(covered)}개)"
          + (f" / 원본에 없어 대체 글꼴로 나오는 글자: {missing}" if missing else ""))

    build_round(chars)


ROUND_SRC = [os.path.join(os.environ.get("LOCALAPPDATA", ""), "Microsoft", "Windows", "Fonts", "Cafe24Ssurround-v2.0.otf"),
             r"C:/Windows/Fonts/Cafe24Ssurround-v2.0.otf"]
ROUND_OUT = os.path.join(ROOT, "assets", "fonts", "site-round.woff2")


def build_round(chars):
    src = next((p for p in ROUND_SRC if os.path.exists(p)), None)
    if not src:
        print("건너뜀: Cafe24Ssurround-v2.0.otf가 이 PC에 없어 assets/fonts/site-round.woff2는 그대로 둡니다")
        return
    font = TTFont(src)
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=sorted(set(range(0x20, 0x7F)) | {ord(c) for c in chars} | {0xA0, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026}))
    sub.subset(font)
    font.flavor = "woff2"
    font.save(ROUND_OUT)
    print(f"OK: assets/fonts/site-round.woff2 ({os.path.getsize(ROUND_OUT) // 1024}KB)")


if __name__ == "__main__":
    sys.exit(main())
