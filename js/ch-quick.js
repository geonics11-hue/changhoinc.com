/* 제품 쪽 아래 「전화번호만 남기는 간편 견적 칸」 (2026-12-30)
 *  - 제품 쪽(/products/) 맨 아래 문의 칸의 제목 바로 밑에 띄운다. 협력사 쪽(/products/partner/)은 뺀다
 *  - 손님이 적는 것 = 전화번호 하나. 어느 제품인지(쪽 제목)와 쪽 주소는 함께 보낸다
 *  - 목록 · 고르는 법 쪽에는 「찾으시는 기계나 작업」 한 줄(선택)을 더 띄운다. 메일 제목 = 간편견적 · 제품 · 번호
 *  - 접수가 확인된 뒤에만 구글 애널리틱스에 generate_lead 1건. 전화번호는 싣지 않는다
 *  - 불러오는 곳 = /js/ch-call.js 맨 아래. 내리려면 ON 을 false 로 */
(function () {
  'use strict';
  var ON = true;
  if (!ON || window.__chQuick) return;
  window.__chQuick = true;
  var p = location.pathname;
  if (p.indexOf('/products/') !== 0 || p.indexOf('/products/partner/') === 0) return;
  var TO = 'https://formspree.io/f/mdezjwkq', TYPE = '간편 견적(전화번호만)';

  function build() {
    var box = document.getElementById('contact'), h1 = document.querySelector('h1');
    var h3 = box && box.querySelector('h3');
    if (!h3 || !h1 || !window.fetch || !window.FormData || box.querySelector('.cq')) return;
    var name = h1.textContent.replace(/\s+/g, ' ').trim().slice(0, 80);

    // 기종 한 개짜리 쪽만 이름을 보여 준다. 목록 · 고르는 법 쪽은 「보고 계신 제품」
    var one = !/\/(index[^\/]*)?$/.test(p) && /[A-Z]/.test(name) && !/(종|규격|계열|부품|악세사리|법|니다)$/.test(name);

    var st = document.createElement('style');
    st.textContent =
      '.cq{max-width:560px;margin:14px auto 26px;padding:22px 24px 18px;box-sizing:border-box;background:#fff;border:1px solid #d7dfea;border-radius:12px;text-align:left}' +
      '.foot-cta .cq p{margin:0;font-size:15px;line-height:1.6;color:#4b5563;word-break:keep-all}' +
      '.foot-cta .cq .cq-t{font-size:18px;font-weight:800;color:#161a22}' +
      '.foot-cta .cq .cq-m{margin:4px 0 14px}.cq .cq-m b{color:#161a22}' +
      '.cq-r{display:flex;gap:8px}' +
      '.cq input[type=tel]{flex:1;min-width:0;box-sizing:border-box;font:inherit;font-size:17px;padding:12px 14px;border:1px solid #9aa5b4;border-radius:8px;background:#fff;color:#161a22}' +
      '.cq button{flex:none;font:inherit;font-size:16px;font-weight:700;padding:12px 20px;border:0;border-radius:8px;background:var(--ac,#1f6fa3);color:#fff;cursor:pointer}' +
      '.cq button:disabled{opacity:.6;cursor:default}' +
      '.cq input:focus-visible,.cq button:focus-visible{outline:3px solid #7fb2ff;outline-offset:2px}' +
      '.foot-cta .cq .cq-s{margin-top:10px;font-weight:700;color:#b42318}.foot-cta .cq .cq-s:empty{display:none}' +
      '.foot-cta .cq .cq-n{margin-top:10px;font-size:13px;color:#5c6673}.cq .cq-n a{color:inherit;text-decoration:underline}' +
      '.cq .cq-h{position:absolute;left:-9999px}' +
      '.cq input[name=want]{display:block;width:100%;box-sizing:border-box;margin:0 0 8px;font:inherit;font-size:16px;padding:11px 14px;border:1px solid #9aa5b4;border-radius:8px;background:#fff;color:#161a22}' +
      '.foot-cta .cq .cq-l{margin-bottom:4px;font-size:14px}' +
      '@media(max-width:480px){.cq{padding:18px 16px 16px}.cq-r{flex-direction:column}.cq button{width:100%}}' +
      '@media print{.cq{display:none}}';
    document.head.appendChild(st);

    var f = document.createElement('form');
    f.className = 'cq';
    f.noValidate = true;
    f.innerHTML =
      '<p class="cq-t"><label for="cq-phone">전화번호만 남겨 주세요</label></p>' +
      '<p class="cq-m"><b></b> 견적을 안내해 드리겠습니다.</p>' +
      (one ? '' : '<p class="cq-l"><label for="cq-want">찾으시는 기계나 작업 (안 적으셔도 됩니다)</label></p>' +
        '<input id="cq-want" name="want" type="text" maxlength="60" autocomplete="off" placeholder="예: 알루미늄 각파이프 구멍">') +
      '<div class="cq-r"><input id="cq-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="010-0000-0000" aria-describedby="cq-s">' +
      '<button type="submit">견적 연락 받기</button></div>' +
      '<input class="cq-h" name="_gotcha" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="cq-s" id="cq-s" role="status"></p>' +
      '<p class="cq-n">번호는 견적 연락에만 쓰고, 처리가 끝난 날부터 1년간 보관한 뒤 파기합니다. <a href="/privacy.html">개인정보처리방침</a></p>';
    f.querySelector('.cq-m b').textContent = one ? name : '보고 계신 제품';
    h3.insertAdjacentElement('afterend', f);

    var inp = f.querySelector('#cq-phone'), btn = f.querySelector('button'), say = f.querySelector('.cq-s'), busy = false;
    inp.addEventListener('input', function () { say.textContent = ''; inp.removeAttribute('aria-invalid'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var d = inp.value.replace(/[^0-9]/g, '');
      if (/^(00)?82/.test(d)) d = '0' + d.replace(/^(00)?82/, '').replace(/^0/, '');
      if (!/^(010\d{8}|01[16789]\d{7,8}|02\d{7,8}|0[3-8]\d{8,10}|1[568]\d{6})$/.test(d)) {
        say.textContent = '전화번호를 다시 확인해 주세요. 예: 010-1234-5678';
        inp.setAttribute('aria-invalid', 'true');
        inp.focus();
        return;
      }
      busy = true; btn.disabled = true; btn.textContent = '보내는 중…';
      var b = new FormData();
      b.append('form_type', TYPE);
      b.append('phone', inp.value.trim());
      b.append('product', name);
      b.append('page', location.origin + p);
      var w = f.querySelector('#cq-want'), want = w ? w.value.replace(/\s+/g, ' ').trim() : '';
      if (want) b.append('want', want);
      // 메일 제목만 보고 누가 무엇을 물었는지 알 수 있게
      var num = d.replace(/^(02|0\d{2})(\d{3,4})(\d{4})$/, '$1-$2-$3');
      b.append('_subject', '간편견적 · ' + (one ? name : name.slice(0, 30) + ' 목록' + (want ? ' · ' + want.slice(0, 30) : '')) + ' · ' + num);
      b.append('_gotcha', f.querySelector('.cq-h').value);
      var stop = window.AbortController ? new AbortController() : null;
      var late = setTimeout(function () { if (stop) stop.abort(); }, 15000);
      var typed = inp.value.trim();
      fetch(TO, { method: 'POST', body: b, signal: stop ? stop.signal : undefined, headers: { 'Accept': 'application/json' } }).then(function (r) {
        clearTimeout(late);
        if (!r.ok) throw new Error('formspree ' + r.status);
        try { if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form_type: TYPE }); } catch (x) {}
        f.innerHTML = '<p class="cq-t" tabindex="-1">접수했습니다</p><p class="cq-m" style="margin-bottom:0">남기신 번호 <b></b> 번으로 연락드리겠습니다. 사진이나 도면이 있으시면 아래 카카오 채널로 보내 주세요.</p>';
        f.querySelector('b').textContent = typed;
        f.querySelector('.cq-t').focus({ preventScroll: true });
      }).catch(function () {
        clearTimeout(late);
        busy = false; btn.disabled = false; btn.textContent = '견적 연락 받기';
        say.textContent = '보내지 못했습니다. 다시 눌러 주시거나 055-327-4112 로 전화해 주세요.';
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
