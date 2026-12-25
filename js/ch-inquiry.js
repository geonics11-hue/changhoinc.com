/* 문의 단추 → 문의 양식 바로 연결 (2026-12-22 시안)
 *  하는 일
 *   ① 첫 화면: data-open-tab 이 붙은 단추를 누르면 그 문의 탭을 열고, 기계 이름·제품 칸을 채운 뒤 문의 칸으로 간다
 *   ② 주소로 열기: /?tab=quotation&model=WTM-1C-02#contact  (블로그·유튜브 설명란에 쓸 수 있다)
 *   ③ 다른 쪽(제품·수입대행·자가수리·중고)에서 「문의하기」를 누르고 오면 그 쪽에 맞는 탭을 연다
 *      ③ 은 이 파일을 그 쪽들에서도 불러와야 움직인다 → js/ch-call.js 맨 아래에 한 묶음 추가(3단계)
 *  지키는 것
 *   - 손님이 직접 친 글은 덮어쓰지 않는다 (빈 칸이거나, 앞서 이 파일이 채운 글일 때만 바꾼다)
 *   - 손님 이름·연락처는 저장하지 않는다. 저장하는 것 = 탭 이름 · 기계 이름 · 제품 라인 (10분, 창을 닫으면 지워짐)
 *  내리려면 ON 을 false 로 */
(function () {
  'use strict';
  var ON = true;
  if (!ON || window.__chInquiry) return;
  window.__chInquiry = true;

  var KEY = 'chInquiry', LIVE_MS = 10 * 60 * 1000;
  // 탭 이름 → 기계 이름을 넣을 칸
  var FIELD = { 'import-req': 'i-machine', 'quotation': 'q-model', 'as-req': 'a-model', 'used-req': 'u-model' };
  // 제품 주소의 번호 → 견적 양식 「제품 선택」 글자 (index.html 의 option 과 글자까지 같아야 한다)
  var LINE = [
    [/^\/products\/109\/(index-b|wtm-chh|ud-pb)/, '파이프 축관기 · 벤딩기'],
    [/^\/products\/111\//, '용접테이블 · D28 악세사리'],
    [/^\/products\/10[12]\//, '알루미늄 절단기 · 원형절단기'],
    [/^\/products\/104\//, '탭핑기 · 서보탭핑기'],
    [/^\/products\/103\//, '유압 펀칭기 · 프레스'],
    [/^\/products\/109\//, 'R노칭기 · 파이프 노칭기'],
    [/^\/products\/107\//, '챔버 · 면취기 · 모따기'],
    [/^\/products\/100\//, '금속절단기 · 밴드쏘'],
    [/^\/products\/(105|106|108|110|199|line-bend)\//, '절곡·벤딩기 · 전선 차핑기'],
    [/^\/products\/(20\d|line-al)\//, '알루미늄 창호기계'],
    [/^\/products\/(30\d|line-pvc)\//, 'PVC 창호기계 · PVC 용접기'],
    [/^\/products\/4\d\d\//, '랩핑기 · 유리 가공기 · 창호 설비'],
    [/^\/products\/(50[1-5]|line-blade)\//, '톱날 · 컷트날 · 열판']
  ];
  function lineOf(path) {
    for (var i = 0; i < LINE.length; i++) if (LINE[i][0].test(path)) return LINE[i][1];
    return '';
  }
  function short(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 80); }

  function put(el, v) {
    if (!el || !v) return;
    if (el.value && el.value !== el.getAttribute('data-auto')) return;   // 손님이 친 글은 그대로
    el.value = v;
    if (el.value === v) el.setAttribute('data-auto', v);
  }

  /* 받는 쪽 — 문의 양식이 있는 쪽(첫 화면) */
  function open(q, from) {
    if (!q || !Object.prototype.hasOwnProperty.call(FIELD, q.tab)) return false;
    var pill = document.querySelector('.tab-pill[data-tab="' + q.tab + '"]');
    if (!pill) return false;
    pill.click();
    var model = short(q.model);
    put(document.getElementById(FIELD[q.tab]), model);
    if (q.tab === 'quotation') put(document.getElementById('q-product'), q.line);
    var say = document.getElementById('ask-say');
    if (say) {
      var box = document.getElementById(FIELD[q.tab]), on = !!model && !!box && box.value === model;
      say.textContent = on ? '「' + model + '」 문의입니다. 기계 이름은 적어 두었으니 연락처를 남겨 주세요.' : '';
      say.hidden = !on;
    }
    try { if (typeof window.gtag === 'function') window.gtag('event', 'inquiry_open', { inquiry_tab: q.tab, inquiry_model: model, inquiry_from: from }); } catch (e) {}
    return true;
  }
  function go(tab) {
    var box = document.getElementById('contact');
    if (!box) return;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    // 컴퓨터에서만 첫 칸에 커서를 둔다 (휴대폰은 자판이 갑자기 올라오지 않게)
    if (window.matchMedia && matchMedia('(pointer: fine)').matches) {
      var first = document.querySelector('#' + tab + ' input[required]');
      if (first) first.focus({ preventScroll: true });
    }
  }

  function start() {
    var hasForm = !!document.querySelector('.tab-pill[data-tab]');

    if (hasForm) {
      // 손님이 직접 탭을 바꾸면 안내 한 줄은 거둔다
      document.addEventListener('click', function (e) {
        var say = document.getElementById('ask-say');
        if (say && e.isTrusted && e.target.closest && e.target.closest('.tab-pill')) say.hidden = true;
      });
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('[data-open-tab]') : null;
        if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
        var tab = a.getAttribute('data-open-tab');
        if (open({ tab: tab, model: a.getAttribute('data-model'), line: a.getAttribute('data-line') }, 'home')) {
          e.preventDefault();
          go(tab);
        }
      });
      var p = new URLSearchParams(location.search), q = null;
      if (p.get('tab')) q = { tab: p.get('tab'), model: p.get('model'), line: p.get('line') };
      else if (location.hash === '#contact') {
        try {
          var s = JSON.parse(sessionStorage.getItem(KEY) || 'null');
          if (s && Date.now() - s.at < LIVE_MS) q = s;
        } catch (e) {}
      }
      try { sessionStorage.removeItem(KEY); } catch (e) {}
      if (q && open(q, p.get('tab') ? 'link' : 'page')) go(q.tab);
      return;
    }

    /* 보내는 쪽 — 양식이 없는 쪽에서 첫 화면 문의 칸으로 갈 때 */
    var path = location.pathname, tab = '';
    if (path.indexOf('/products/partner/') === 0) return;                 // 협력사 제품은 그대로 둔다
    if (path.indexOf('/products/') === 0) tab = 'quotation';
    else if (path.indexOf('/import/') === 0) tab = 'import-req';
    else if (path.indexOf('/repair/') === 0) tab = 'as-req';
    else if (path.indexOf('/used/') === 0) tab = 'used-req';
    if (!tab) return;
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.hash !== '#contact' || a.pathname !== '/') return;
      var h = document.querySelector('h1');
      var one = tab === 'quotation' && !/\/(index[^\/]*)?$/.test(path);   // 기종 한 개짜리 쪽만 기계 이름을 넣는다
      try {
        sessionStorage.setItem(KEY, JSON.stringify({ tab: tab, line: lineOf(path), model: one && h ? short(h.textContent) : '', at: Date.now() }));
      } catch (err) {}
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
