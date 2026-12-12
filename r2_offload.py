#!/usr/bin/env python3
"""새 사진을 Cloudflare R2(img.changhoinc.com)로 옮기는 정리 프로그램 (2026-12-12)

GitHub 일꾼(.github/workflows/r2-offload.yml)이 main 에 올라올 때마다 돌린다.
대상 폴더: cases/img, products/<폴더>/img, repair/img (자가수리는 2026-12-12 추가)

하는 일
 1. 대상 폴더의 사진 중 쪽에서 <img src="..."> 로 화면에 쓰는 것을 찾는다
 2. R2 에 같은 자리(예: cases/img/x.webp)로 올리고, 크기가 같은지 확인한다
 3. 회사 주소(https://img.changhoinc.com/...)로 실제로 열리는지 확인한다
 4. 쪽의 src 주소를 R2 주소로 바꾼다
 5. src 말고 다른 곳(공유용 대표 사진 og:image·"image"·thumbnailUrl·href 등)에서
    쓰지 않는 사진만 GitHub 에서 지운다

지키는 것
 - 로고(e3b0b7c00681.png)는 손대지 않는다
 - 공유용 대표 사진은 GitHub 에 남긴다
 - 어디에도 안 쓰이는 사진은 손대지 않는다
 - 하나라도 확인이 안 되면 그 사진은 주소도 안 바꾸고 지우지도 않는다

사용법
    python3 r2_offload.py --dry-run     # 무엇을 옮길지 보고만 한다(열쇠 불필요)
    python3 r2_offload.py               # 실제로 옮긴다(R2_ACCESS_KEY_ID·R2_SECRET_ACCESS_KEY 필요)
"""
import os, re, sys, posixpath, hashlib, mimetypes, urllib.request, collections

ROOT = os.path.dirname(os.path.abspath(__file__))
R2_ENDPOINT = "https://ae1ea58a778c74cd478c1884439f2d7e.r2.cloudflarestorage.com"
BUCKET = "changhoinc-img"
PUBLIC = "https://img.changhoinc.com/"
LOGO = "e3b0b7c00681.png"
EXTS = (".webp", ".jpg", ".jpeg", ".png", ".svg", ".gif")
TARGET_RE = re.compile(r"^(cases/img|products/[^/]+/img|repair/img)/[^/]+$")
SITE_RE = re.compile(r"^https?://(?:www\.)?changhoinc\.com/")

# 쪽 안에서 파일을 가리키는 모든 자리: 속성값, css url(), json 값
ATTR_RE = re.compile(r"""(?P<name>[A-Za-z_:-]+)\s*=\s*(?P<q>["'])(?P<val>.*?)(?P=q)""", re.S)
URL_RE = re.compile(r"""url\(\s*["']?([^"')]+)["']?\s*\)""")
JSON_RE = re.compile(r'''"(?:image|thumbnailUrl|contentUrl|url|logo)"\s*:\s*"([^"]+)"''')
IMG_TAG_RE = re.compile(r"<img\b[^>]*>", re.I | re.S)
SRC_IN_TAG_RE = re.compile(r"""(\bsrc\s*=\s*)(["'])(.*?)\2""", re.I | re.S)


def say(m):
    print(m, flush=True)


def resolve(page, val):
    """쪽(page)에서 쓴 주소(val)가 저장소의 어느 파일인지. 저장소 밖이면 None"""
    v = val.strip()
    if not v or v.startswith(("data:", "#", "mailto:", "tel:", "javascript:")):
        return None
    if v.startswith("//"):
        v = "https:" + v
    if v.startswith("http"):
        if not SITE_RE.match(v):
            return None
        v = "/" + SITE_RE.sub("", v)
    v = v.split("#")[0].split("?")[0]
    if v.startswith("/"):
        t = posixpath.normpath(v.lstrip("/"))
    else:
        t = posixpath.normpath(posixpath.join(posixpath.dirname(page), v))
    return t


