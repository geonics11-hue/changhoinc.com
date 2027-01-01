/* 기계 배움터: 그림(svg)을 눌러 크게 보기. 좁은 화면에서만 단추가 보인다. */
(function () {
  var figs = [].slice.call(document.querySelectorAll('figure.ls-catw')).filter(function (f) { return f.querySelector(':scope > svg'); });
  if (!figs.length || !window.HTMLDialogElement) return;
  var d = document.createElement('dialog'), back = null, base = 0, scale = 1;
  d.className = 'fz'; d.setAttribute('aria-label', '그림 크게 보기');
  d.innerHTML = '<div class="fz-bar"><button type="button" data-z="-1">작게</button><button type="button" data-z="1">크게</button><span>그림을 밀어 옆과 아래를 봅니다</span><button type="button" class="fz-x">닫기</button></div><div class="fz-box" tabindex="0"></div>';
  document.body.appendChild(d);
  var box = d.querySelector('.fz-box');
  function fit() { var s = box.firstChild; if (s) s.style.width = Math.round(base * scale) + 'px'; }
  function open(f, btn) {
    var s = f.querySelector(':scope > svg'), c = s.cloneNode(true), vb = s.viewBox.baseVal, min = 99;
    [].forEach.call(s.querySelectorAll('text'), function (t) { var n = parseFloat(getComputedStyle(t).fontSize); if (n && n < min) min = n; });
    base = Math.max(window.innerWidth - 24, vb.width * Math.min(1.6, 14 / Math.min(min, 20))); scale = 1;
    c.style.cssText = 'display:block;height:auto;max-width:none';
    box.textContent = ''; box.appendChild(c); fit(); back = btn;
    d.showModal(); box.scrollTop = box.scrollLeft = 0; document.documentElement.style.overflow = 'hidden';
  }
  d.addEventListener('close', function () { document.documentElement.style.overflow = ''; box.textContent = ''; if (back) back.focus({ preventScroll: true }); });
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.className === 'fz-x') return d.close();
    var old = scale; scale = Math.min(2.2, Math.max(.4, scale * (b.dataset.z > 0 ? 1.3 : 1 / 1.3)));
    var x = (box.scrollLeft + box.clientWidth / 2) / old, y = (box.scrollTop + box.clientHeight / 2) / old; fit();
    box.scrollLeft = x * scale - box.clientWidth / 2; box.scrollTop = y * scale - box.clientHeight / 2;
  });
  figs.forEach(function (f) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'fz-go'; b.textContent = '그림 크게 보기';
    b.onclick = function () { open(f, b); }; f.querySelector(':scope > svg').insertAdjacentElement('afterend', b);
  });
})();
