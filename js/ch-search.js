/* 창호종합기계 상단 검색창 — 제품 · 사례 · 자가수리 · 부품 · 설명서까지 찾는다
 * js/ch-call.js 가 불러온다. 자료(js/search-index.json)는 손님이 검색창을 누를 때 한 번만 받는다.
 * 자료를 못 받으면 쪽 안에 있던 원래 검색(기계 분류 이름)이 그대로 움직인다. 내리려면 ON 을 false 로. */
(function () {
  'use strict';
  var ON = true;
  if (!ON || window.__chSearch) return;
  window.__chSearch = true;
  var q = document.getElementById('chg-q'), old = document.getElementById('chg-sg');
  if (!q || !old || !window.fetch) return;
  var box = q.parentNode, sg = null, DATA = null, asked = false, hits = [], sel = -1, open = false;
  var KIND = ['제품', '사례', '자가수리', '부품', '설명서', '안내', '기계 이야기', '배움터', '중고'];
  var BASE = [60, 20, 30, 34, 40, 36, 8, 10, 36], CAP = [5, 2, 2, 2, 2, 2, 1, 1, 2], FIRST = 10, MORE = 60;
  // 같은 뜻으로 쓰는 말 — 어느 쪽으로 쳐도 찾는다
  var SAME = [['매뉴얼', '설명서', '메뉴얼'], ['콜렛', '콜릿', '콜랫', '탭척'], ['리밋', '리미트'], ['태핑', '탭핑', '테핑'],
    ['루터', '루타', '라우터'], ['엔드밀', '앤드밀'], ['용접테이블', '용접정반', '용접다이'], ['펀칭기', '개공기', '펀칭머신'],
    ['클램프기', '클램핑기'], ['원반절단기', '원형절단기'], ['실린더', '씰린더'],
    ['교체', '교환'], ['베어링', '베아링'], ['롤러다이', '롤라다이', '로라다이'], ['면취기', '모따기', '챔버']];

  function n(s) { return String(s || '').toLowerCase().replace(/[\s·\-_.,()\/+—–|]/g, ''); }
  function esc(s) { return s.replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function forms(w) {
    var out = [w];
    SAME.forEach(function (g) { g.forEach(function (a) {
      if (a.length > 1 && w.indexOf(a) !== -1) g.forEach(function (b) { var v = w.replace(a, b); if (out.indexOf(v) < 0) out.push(v); });
    }); });
    return out;
  }
  function has(text, list) { for (var i = 0; i < list.length; i++) if (text.indexOf(list[i]) !== -1) return i + 1; return 0; }

  function search(raw) {
    var whole = n(raw), words = raw.split(/\s+/).map(n).filter(Boolean), out = [];
    if (!whole) return out;
    var all = forms(whole), each = words.map(forms);
    DATA.forEach(function (r, i) {
      var s = 0, a = has(r.t, all);
      if (a) s = 200 - a + (r.t.indexOf(all[a - 1]) === 0 ? 20 : 0);
      else if (each.every(function (f) { return has(r.t, f); })) s = 150;
      else if (whole.length > 3 && n(r.u).indexOf(whole) !== -1) s = 160;   // 옛 모델명으로 찾아도 나오게
      else if (has(r.x, all)) s = 70;
      else if (each.every(function (f) { return has(r.t, f) || has(r.x, f); })) s = 50;
      // 분류 목록 쪽은 기계 이름으로 찾을 때 낱개 기종보다 먼저
      if (s) out.push({ r: r, w: s < 150, s: s + BASE[r.k] + (r.top && s > 140 && (!r.k || r.t.indexOf(whole) === 0) ? 45 : 0) - Math.min(r.t.length, 60) / 10, i: i });
    });
    return out.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
  }
  // 처음 보이는 줄은 한 종류로만 차지 않게 고른다. 제목이 맞는 것을 먼저, 설명 글에만 있는 것은 자리가 남을 때
  function mix(list) {
    var used = [], first = [], rest = [], weak = [];
    list.forEach(function (o) {
      var k = o.r.k;
      if (o.w) return weak.push(o.r);
      used[k] = (used[k] || 0) + 1;
      (used[k] <= CAP[k] && first.length < FIRST ? first : rest).push(o.r);
    });
    return first.concat(rest, weak);
  }

  function draw(full) {
    var raw = q.value.trim();
    sel = -1; q.removeAttribute('aria-activedescendant');
    if (!n(raw)) return hide();
    if (!full) hits = mix(search(raw));
    var show = hits.slice(0, full ? MORE : FIRST), left = hits.length - show.length;
    sg.innerHTML = show.length ? show.map(function (r, i) {
      return '<li role="option" id="chg-o' + i + '" aria-selected="false" data-i="' + i + '"><span class="chg-k' + (r.k ? '' : ' chg-k1') + '">' + KIND[r.k] + '</span><span class="chg-t">' + esc(r.name) + '</span></li>';
    }).join('') + (left > 0 ? (full ? '<li class="chg-none">비슷한 결과가 ' + left + '개 더 있습니다. 낱말을 하나 더 넣어 보세요.</li>'
      : '<li class="chg-more" role="option" id="chg-more" aria-selected="false">결과 ' + hits.length + '개 모두 보기</li>') : '')
      : '<li class="chg-none"><span class="chg-t">찾으시는 이름이 없습니다. <a href="/#contact" style="color:#0066cc">문의해 주시면 찾아 드립니다</a></span></li>';
    if (!full) sg.scrollTop = 0;
    sg.hidden = false; open = true; q.setAttribute('aria-expanded', 'true');
  }
  function hide() { sg.hidden = true; open = false; sel = -1; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); }
  function mark(d) {
    var li = sg.querySelectorAll('[role="option"]');
    if (!li.length) return;
    if (sel >= 0 && li[sel]) li[sel].setAttribute('aria-selected', 'false');
    sel = sel < 0 && d < 0 ? li.length - 1 : (sel + d + li.length) % li.length;
    li[sel].setAttribute('aria-selected', 'true'); li[sel].scrollIntoView({ block: 'nearest' });
    q.setAttribute('aria-activedescendant', li[sel].id);
  }
  function pick(li) { if (li.id === 'chg-more') draw(true); else window.location.href = hits[+li.getAttribute('data-i')].u; }

  function start(rows) {
    DATA = rows.map(function (r) { return { k: r[0], name: r[1], u: r[2], t: n(r[1]), x: n(r[1] + ' ' + r[3] + (r[0] === 5 ? '' : ' ' + KIND[r[0]])), top: (r[0] === 0 || r[0] === 5 || r[0] === 8) && /\/$/.test(r[2]) }; });
    var css = document.createElement('style');
    css.textContent = '#chg-sg{max-height:min(66vh,560px);overflow-y:auto}#chg-sg .chg-t{min-width:0;word-break:keep-all;overflow-wrap:anywhere}#chg-sg li{min-height:42px}#chg-sg .chg-more{justify-content:center;color:#0066cc;font-weight:700;border-top:1px solid #e5e5ea}';
    document.head.appendChild(css);
    sg = old.cloneNode(false); sg.hidden = true;           // 원래 목록에 걸린 동작을 떼어 낸다
    old.parentNode.replaceChild(sg, old);
    // 검색창 자체는 그대로 두고(한글 치는 중에 끊기지 않게) 원래 동작보다 먼저 받는다
    box.addEventListener('input', function (e) { if (e.target === q) { e.stopPropagation(); draw(); } }, true);
    box.addEventListener('keydown', function (e) {
      if (e.target !== q) return;
      e.stopPropagation();
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Escape') hide();
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (open) mark(e.key === 'ArrowDown' ? 1 : -1); else draw(); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (!open) draw();
        else if (hits.length) pick(sg.querySelectorAll('[role="option"]')[Math.max(sel, 0)]);
      }
    }, true);
    q.addEventListener('focus', function () { if (q.value) draw(); });
    sg.addEventListener('click', function (e) { var li = e.target.closest('[role="option"]'); if (li) { e.stopPropagation(); pick(li); } });
    sg.addEventListener('mousedown', function (e) { if (!e.target.closest('a')) e.preventDefault(); });   // 누르는 동안 검색창에서 벗어나지 않게
    document.addEventListener('click', function (e) { if (open && !box.contains(e.target)) hide(); });
    if (q.value && document.activeElement === q) draw();
  }
  function load() {
    if (asked) return;
    asked = true;
    fetch('/js/search-index.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(start)
      .catch(function () { asked = !!DATA; });              // 못 받으면 원래 검색 유지, 다음에 누를 때 다시 받는다
  }
  q.placeholder = '기계 · 모델명 · 부품 · 수리 찾기';
  q.setAttribute('aria-label', '자사몰 전체 검색');
  q.addEventListener('focus', load);
  q.addEventListener('input', load);
  if (document.activeElement === q) load();
})();
