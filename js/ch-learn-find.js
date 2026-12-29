/* 기계 배움터 글 찾기(/learn/) — 입구 목록에 있는 글을 낱말로 찾고, 3D 그림이 있는 글만 골라 본다.
 * 제목은 입구 목록에서 바로 읽으므로 글을 더해도 이 파일은 고치지 않는다.
 * 소개 문구는 상단 검색창과 같은 자료(js/search-index.json)를 찾기 칸을 누를 때 한 번만 받는다. 못 받으면 제목으로만 찾는다.
 * 이 파일이 안 움직이면 찾기 칸은 숨은 채로 있고 글 목록은 그대로 보인다. */
(function () {
  'use strict';
  var box = document.getElementById('lh-find'), q = document.getElementById('lh-q');
  if (!box || !q) return;
  var res = document.getElementById('lh-res'), say = document.getElementById('lh-say'), only = document.getElementById('lh-3d');
  var wrap = document.querySelector('.wrap'), FIRST = 8, KEY = 'learnFind', items = [], asked = false, full = false;
  // 같은 뜻으로 쓰는 말 — 현장에서 부르는 이름으로 쳐도 찾는다
  var SAME = [['버니어캘리퍼스', '노기스', '캘리퍼스', '캘리퍼'], ['마이크로미터', '마이크로메타'], ['스테인리스', '스텐', '서스'],
    ['압축기', '컴프레서', '콤프레샤', '콤프레셔', '컴프레셔'], ['솔레노이드밸브', '솔밸브', '전자밸브'], ['패킹', '빠킹'], ['그리스', '구리스'],
    ['모터', '모타'], ['단추', '버튼'], ['접지', '어스'], ['알루미늄', '알미늄'], ['줄질', '야스리'], ['베어링', '베아링'], ['리밋', '리미트'],
    ['탭', '태핑', '탭핑'], ['엔드밀', '앤드밀'], ['실린더', '씰린더'], ['교체', '교환', '바꿀'], ['비상정지', '비상스위치'], ['공차', '허용차'],
    ['고장', '수리'], ['피엘씨', 'plc'], ['끼워맞춤', '끼움']];

  function n(s) { return String(s || '').toLowerCase().replace(/[\s·\-_.,()\/+—–|]/g, ''); }
  function text(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function forms(w) {
    var out = [w];
    SAME.forEach(function (g) {
      // 긴 말부터 견주어, 맞은 말 하나만 같은 뜻의 다른 말로 바꾼다
      var a = g.slice().sort(function (x, y) { return y.length - x.length; }).filter(function (x) { return x.length > 1 ? w.indexOf(x) > -1 : w === x; })[0];
      if (a) g.forEach(function (b) { var v = w.replace(a, b); if (out.indexOf(v) < 0) out.push(v); });
    });
    return out;
  }
  function has(t, list) { return list.some(function (w) { return t.indexOf(w) > -1; }); }

  document.querySelectorAll('.lh-subj').forEach(function (sec) {
    var subj = text(sec.querySelector('.lh-head .h2'));
    sec.querySelectorAll('.lh-col').forEach(function (col) {
      var some = false;
      col.querySelectorAll('li.on').forEach(function (li) {
        var a = li.querySelector('a'), no = a.querySelector('.no'), d3 = !!li.querySelector('.d3');
        var t = text(a).slice(no ? text(no).length : 0).trim();
        some = some || d3;
        li.classList.toggle('no3', !d3);
        items.push({ u: a.getAttribute('href'), name: t, at: subj + ' · ' + (no ? text(no) : '현장 예시'), d3: d3, field: !no, t: n(subj + t), x: '',
          parts: t.toLowerCase().split(/[\s·\-—(),\/]+/) });
      });
      col.classList.toggle('no3', !some);
    });
  });

  function load() {
    if (asked || !window.fetch) return;
    asked = true;
    fetch(q.getAttribute('data-src')).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (rows) {
      var by = {};
      rows.forEach(function (r) { if (r[0] === 7) by[r[2].split('/').pop()] = n(r[1] + ' ' + r[3].replace(/기계 배움터[^.]*글입니다\.?/, '')); });
      items.forEach(function (o) { if (!o.field) o.x = by[o.u.split('/').pop()] || ''; });
      if (q.value.trim()) draw();
    }).catch(function () { asked = false; });
  }

  function search() {
    var each = q.value.split(/\s+/).map(n).filter(Boolean).map(forms), all = forms(n(q.value)), out = [];
    items.forEach(function (o, i) {
      if (only.checked && !o.d3) return;
      var s = 0;
      if (has(o.t, all) || each.every(function (f) { return has(o.t, f); })) {
        s = 100;
        // 「축」을 쳤을 때 「압축」보다 「축과 베어링」이 먼저 나오게
        if (each.some(function (f) { return o.parts.some(function (p) { return f.some(function (w) { return p.indexOf(w) === 0; }); }); })) s += 30;
      } else if (each.every(function (f) { return has(o.t, f) || has(o.x, f); })) s = 40;
      if (s) out.push({ o: o, s: s - (o.field ? 20 : 0), i: i });
    });
    return out.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
  }
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }

  function draw() {
    var on = !!n(q.value), hits = on ? search() : [];
    wrap.classList.toggle('only3', only.checked);
    res.textContent = ''; res.hidden = !hits.length;
    hits.slice(0, full ? hits.length : FIRST).forEach(function (h) {
      var li = el('li'), a = el('a');
      a.href = h.o.u;
      a.appendChild(el('span', 'at', h.o.at)); a.appendChild(el('span', 'nm', h.o.name));
      if (h.o.d3) a.appendChild(el('span', 'tg d3', '3D'));
      li.appendChild(a); res.appendChild(li);
    });
    if (!full && hits.length > FIRST) {
      var li = el('li', 'more'), b = el('button', '', '찾은 글 ' + hits.length + '편 모두 보기');
      b.type = 'button';
      b.addEventListener('click', function () { full = true; draw(); var nx = res.querySelectorAll('a')[FIRST]; if (nx) nx.focus(); });
      li.appendChild(b); res.appendChild(li);
    }
    say.textContent = on ? (hits.length ? '찾은 글 ' + hits.length + '편' : '찾는 글이 없습니다. 더 짧은 낱말로 찾거나 아래 과목에서 골라 주세요.' + (only.checked ? ' 「3D 그림이 있는 글만 보기」를 끄면 더 나올 수 있습니다.' : ''))
      : only.checked ? '아래 과목 목록에 3D 그림이 있는 글만 남겼습니다.' : '';
    try { sessionStorage.setItem(KEY, JSON.stringify({ q: q.value, d: only.checked })); } catch (e) {}
  }

  q.addEventListener('focus', load);
  q.addEventListener('input', function () { load(); full = false; draw(); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); q.blur(); } });
  only.addEventListener('change', function () { full = false; draw(); });
  box.querySelectorAll('.lh-ex button').forEach(function (b) {
    b.addEventListener('click', function () { q.value = b.textContent; full = false; load(); draw(); });
  });

  // 글을 읽고 뒤로 돌아오면 찾던 것을 되살린다. /learn/?q=베어링 처럼 낱말을 넣은 주소로도 열린다
  try {
    var nav = performance.getEntriesByType('navigation')[0], old = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (nav && nav.type === 'back_forward' && old) { q.value = old.q || ''; only.checked = !!old.d; }
    else { q.value = new URLSearchParams(location.search).get('q') || ''; only.checked = false; }
  } catch (e) {}
  var cnt = document.getElementById('lh-3n');
  if (cnt) cnt.textContent = ' (' + items.filter(function (o) { return o.d3; }).length + '편)';
  box.hidden = false;
  if (q.value) load();
  draw();
})();