def html_files():
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if not d.startswith(".")]
        for f in fn:
            if f.endswith(".html"):
                full = os.path.join(dp, f)
                yield os.path.relpath(full, ROOT).replace(os.sep, "/"), full


def other_text_files():
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if not d.startswith(".")]
        for f in fn:
            if f.endswith((".xml", ".json", ".js", ".css", ".txt", ".webmanifest")):
                full = os.path.join(dp, f)
                yield os.path.relpath(full, ROOT).replace(os.sep, "/"), full


def candidates():
    out = set()
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if not d.startswith(".")]
        for f in fn:
            if not f.lower().endswith(EXTS) or f == LOGO:
                continue
            rel = os.path.relpath(os.path.join(dp, f), ROOT).replace(os.sep, "/")
            if TARGET_RE.match(rel):
                out.add(rel)
    return out


def scan(cands):
    """사진마다 화면 src 로 쓰는 쪽과, 그 밖의 자리에서 쓰는지를 센다"""
    src_use = collections.defaultdict(set)   # 사진 -> {쪽}
    other_use = collections.defaultdict(set)  # 사진 -> {쪽(자리)}
    for rel, full in html_files():
        t = open(full, encoding="utf-8", errors="replace").read()
        src_spans = []
        for tag in IMG_TAG_RE.finditer(t):
            m = SRC_IN_TAG_RE.search(tag.group(0))
            if m:
                tgt = resolve(rel, m.group(3))
                if tgt in cands:
                    src_use[tgt].add(rel)
                s = tag.start() + m.start(3)
                src_spans.append((s, s + len(m.group(3))))
        def in_src(pos):
            return any(a <= pos < b for a, b in src_spans)
        for m in ATTR_RE.finditer(t):
            if in_src(m.start("val")):
                continue
            val = m.group("val")
            parts = [p.strip().split(" ")[0] for p in val.split(",")] if m.group("name").lower().endswith("srcset") else [val]
            for p in parts:
                tgt = resolve(rel, p)
                if tgt in cands:
                    other_use[tgt].add(rel + " [" + m.group("name") + "]")
        for m in list(URL_RE.finditer(t)) + list(JSON_RE.finditer(t)):
            tgt = resolve(rel, m.group(1))
            if tgt in cands:
                other_use[tgt].add(rel + " [json/url]")
    # 사이트맵·스크립트 등 html 밖에서 GitHub 주소로 쓰는 것도 남긴다
    names = {c: c for c in cands}
    for rel, full in other_text_files():
        t = open(full, encoding="utf-8", errors="replace").read()
        if "img/" not in t:
            continue
        for c in names:
            if c in t:
                i = t.find(c)
                if "img.changhoinc.com/" not in t[max(0, i - 30):i]:
                    other_use[c].add(rel)
    return src_use, other_use


def s3():
    import boto3
    from botocore.config import Config
    return boto3.client(
        "s3", endpoint_url=R2_ENDPOINT,
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        region_name="auto", config=Config(retries={"max_attempts": 5}))


