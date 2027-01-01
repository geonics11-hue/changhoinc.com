/* 배움터 확인 문제: 고르면 맞았는지와 까닭을 바로 보여 준다. 고른 답은 저장하거나 보내지 않는다. */
(function(){
  var box=document.querySelector('.qz'); if(!box) return;
  var qs=[].slice.call(box.querySelectorAll('.qz-i')), end=box.querySelector('.qz-end'), sc=end.querySelector('.qz-sc'), done=0, ok=0;
  box.classList.add('on');
  qs.forEach(function(q){
    var bs=[].slice.call(q.querySelectorAll('.qz-c button')), out=q.querySelector('.qz-r'), a=+q.getAttribute('data-a');
    q._reset=function(){ bs.forEach(function(b){ b.disabled=false; b.className=''; b.querySelector('i').textContent=''; }); out.textContent=''; q.classList.remove('done'); q.querySelector('details').open=false; };
    bs.forEach(function(b,i){ b.addEventListener('click',function(){
      if(q.classList.contains('done')) return;
      var good=i+1===a; done++; if(good) ok++;
      q.classList.add('done');
      bs.forEach(function(x,j){ x.disabled=true; if(j+1===a){ x.className='good'; x.querySelector('i').textContent='맞는 답'; } else if(j===i){ x.className='bad'; x.querySelector('i').textContent='고른 답'; } });
      out.textContent=good?'맞았습니다.':'다시 생각해 볼 답입니다. 맞는 답은 '+a+'번입니다.';
      sc.textContent=done<qs.length?qs.length+'문제 가운데 '+done+'문제를 풀었습니다.':qs.length+'문제 가운데 '+ok+'문제를 맞혔습니다.'+(ok<qs.length?' 틀린 문제는 까닭을 읽고 본문을 다시 보세요.':' 실제 작업에서는 그 기계의 사용 설명서와 작업장 절차도 함께 따릅니다.');
      end.classList.toggle('full',done===qs.length);
    }); });
  });
  end.querySelector('button').addEventListener('click',function(){ done=ok=0; qs.forEach(function(q){ q._reset(); }); sc.textContent=''; end.classList.remove('full'); qs[0].querySelector('button').focus(); });
})();
