/* 제품 쪽 휴대폰 아래 고정 줄 「전화하기 · 카카오톡 문의」 (2026-12-10 나나파파 「올려」)
 *  - 첫 화면(.hm-bar)과 같은 모양을 제품 쪽(/products/)에도 띄운다. 불러오는 곳 = /js/ch-call.js 맨 아래
 *  - 휴대폰(폭 700px 이하)에서만 보인다. 협력사 쪽(/products/partner/)은 빼 둔다
 *  - 누른 횟수는 /js/ch-call.js 가 phone_click · kakao_click 으로 이미 센다
 *  - 내리려면 ON 을 false 로 바꾼다 */
(function () {
  var ON = true;
  if (!ON || window.__chBar) return;
  window.__chBar = true;
  var p = location.pathname;
  if (p.indexOf('/products/') !== 0 || p.indexOf('/products/partner/') === 0) return;

  function build() {
    if (document.querySelector('.hm-bar,.ab-bar,.ch-bar')) return;
    var st = document.createElement('style');
    st.textContent =
      '.ch-bar{display:none}' +
      '@media screen and (max-width:700px){' +
      '.ch-bar{display:grid;position:fixed;left:0;right:0;bottom:0;grid-template-columns:1fr 1fr;gap:8px;' +
      'padding:10px 12px 14px;background:#fff;border-top:1px solid #d5dade;box-shadow:0 -4px 12px rgba(0,0,0,.1);z-index:160;box-sizing:border-box}' +
      '.ch-bar a{display:block;box-sizing:border-box;min-width:0;text-align:center;font-size:16px;line-height:1.5;font-weight:700;padding:13px 4px;border-radius:8px;' +
      'text-decoration:none;font-family:"Noto Sans KR",system-ui,sans-serif}' +
      '.ch-bar a.t{background:#1f6fa3;color:#fff}.ch-bar a.k{background:#FEE500;color:#191919}' +
      'body{padding-bottom:76px}}';
    document.head.appendChild(st);
    var bar = document.createElement('div');
    bar.className = 'ch-bar';
    bar.innerHTML = '<a class="t" href="tel:055-327-4112">☎ 전화하기</a>' +
      '<a class="k" href="https://pf.kakao.com/_xojdTX" target="_blank" rel="noopener">카카오톡 문의</a>';
    document.body.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