def public_ok(key, size):
    req = urllib.request.Request(PUBLIC + key + "?v=offload", method="HEAD",
                                 headers={"User-Agent": "changhoinc-r2-offload"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status == 200 and int(r.headers.get("Content-Length", -1)) == size
    except Exception as e:
        say("  주소 확인 실패 " + key + " " + str(e))
        return False


def upload(cli, key):
    full = os.path.join(ROOT, key)
    size = os.path.getsize(full)
    md5 = hashlib.md5(open(full, "rb").read()).hexdigest()
    try:
        h = cli.head_object(Bucket=BUCKET, Key=key)
        if h["ContentLength"] == size and h.get("ETag", "").strip('"') == md5:
            return public_ok(key, size)
    except Exception:
        pass
    ctype = mimetypes.guess_type(key)[0] or ("image/webp" if key.endswith(".webp") else "application/octet-stream")
    with open(full, "rb") as f:
        cli.put_object(Bucket=BUCKET, Key=key, Body=f, ContentType=ctype,
                       CacheControl="public, max-age=2592000")
    h = cli.head_object(Bucket=BUCKET, Key=key)
    if h["ContentLength"] != size or h.get("ETag", "").strip('"') != md5:
        say("  R2 대조 다름 " + key)
        return False
    return public_ok(key, size)


def rewrite(done):
    """화면 src 만 R2 주소로 바꾼다. 바뀐 쪽 수를 돌려준다"""
    pages = 0
    for rel, full in html_files():
        t = open(full, encoding="utf-8").read()
        n = [0]
        def fix_tag(tm):
            tag = tm.group(0)
            def fix_src(m):
                tgt = resolve(rel, m.group(3))
                if tgt in done and not m.group(3).startswith(PUBLIC):
                    n[0] += 1
                    return m.group(1) + m.group(2) + PUBLIC + tgt + m.group(2)
                return m.group(0)
            return SRC_IN_TAG_RE.sub(fix_src, tag, count=1)
        t2 = IMG_TAG_RE.sub(fix_tag, t)
        if n[0]:
            open(full, "w", encoding="utf-8", newline="").write(t2)
            pages += 1
            say("  주소 %d곳 바꿈: %s" % (n[0], rel))
    return pages


def key_check():
    """열쇠가 R2 에 통하는지: 작은 확인 파일을 올리고, 읽고, 지운다"""
    cli = s3()
    k = "_offload_check/ok.txt"
    body = b"changhoinc r2 offload key check"
    cli.put_object(Bucket=BUCKET, Key=k, Body=body, ContentType="text/plain")
    got = cli.get_object(Bucket=BUCKET, Key=k)["Body"].read()
    cli.delete_object(Bucket=BUCKET, Key=k)
    if got != body:
        raise SystemExit("열쇠 확인 실패: 올린 것과 읽은 것이 다름")
    say("열쇠 확인: R2 올리기·읽기·지우기 정상")


def main():
    dry = "--dry-run" in sys.argv or not os.environ.get("R2_ACCESS_KEY_ID")
    if not dry:
        key_check()
    else:
        say("열쇠 없음 또는 시험 모드")
    cands = candidates()
    src_use, other_use = scan(cands)
    move = sorted(c for c in cands if src_use.get(c))
    say("대상 폴더 사진 %d장 중 화면에서 GitHub 주소로 쓰는 사진 %d장" % (len(cands), len(move)))
    if not move:
        say("옮길 사진 없음")
        return 0
    for c in move:
        keep = "남김(" + ", ".join(sorted(other_use[c]))[:120] + ")" if other_use.get(c) else "GitHub 에서 지움"
        say("  %s (%d바이트, 쪽 %d곳) → %s" % (c, os.path.getsize(os.path.join(ROOT, c)), len(src_use[c]), keep))
    if dry:
        say("시험 모드: 아무것도 바꾸지 않았습니다")
        return 0
    cli = s3()
    done = set()
    for c in move:
        try:
            if upload(cli, c):
                done.add(c)
            else:
                say("  건너뜀(확인 안 됨): " + c)
        except Exception as e:
            say("  건너뜀(오류): %s %s" % (c, e))
    say("R2 확인 끝 %d장 / %d장" % (len(done), len(move)))
    pages = rewrite(done)
    # 바꾼 뒤 다시 세어, 여전히 GitHub 주소로 쓰는 곳이 없는 사진만 지운다
    src2, other2 = scan(cands)
    removed = 0
    for c in sorted(done):
        if not src2.get(c) and not other2.get(c):
            os.remove(os.path.join(ROOT, c))
            removed += 1
    say("결과: 쪽 %d곳 주소 바꿈 · GitHub 에서 사진 %d장 지움 · 남긴 사진 %d장" % (pages, removed, len(done) - removed))
    return 0


if __name__ == "__main__":
    sys.exit(main())
