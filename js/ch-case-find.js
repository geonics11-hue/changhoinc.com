/* 고객지원 사례 찾기(/cases/) — 업종 · 자재 · 치수 · 기계 종류와 낱말로 고른다.
 * 카드의 data-b(업종) · data-a(자재) · data-s(치수)는 값이 여럿이면 | 로 나눈다. data-w 는 낱말 찾기에만 쓴다.
 * 최근 순과 24건씩 보기는 ch-list.js 가 맡으므로 이 파일을 먼저 부른다. */
(function () {
  'use strict';
  var box = document.getElementById('case-find'), q = document.getElementById('rq');
  if (!box || !q) return;
  var KEY = 'caseFind', st = {}, sel = {}, cards = [];
  var SIZE = [
    ['탭 크기', ['탭 M12 이하', '탭 M16', '탭 M20 ~ M24', '탭 M30 ~ M36', '탭 M42 ~ M48']],
    ['톱날 크기', ['톱날 16인치', '톱날 18인치', '톱날 20인치 이상']],
    ['롤러다이 길이', ['롤러다이 1 ~ 2m', '롤러다이 3m', '롤러다이 4m', '롤러다이 5 ~ 6m']],
    ['파이프 종류', ['강관 25A', '강관 40A', '각파이프']],
    ['용접테이블 크기', ['테이블 2m 미만', '테이블 2m 이상']]
  ];
  var AX = {
    b: ['창호 · 문', '방충망', '금속 가공', '파이프 · 난간', '용접 작업', '그 밖의 업종'],
    a: ['알루미늄', 'PVC', '철 · 금속', '스테인리스 · 구리', '목재'],
    s: SIZE,
    m: []
  };
  var TWO = ['CNC 루터기', 'PVC 루터', 'R 노칭기', '물구멍 펀칭기', '코너 사상기', '문틀 조립기', '컨테이너 하차', '설비 점검'];
  var SAME = { '샷시': '창호', '샤시': '창호', '새시': '창호', '스텐': '스테인리스', '서스': '스테인리스', '태핑': '탭핑', '쇠파이프': '강관', '동판': '구리', '나무': '목재' };
  var OLD = { '금속': '철 · 금속', '강관': '철 · 금속', '알루미늄': '알루미늄', 'PVC': 'PVC', '목재': '목재' };

  function squash(s) { return s.toLowerCase().replace(/\s+/g, ''); }
  function list(s) { return s ? s.split('|') : []; }
  function machines(s) {
    var out = [];
    TWO.forEach(function (t) { if ((' ' + s + ' ').indexOf(' ' + t + ' ') > -1) { out.push(t); s = (' ' + s + ' ').replace(' ' + t + ' ', '  '); } });
    return out.concat(s.split(' ').filter(Boolean));
  }
  document.querySelectorAll('.cards .card').forEach(function (el) {
    var d = el.dataset, r = { el: el, b: list(d.b), s: list(d.s), m: machines(d.m || '') };
    // 자재 이름표(data-a)가 없는 카드는 예전 값(data-t)으로 읽는다
    r.a = d.a !== undefined ? list(d.a) : (d.t || '').split(' ').map(function (x) { return OLD[x]; }).filter(Boolean);
    var cb = el.querySelector('.cb');
    var text = [cb ? cb.textContent : '', r.b.join(' '), r.a.join(' '), r.s.join(' '), r.m.join(' '), d.w || ''].join(' ').toLowerCase();
    r.words = text.replace(/(\d)\s+(a|m|인치)(?![a-z])/g, '$1$2');
    r.flat = squash(text);
    cards.push(r);
  });

  function wordHit(r) {
    return q.value.trim().split(/\s+/).filter(Boolean).every(function (w) {
      w = squash(SAME[w] || w);
      // M24 · 40A · 3m · 16인치처럼 숫자가 든 말은 그 숫자만 찾는다(M1 로 M16 이 나오지 않게)
      if (/^(m\d+|\d+(a|m|인치))$/.test(w)) return new RegExp('(^|[^a-z0-9.,])' + w + '(?![0-9a-z])').test(r.words);
      return r.flat.indexOf(w) > -1;
    });
  }
  function hit(r, skip) {
    return wordHit(r) && Object.keys(AX).every(function (k) { return k === skip || !st[k] || r[k].indexOf(st[k]) > -1; });
  }

  var count = {};
  cards.forEach(function (r) { r.m.forEach(function (m) { count[m] = (count[m] || 0) + 1; }); });
  AX.m = Object.keys(count).filter(function (m) { return count[m] > 1; }).sort(function (x, y) { return count[y] - count[x]; });

  function option(v) { var o = document.createElement('option'); o.value = v; o.dataset.l = v; return o; }
  Object.keys(AX).forEach(function (k) {
    var s = sel[k] = document.getElementById('cf-' + k);
    AX[k].forEach(function (v) {
      if (typeof v === 'string') return s.appendChild(option(v));
      var g = document.createElement('optgroup'); g.label = v[0];
      v[1].forEach(function (x) { var o = option(x); o.dataset.l = x.replace(/^(탭|톱날|롤러다이|테이블) /, ''); g.appendChild(o); });
      s.appendChild(g);
    });
    s.addEventListener('change', function () { st[k] = s.value; changed(); });
  });

  var res = document.getElementById('cf-res'), empty = document.querySelector('.empty');
  function button(text, label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = text; if (label) b.setAttribute('aria-label', label); if (cls) b.className = cls;
    b.addEventListener('click', fn); res.appendChild(b);
  }
  function apply() {
    var n = 0;
    cards.forEach(function (r) { var ok = hit(r); r.el.style.display = ok ? '' : 'none'; if (ok) n++; });
    if (empty) empty.style.display = n ? 'none' : 'block';
    Object.keys(AX).forEach(function (k) {
      var c = {};
      cards.forEach(function (r) { if (hit(r, k)) r[k].forEach(function (v) { c[v] = (c[v] || 0) + 1; }); });
      [].forEach.call(sel[k].options, function (o) {
        if (!o.value) return;
        o.textContent = o.dataset.l + ' (' + (c[o.value] || 0) + ')';
        o.disabled = !c[o.value] && st[k] !== o.value;
      });
      sel[k].value = st[k] || '';
      sel[k].classList.toggle('on', !!st[k]);
    });
    res.textContent = '';
    var strong = document.createElement('strong'); strong.textContent = n + '건'; res.appendChild(strong);
    var any = !!q.value.trim();
    Object.keys(AX).forEach(function (k) {
      if (!st[k]) return;
      any = true;
      button(st[k] + ' ×', st[k] + ' 빼기', '', function () { st[k] = ''; changed(); sel[k].focus(); });
    });
    if (any) button('모두 지우기', '', 'clr', function () { st = {}; q.value = ''; changed(); q.focus(); });
    try { sessionStorage.setItem(KEY, JSON.stringify({ q: q.value, st: st })); } catch (e) {}
  }
  // ch-list.js 가 낱말 칸의 input 을 듣고 처음 24건부터 다시 센다
  function changed() { q.dispatchEvent(new Event('input')); }
  q.addEventListener('input', apply);

  // 사례를 보고 뒤로 돌아오면 고른 것을 되살린다. /cases/?q=M24 처럼 낱말을 넣은 주소로도 열린다
  try {
    var nav = performance.getEntriesByType('navigation')[0], old = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (nav && nav.type === 'back_forward' && old) { q.value = old.q || ''; st = old.st || {}; }
    else q.value = new URLSearchParams(location.search).get('q') || '';
  } catch (e) {}
  box.hidden = false;
  apply();
})();
