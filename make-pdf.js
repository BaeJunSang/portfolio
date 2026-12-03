// 내려받기용 PDF 다시 만들기: node make-pdf.js
// projects.js·main.js·style.css·pdf.html을 고친 뒤 실행한다. Chrome이 필요하다 (경로가 다르면 CHROME 환경 변수로 지정).
// pdf.html을 그대로 인쇄하므로 사이트의 요약본과 같은 문서가 나온다.
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const { pathToFileURL } = require("url");

const PDF = path.join(__dirname, "assets", "baejunsang-portfolio.pdf");
const STAMP = PDF + ".src"; // PDF를 만들 때 쓴 원본 파일들의 해시: check.js가 최신인지 비교한다
const SOURCES = ["projects.js", "main.js", "style.css", "pdf.html"];

// 줄 끝(CRLF/LF)은 체크아웃 환경마다 달라서 빼고 계산한다
function sourceHash() {
  const h = crypto.createHash("sha256");
  for (const f of SOURCES) h.update(fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\r/g, ""));
  return h.digest("hex").slice(0, 16);
}

function findChrome() {
  const list = [process.env.CHROME,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium"];
  return list.find(p => p && fs.existsSync(p));
}

if (require.main === module) {
  const chrome = findChrome();
  if (!chrome) { console.error("Chrome을 찾지 못함: CHROME 환경 변수에 chrome 실행 파일 경로를 넣어 주세요"); process.exit(1); }
  // 매번 빈 프로필로 인쇄한다: 예전 style.css·main.js가 캐시에서 나오지 않게
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "pdf-profile-"));
  try {
    execFileSync(chrome, ["--headless=new", "--disable-gpu", `--user-data-dir=${profile}`, "--no-pdf-header-footer",
      "--virtual-time-budget=10000", `--print-to-pdf=${PDF}`, pathToFileURL(path.join(__dirname, "pdf.html")).href], { stdio: "ignore" });
  } finally {
    fs.rmSync(profile, { recursive: true, force: true });
  }
  // Chrome은 webp를 무손실 PNG로 다시 넣어 파일이 커진다(약 6MB). python과 pymupdf가 있으면
  // 300dpi JPEG로 다시 압축해 1MB대로 줄인다(지원서 첨부 용량 제한 대비). 없으면 그대로 둔다.
  // 만든 날짜는 지운다: 내용이 같으면 같은 파일이 나와 git에 새 사본이 쌓이지 않게
  const squeeze = `import pymupdf,sys,os
p=sys.argv[1]; d=pymupdf.open(p)
d.rewrite_images(dpi_threshold=320, dpi_target=300, quality=85)
d.set_metadata({"title": "배준상 포트폴리오", "author": "배준상", "producer": "", "creator": "", "creationDate": "", "modDate": ""})
d.save(p+".tmp", garbage=4, deflate=True, no_new_id=True); d.close(); os.replace(p+".tmp", p)`;
  const py = ["python3", "python"].find(cmd => {
    try { execFileSync(cmd, ["-c", "import pymupdf"], { stdio: "ignore" }); return true; } catch { return false; }
  });
  if (py) execFileSync(py, ["-c", squeeze, PDF], { stdio: "inherit" });
  else console.log("이미지 압축 건너뜀: python과 pymupdf(pip install pymupdf)가 있으면 파일이 1MB대로 줄어든다");
  fs.writeFileSync(STAMP, sourceHash() + "\n");
  console.log(`OK: ${path.relative(__dirname, PDF)} (${(fs.statSync(PDF).size / 1e6).toFixed(1)}MB)`);
}

module.exports = { PDF, STAMP, sourceHash };
