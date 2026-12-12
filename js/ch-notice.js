/* 사칭 업체 주의 알림 창 (2026-12-05 나나파파 요청)
 *  - 모든 쪽에 뜬다. 불러오는 곳 = /js/ch-call.js 맨 아래 몇 줄 (그 파일이 이미 거의 모든 쪽에 들어가 있어서 html 1천여 개를 고치지 않는다)
 *  - [닫기 X]            → 이번 방문 동안 다른 쪽으로 옮겨도 다시 안 뜬다
 *  - [오늘 하루 보지 않기] → 오늘 날짜가 바뀔 때까지 안 뜬다
 *  - 2026-12-10: 휴대폰에서는 두 줄짜리로 줄였다. 휴대폰 × 는 오늘 하루 안 뜬다
 *  - 컴퓨터: 화면 왼쪽 아래 작은 상자 / 휴대폰: 화면 아래쪽 띠 (화면 전체를 가리지 않게 — 구글 검색 순위 보호)
 *  - 기간: START ~ END. END 를 '' 로 두면 끝나는 날 없이 계속 뜬다. 내리려면 END 에 날짜를 넣거나 ON 을 false 로.
 *  - 문구를 바꾸려면 아래 TEXT 부분만 고치면 된다. */
(function () {
  var ON = true;
  var START = '2026-12-05';
  var END = '';            // 예: '2027-03-31'
  var KEY_DAY = 'chNoticeHideDay';
  var KEY_SESSION = 'chNoticeClosed';

  var TEXT = {
    title: '창호종합기계를 사칭한 스팸·사기 메시지에 주의하세요',
    // 2026-12-05 나나파파: 대문 알림은 「스팸 조심」 하나에 집중. 비슷한 상호·영업 중 안내는 약속 쪽에만 둔다
    items: [
      '최근 저희 회사 이름으로 <b>문자나 이메일을 보내 부당한 요구</b>를 한 일이 있다는 제보를 받았습니다.',
      '입금, 계좌 변경, 급한 송금, 링크·첨부파일 열기를 요청받으면 <b>절대 바로 따르지 마세요.</b>',
      '거래 전에는 꼭 <b>대표전화로 저희 회사가 맞는지 확인</b>해 주세요.'
    ],
    tel: '055-327-4112',
    mini: '회사 사칭 문자·메일을 조심하세요',   // 휴대폰용 짧은 글
    mail: 'info@changhoinc.com',
    more: '우리의 약속 보기',
    moreUrl: '/promise/'
  };

  if (!ON || window.__chNotice) return;
  window.__chNotice = true;

  function today() {
    var d = new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) { /* 저장 안 되는 브라우저는 그냥 닫기만 */ } }
  function track(name) { try { if (typeof window.gtag === 'function') window.gtag('event', name); } catch (e) {} }

  var t = today();
  if (t < START) return;
  if (END && t > END) return;
  if (location.pathname.indexOf(TEXT.moreUrl) === 0) return;   // 약속 쪽에서는 안 띄운다
  if (get('localStorage', KEY_DAY) === t) return;
  if (get('sessionStorage', KEY_SESSION) === '1') return;

  var css =
    '.chn{position:fixed;left:20px;bottom:20px;z-index:2147483000;width:360px;max-width:calc(100% - 24px);' +
    'background:#fff;color:#1b1f24;border-radius:12px;box-shadow:0 10px 34px rgba(0,0,0,.28);' +
    'border-top:4px solid #EF8943;font-family:"Noto Sans KR","Nanum Gothic","Apple SD Gothic Neo",system-ui,sans-serif;' +
    'word-break:keep-all;line-height:1.55;letter-spacing:-0.2px;box-sizing:border-box;padding:16px 18px 14px;' +
    'animation:chnIn .25s ease-out}' +
    '.chn *{box-sizing:border-box}' +
    '@keyframes chnIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
    '.chn-x{position:absolute;right:6px;top:6px;width:34px;height:34px;border:0;background:none;cursor:pointer;' +
    'font-size:22px;line-height:1;color:#6e6e73;border-radius:6px}' +
    '.chn-x:hover{background:#f2f3f5;color:#1b1f24}' +
    '.chn-h{margin:0 30px 6px 0;font-size:16px;font-weight:700;display:flex;gap:7px;align-items:flex-start}' +
    '.chn-h i{font-style:normal;flex:none}' +
    '.chn-p{margin:0 0 10px;padding:0 0 0 18px;font-size:13.5px;color:#3d454c}' +
    '.chn-p li{margin:0 0 4px}.chn-p b{color:#1b1f24}' +
    '.chn-c{display:flex;flex-direction:column;gap:4px;margin:0 0 12px;font-size:14.5px}' +
    '.chn-c a{color:#1f6fa3;font-weight:700;text-decoration:none}' +
    '.chn-c a:hover{text-decoration:underline}' +
    '.chn-c span{display:inline-block;width:62px;color:#6e6e73;font-weight:400;font-size:13px}' +
    '.chn-b{display:flex;gap:8px;align-items:center;justify-content:space-between}' +
    '.chn-more{background:#163a5c;color:#fff !important;text-decoration:none;font-weight:700;font-size:13.5px;' +
    'padding:8px 14px;border-radius:8px}' +
    '.chn-day{border:0;background:none;cursor:pointer;color:#6e6e73;font-size:13px;padding:6px 2px;text-decoration:underline;font-family:inherit}' +
    '.chn-m{display:none}' +
    '@media(max-width:700px){' +
    '.chn{left:0;right:0;bottom:0;width:auto;max-width:none;border-radius:0;border-top-width:3px;padding:6px 4px 6px 16px;' +
    'box-shadow:0 -4px 14px rgba(0,0,0,.14)}' +
    '.chn-h,.chn-p,.chn-c,.chn-b,.chn-x{display:none}' +
    '.chn-m{display:flex;align-items:center;gap:2px}.chn-m>div{flex:1;min-width:0;font-size:13px;color:#3d454c}' +
    '.chn-m b{display:block;font-size:14px;color:#1b1f24}.chn-m div a{color:#1f6fa3;font-weight:700;text-decoration:none}' +
    '.chn-ml{flex:none;padding:12px 8px;font-size:14px;font-weight:700;color:#1f6fa3 !important;text-decoration:underline}' +
    '.chn-mx{flex:none;width:44px;height:44px;border:0;background:none;font-size:24px;line-height:1;color:#555;cursor:pointer}}' +
    '@media print{.chn{display:none}}';

  function build() {
    if (document.getElementById('ch-notice')) return;
    var st = document.createElement('style');
    st.id = 'ch-notice-css';
    st.textContent = css;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.id = 'ch-notice';
    box.className = 'chn';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', '사칭 스팸 주의 안내');
    box.innerHTML =
      '<button type="button" class="chn-x" aria-label="안내 닫기">×</button>' +
      '<p class="chn-h"><i aria-hidden="true">⚠️</i><span>' + TEXT.title + '</span></p>' +
      '<ul class="chn-p">' + TEXT.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div class="chn-c">' +
      '<div><span>대표전화</span><a href="tel:' + TEXT.tel + '">' + TEXT.tel + '</a></div>' +
      '<div><span>공식 메일</span><a href="mailto:' + TEXT.mail + '">' + TEXT.mail + '</a></div>' +
      '</div>' +
      '<div class="chn-b">' +
      '<a class="chn-more" href="' + TEXT.moreUrl + '">' + TEXT.more + '</a>' +
      '<button type="button" class="chn-day">오늘 하루 보지 않기</button>' +
      '</div>' +
      '<div class="chn-m"><div><b>' + TEXT.mini + '</b>거래 전 <a href="tel:' + TEXT.tel + '">' + TEXT.tel + '</a>로 확인해 주세요</div>' +
      '<a class="chn-ml" href="' + TEXT.moreUrl + '">자세히</a>' +
      '<button type="button" class="chn-mx" aria-label="오늘 하루 보지 않기">×</button></div>';
    document.body.appendChild(box);

    // 아래 고정 줄(전화 · 카톡)이 있으면 그 바로 위에 놓는다
    function place() {
      var bar = document.querySelector('.hm-bar,.ab-bar,.ch-bar');
      var h = bar ? Math.floor(bar.getBoundingClientRect().height) - 1 : 0;   // 1px 겹쳐 틈으로 뒤 글자가 비치지 않게
      if (h < 0) h = 0;
      box.style.bottom = h ? (window.innerWidth <= 700 ? h : h + 12) + 'px' : '';
    }
    place();
    window.addEventListener('resize', place);

    function close() { if (box.parentNode) box.parentNode.removeChild(box); }
    box.querySelector('.chn-x').addEventListener('click', function () {
      set('sessionStorage', KEY_SESSION, '1'); track('notice_close'); close();
    });
    box.querySelector('.chn-mx').addEventListener('click', function () {
      set('localStorage', KEY_DAY, t); set('sessionStorage', KEY_SESSION, '1'); track('notice_hide_today'); close();
    });
    box.querySelector('.chn-ml').addEventListener('click', function () {
      set('sessionStorage', KEY_SESSION, '1'); track('notice_more_click');
    });
    box.querySelector('.chn-day').addEventListener('click', function () {
      set('localStorage', KEY_DAY, t); set('sessionStorage', KEY_SESSION, '1'); track('notice_hide_today'); close();
    });
    box.querySelector('.chn-more').addEventListener('click', function () {
      set('sessionStorage', KEY_SESSION, '1'); track('notice_more_click');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.getElementById('ch-notice')) { set('sessionStorage', KEY_SESSION, '1'); close(); }
    });
  }

  // 쪽 내용이 먼저 보이고 1초 뒤에 뜬다 (첫 화면을 바로 가리지 않게)
  function later() { setTimeout(build, 1000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later);
  else later();
})();
