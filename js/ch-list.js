/* 긴 목록 나눠 보여 주기 — 고객지원 사례(/cases/) · 자가수리 안내(/repair/) 목록 쪽
 * 카드는 쪽 안에 모두 그대로 있고 처음에는 24장만 보인다. 결과가 1건뿐인 단추는 접어 둔다. 내리려면 ON 을 false 로. */
(function () {
  'use strict';
  var ON = true, STEP = 24, KEY = 'chList:' + location.pathname;
  var box = document.querySelector('.cards');
  if (!ON || !box || window.__chList) return;
  window.__chList = true;
  var cards = [].slice.call(box.querySelectorAll('.card')), max = STEP;
  if (cards.length <= STEP) return;
  // 사례는 주소 끝 날짜(YYMMDD)로 최근 것부터 놓는다. 날짜가 없는 카드는 맨 뒤
  if (location.pathname.indexOf('/cases') === 0) {
    var day = function (c) { var m = /-(\d{6})[a-z]?\.html$/.exec(c.getAttribute('href') || ''); return m ? +m[1] : 0; };
    cards = cards.map(function (c, i) { return { c: c, d: day(c), i: i }; })
      .sort(function (x, y) { return y.d - x.d || x.i - y.i; }).map(function (o) { return o.c; });
    var bag = document.createDocumentFragment();
    cards.forEach(function (c) { bag.appendChild(c); });
    box.appendChild(bag);
  }
  var unit = location.pathname.indexOf('/repair') === 0 ? '편' : '건';

  var css = document.createElement('style');
  css.textContent = '.card.chl-off,.fbtn.chl-off:not(.on){display:none!important}' +
    '.chl-more{display:block;width:100%;max-width:420px;margin:26px auto 0;padding:14px 18px;border:1px solid #0066cc;border-radius:10px;background:#fff;color:#0066cc;font-size:16px;font-weight:700;line-height:1.5;font-family:inherit;cursor:pointer}' +
    '.chl-more[hidden]{display:none}.chl-fold{font-size:13.5px;font-weight:700;color:#0066cc;background:none;border:0;padding:6px 8px;cursor:pointer;font-family:inherit;text-decoration:underline}';
  document.head.appendChild(css);

  var more = document.createElement('button');
  more.type = 'button'; more.className = 'chl-more';
  box.parentNode.insertBefore(more, box.nextSibling);

  function draw() {
    var all = 0, shown = 0;
    cards.forEach(function (c) {
      if (c.style.display === 'none') return c.classList.remove('chl-off');   // 단추로 이미 걸러진 카드
      all++;
      var on = all <= max;
      if (on) shown++;
      c.classList.toggle('chl-off', !on);
    });
    more.hidden = shown >= all;
    more.textContent = '더 보기 (전체 ' + all + unit + ' 중 ' + shown + unit + ')';
  }
  function first() { max = STEP; draw(); }

  more.addEventListener('click', function () {
    var next = cards.filter(function (c) { return c.classList.contains('chl-off'); })[0];
    max += STEP; draw();
    if (next) next.focus({ preventScroll: true });
  });

  // 결과가 1건뿐인 단추는 접어 둔다
  document.querySelectorAll('.frow').forEach(function (row) {
    var few = [].filter.call(row.querySelectorAll('.fbtn'), function (b) {
      if (!b.dataset.v) return false;
      return cards.filter(function (c) { return (' ' + c.dataset[b.dataset.k] + ' ').indexOf(' ' + b.dataset.v + ' ') > -1; }).length < 2;
    });
    if (few.length < 5) return;
    var fold = document.createElement('button'), open = false;
    fold.type = 'button'; fold.className = 'chl-fold';
    function set() {
      few.forEach(function (b) { b.classList.toggle('chl-off', !open); });
      fold.textContent = open ? '접기' : '나머지 분류 ' + few.length + '개 보기';
      fold.setAttribute('aria-expanded', open);
    }
    fold.addEventListener('click', function () { open = !open; set(); });
    row.appendChild(fold); set();
  });

  // 거르는 일은 쪽 안의 원래 코드가 먼저 하고, 그다음에 다시 센다
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.fbtn')) first(); });
  var rq = document.getElementById('rq');
  if (rq) { rq.addEventListener('input', first); rq.addEventListener('keydown', function (e) { if (e.key === 'Enter') first(); }); }

  // 카드를 보고 뒤로 돌아오면 보던 만큼 다시 펼친다
  window.addEventListener('pagehide', function () { try { sessionStorage.setItem(KEY, max); } catch (e) {} });
  try {
    var nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'back_forward') max = Math.max(STEP, +sessionStorage.getItem(KEY) || 0);
  } catch (e) {}
  draw();
})();
