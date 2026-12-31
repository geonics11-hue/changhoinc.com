/* 기계 용어 풀이(/learn/words.html) — 쪽에 적힌 낱말을 찾아 맞는 줄만 남긴다.
 * 낱말은 쪽에서 바로 읽으므로 낱말을 더해도 이 파일은 고치지 않는다. 안 움직이면 찾기 칸은 숨은 채로 있고 목록은 그대로 보인다. */
(function () {
  'use strict';
  var box = document.getElementById('gw-find'), q = document.getElementById('gw-q'), say = document.getElementById('gw-say');
  if (!box || !q) return;
  var secs = [].slice.call(document.querySelectorAll('.gw')), items = [];
  function n(s) { return String(s || '').toLowerCase().replace(/[\s·\-_.,()\/+—–|]/g, ''); }
  secs.forEach(function (sec) {
    sec.querySelectorAll('li').forEach(function (li) {
      var h = li.querySelector('h3');
      items.push({ li: li, w: [h.firstChild.nodeValue].concat((li.getAttribute('data-k') || '').split(' '), li.getAttribute('data-k') || '').map(n).filter(Boolean), d: n(li.querySelector('p').textContent) });
    });
  });
  function hit(f) { return items.filter(f); }
  function draw() {
    var t = n(q.value), out = items, how = '';
    if (t) {
      // 한 글자는 그 글자로 시작하는 낱말만, 두 글자부터는 낱말 속까지 본다. 없으면 풀이에서 찾는다
      out = hit(function (o) { return o.w.some(function (w) { return t.length < 2 ? w.indexOf(t) === 0 : w.indexOf(t) > -1; }); });
      if (!out.length && t.length > 1) { out = hit(function (o) { return o.d.indexOf(t) > -1; }); how = '풀이에 이 말이 들어 있는 '; }
    }
    items.forEach(function (o) { o.li.hidden = out.indexOf(o) < 0; });
    secs.forEach(function (s) { s.hidden = !s.querySelector('li:not([hidden])'); });
    document.body.classList.toggle('gw-on', !!t);
    say.textContent = !t ? '' : out.length ? how + '낱말 ' + out.length + '개를 찾았습니다.' : '맞는 낱말이 없습니다. ';
    if (t && !out.length) {
      var a = document.createElement('a');
      a.href = './?q=' + encodeURIComponent(q.value.trim()); a.textContent = '배움터 글에서 찾아보기'; say.appendChild(a);
    }
  }
  q.addEventListener('input', draw);
  // 글자 단추를 누르면 찾던 것을 지우고 그 자리로 간다
  document.querySelectorAll('#gw-top a').forEach(function (a) { a.addEventListener('click', function () { if (q.value) { q.value = ''; draw(); } }); });
  box.hidden = false;
  try { var p = new URLSearchParams(location.search).get('q'); if (p) q.value = p; } catch (e) { /* 주소로 찾기를 못 쓰는 브라우저 */ }
  draw();
  window.addEventListener('pageshow', draw);
})();
