/* 기계 배움터 계산기 (learn/calc.html). 식은 배움터 글과 같다. 3.14 를 쓰는 셈은 글의 보기와 맞추려고 3.14 로 둔다. */
(function(){
var P=3.14,G=9.81;
function f(x,d){var k=Math.pow(10,d),r=Math.round((x+1e-9)*k)/k;if(x!==0&&r===0)return x.toPrecision(2);return r.toLocaleString('ko-KR',{maximumFractionDigits:d});}
function r(n,v,u){return {n:n,v:v,u:u};}
var F={
rpm:function(a){return [r('회전수','약 '+Math.floor(1000*a.v/(P*a.d)+1e-9).toLocaleString('ko-KR'),'rpm')];},
speed:function(a){return [r('절삭 속도','약 '+f(P*a.d*a.n/1000,1),'m/min')];},
gear:function(a){var i=a.z2/a.z1;return [r('기어 비',f(i,2),''),r('일하는 쪽 회전수','약 '+f(a.n/i,1),'rpm'),r('돌리는 힘','모터 쪽의 '+f(i,2)+'배쯤','')];},
screw:function(a){return [r('나아가는 거리',f(a.l*a.t,2),'mm')];},
sync:function(a){return [r('동기 속도',f(60*a.h/(a.p/2),0),'rpm')];},
cyl:function(a){if(a.d2>=a.d)return '막대 지름은 피스톤 지름보다 작아야 합니다.';
 var A=P*a.d*a.d/4,B=A-P*a.d2*a.d2/4;function k(n){return '약 '+f(n,0);}
 return [r('나갈 때 미는 힘',k(a.p*A),'N (약 '+f(a.p*A/G,0)+' kg의 무게)'),r('들어올 때 당기는 힘',k(a.p*B),'N (약 '+f(a.p*B/G,0)+' kg의 무게)')];},
press:function(a){var M={MPa:1,bar:0.1,kgf:0.0980665,psi:0.00689475729},m=a.x*M[a.u],o=[];
 [['MPa','MPa',3],['bar','bar',2],['kgf','kgf/cm²',2],['psi','psi',1]].forEach(function(q){if(q[0]!==a.u)o.push(r('같은 압력',(q[0]==='bar'&&a.u==='MPa'||q[0]==='MPa'&&a.u==='bar'?'':'약 ')+f(m/M[q[0]],q[2]),q[1]));});return o;},
ohm:function(a){return [r('전류',f(a.v/a.r,3),'A'),r('열로 바뀌는 전력',f(a.v*a.v/a.r,2),'W')];},
kwh:function(a){return [r('전력량','약 '+f(a.w*a.h,2),'kWh')];},
fold:function(a){var s=a.r+a.t;if(a.k>0.5)return 'K 값은 0.5를 넘지 않습니다.';if(a.a<=s||a.b<=s)return '바깥 치수는 「안쪽 반지름 + 두께」보다 커야 합니다.';
 var w=Math.PI/2*(a.r+a.k*a.t);return [r('굽힘 여유','약 '+f(w,2),'mm'),r('펼친 길이','약 '+f(a.a+a.b-2*s+w,2),'mm')];}
};
function run(c){var a={},bad=false;
 [].forEach.call(c.querySelectorAll('[name]'),function(i){if(i.tagName==='SELECT'){a[i.name]=isNaN(+i.value)?i.value:+i.value;return;}
  var v=parseFloat(i.value),z=i.hasAttribute('data-zero'),ok=isFinite(v)&&(z?v>=0:v>0)&&v<=1e7;i.setAttribute('aria-invalid',ok?'false':'true');if(!ok)bad=true;a[i.name]=v;});
 var o=c.querySelector('output'),q=bad?'빈칸 없이 0보다 큰 숫자를 넣어 주세요.':F[c.id](a);
 if(typeof q==='string'){o.textContent=q;o.className='cc-e';return;}
 o.className='';o.textContent='';q.forEach(function(x){var d=document.createElement('div'),s=document.createElement('span'),b=document.createElement('b');s.textContent=x.n+' ';b.textContent=x.v+(x.u?' '+x.u:'');d.appendChild(s);d.appendChild(b);o.appendChild(d);});}
[].forEach.call(document.querySelectorAll('.cc-l>li'),function(c){var go=function(){run(c);};c.addEventListener('input',go);c.addEventListener('change',go);c.querySelector('form').addEventListener('submit',function(e){e.preventDefault();go();});go();});
})();
