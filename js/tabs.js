/* 탭 전환 (주소 끝 #map / #citizen / #principle 로 바로 열기 지원)
 * 키보드: 탭에 초점이 있을 때 ←/→ 로 옆 탭, Home/End 로 처음/끝 탭 (선택된 탭만 Tab 키로 들어감) */
(function(){
  const tabs=[...document.querySelectorAll('[role=tab]')];
  function show(id,push){
    tabs.forEach(t=>{const on=t.id===id;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;
      document.getElementById(t.getAttribute('aria-controls')).hidden=!on;});
    if(push) history.replaceState(null,'','#'+id.slice(2));
    window.dispatchEvent(new CustomEvent('tabshown',{detail:id}));
  }
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>show(t.id,true));
    t.addEventListener('keydown',e=>{
      const k={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key]; if(k===undefined) return;
      e.preventDefault(); const n=tabs[(k+tabs.length)%tabs.length]; show(n.id,true); n.focus();
    });
  });
  const h=location.hash.slice(1);
  show(h&&document.getElementById('t-'+h)?'t-'+h:tabs.find(t=>t.getAttribute('aria-selected')==='true').id,false);
  // 주소창에서 #citizen 처럼 바꾸거나 공유 링크로 들어와도 해당 탭으로
  window.addEventListener('hashchange',()=>{const x=location.hash.slice(1); if(document.getElementById('t-'+x)) show('t-'+x,false);});
})();
