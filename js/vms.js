/* 도로 전광판(VMS): 예보를 받는 동안엔 진행 단계를, 계산이 끝나면 오늘 밤 결론을 주황 LED 글씨로 보여 준다.
 * 화면 읽기 프로그램에는 아래의 숨은 요약(role=status)만 한 번 읽히도록 함 */
(function(S){
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function VMS(el){
    this.el=el; this.l1=el.querySelector('.l1'); this.l2=el.querySelector('.l2');
    this.sr=el.querySelector('.sr'); this.steps=el.querySelectorAll('.steps li'); this.pages=[]; this.i=0; this.t=null;
  }
  VMS.prototype.set=function(a,b,blink){
    this.el.classList.toggle('blink',!!blink&&!RM);
    const f=this.el.querySelector('.face');
    if(!RM){f.classList.remove('flip');void f.offsetWidth;f.classList.add('flip');}
    this.l1.textContent=a; this.l2.textContent=b||'';
  };
  VMS.prototype.step=function(n,label){ // 1~3단계 진행 표시
    clearInterval(this.t); this.el.classList.add('loading'); this.el.classList.remove('done','fail');
    this.steps.forEach((li,i)=>{li.classList.toggle('on',i===n-1);li.classList.toggle('ok',i<n-1);});
    this.set(label,'잠시만 기다려 주세요',true); this.sr.textContent=label;
  };
  VMS.prototype.show=function(pages,summary){
    clearInterval(this.t); this.el.classList.remove('loading','fail'); this.el.classList.add('done');
    this.steps.forEach(li=>{li.classList.remove('on');li.classList.add('ok');});
    this.pages=pages; this.i=0; this.set(pages[0][0],pages[0][1]); this.sr.textContent=summary||pages.map(p=>p.join(' ')).join('. ');
    const more=this.el.querySelector('.pages'); if(more) more.innerHTML=pages.length>1?pages.map((p,i)=>`<button type="button" data-i="${i}" aria-label="${i+1}번째 문구" aria-pressed="${i===0}"></button>`).join(''):'';
    if(pages.length>1&&!RM) this.t=setInterval(()=>this.go((this.i+1)%this.pages.length),4200);
  };
  VMS.prototype.go=function(i){this.i=i;const p=this.pages[i];this.set(p[0],p[1]);
    this.el.querySelectorAll('.pages button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));};
  VMS.prototype.fail=function(msg){clearInterval(this.t);this.el.classList.remove('loading','done');this.el.classList.add('fail');
    this.set('예보 수신 실패',msg||'잠시 뒤 다시 시도'); this.sr.textContent='예보를 받지 못했습니다. '+(msg||'');};
  S.vms={};
  document.querySelectorAll('.vms').forEach(el=>{const v=new VMS(el);S.vms[el.dataset.vms]=v;
    el.addEventListener('click',e=>{const b=e.target.closest('.pages button'); if(b){clearInterval(v.t);v.go(+b.dataset.i);}
      if(e.target.closest('.retry')&&S.reload) S.reload();});});
})(window.SS);
