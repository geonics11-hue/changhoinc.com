#!/usr/bin/env python3
"""검색창 자료(js/search-index.json) 만들기 — 외부 패키지 불필요. 저장소 뿌리에서 python3 generate_search_index.py
한 줄 = [종류, 제목, 주소, 찾을 때만 쓰는 글]. 종류: 0 제품 1 사례 2 자가수리 3 부품 4 설명서 5 안내 6 기계 이야기 7 배움터 8 중고"""
import html, json, os, re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
KIND = {'products': 0, 'cases': 1, 'repair': 2, 'parts': 3, 'stories': 6, 'learn': 7, 'used': 8}
MANUAL = {  # 여러 기종이 함께 쓰는 설명서와 도면의 이름
    'r-notcher-manual': '모터식 · 수동식 R노칭기 사용 설명서',
    'servo-tapping-machine-manual': '서보 탭핑기 사용 설명서',
    'servo-tapping-machine-standard-manual': '서보 탭핑기 일반형 사용 설명서',
    'servo-tapping-machine-oil-spray-manual': '서보 탭핑기 절삭유 분사식 사용 설명서',
    'tp-pipe-punching-manual': '원형파이프 유압 펀칭기 사용 설명서',
    'wtm-1c-sliding-manual': 'WTM-1C 원반 절단기 사용 설명서',
    'wtm-mnr1-manual': '모터식 R노칭기 WTM-MNR1 사용 설명서',
    'wtmd-ar-al-n04-manual': '디지털 롤러다이 WTMD-AR-N04 · AL-N04 사용 설명서',
    'wtmd-cnc-1x1-manual': 'WTMD 1X1 CNC 3축 루터 가공기 사용 설명서',
    'wtmm-cnc-3axis-manual': 'WTMM-CNC 1헤드 3축 루터 가공기 사용 설명서',
    'wtmm-cnc-c-series-manual': 'WTMM-CNC-C 2헤드 루터 가공기 사용 설명서',
    'wtmz-450-500-manual-en': 'WTMZ-450(500) 자동 연속 절단기 영문 설명서',
    'wtmz-550-100x300-manual': 'WTMZ-550 · 100X300 카피루터기 사용 설명서',
    'gt12-gt24-tc820-collet-drawing': '탭 콜렛 GT12 · GT24 · TC820 도면',
    'tc1433-collet-drawing': '탭 콜렛 TC1433 도면'}
GUIDE = [
    ('수리 접수', '/?tab=as-req#contact', '수리 고장 as 에이에스 정비 출장 접수 문의'),
    ('제품 견적 문의', '/?tab=quotation#contact', '견적 가격 구매 상담 문의 주문'),
    ('회사 위치 · 오시는 길', '/about/', '주소 위치 전시장 찾아오시는 길 약도 방문 전화번호 연락처')]
strip = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
def meta(s, name):
    m = re.search(r'<meta(?=[^>]*name=["\']%s["\'])[^>]*?content=(["\'])(.*?)\1' % name, s, re.I | re.S)
    return strip(m.group(2)) if m else ''
rows, pdf = [], {}
for folder, dirs, files in os.walk(ROOT):
    dirs[:] = sorted(d for d in dirs if not d.startswith('.'))
    for name in sorted(files):
        if not name.endswith('.html') or re.match(r'_|google|index_', name): continue
        rel = os.path.relpath(os.path.join(folder, name), ROOT).replace(os.sep, '/')
        if rel in ('index.html', 'thanks.html', 'privacy.html'): continue
        s = open(os.path.join(ROOT, rel), encoding='utf-8', errors='ignore').read()
        if 'noindex' in meta(s, 'robots') or re.search(r'http-equiv=["\']refresh', s, re.I): continue
        m = re.search(r'<title>(.*?)</title>', s, re.S)
        t = re.sub(r'\s*[|—]\s*창호종합기계\s*$', '', strip(m.group(1)) if m else '')
        if not t: continue
        kind = KIND.get(rel.split('/')[0], 5)
        slug = '' if name == 'index.html' else name[:-5]
        rows.append([kind, t, '/' + re.sub(r'index\.html$', '', rel), (meta(s, 'description') + ' ' + slug).strip()])
        if kind == 0:
            for p in set(re.findall(r'manuals/([\w.-]+)\.pdf', s)): pdf.setdefault(p, []).append(t)
for f in sorted(os.listdir(os.path.join(ROOT, 'manuals'))):
    k = f[:-4]
    if f.endswith('.pdf') and k in pdf:
        t = MANUAL.get(k) or re.split(r'\s[—|]\s', pdf[k][0])[0] + ' 사용 설명서'
        rows.append([4, t, '/manuals/' + f, '매뉴얼 설명서 pdf ' + ' '.join(pdf[k])])
rows += [[5, t, u, k] for t, u, k in GUIDE]
out = os.path.join(ROOT, 'js', 'search-index.json')
new = '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n'
open(out, 'w', encoding='utf-8', newline='\n').write(new)
print('검색 자료', len(rows), '줄')
