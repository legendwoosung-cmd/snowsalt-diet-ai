/* 탭 전환 (주소 끝 #map / #citizen / #principle 로 바로 열기 지원) */
(function(){
  const tabs=[...document.querySelectorAll('[role=tab]')];
  function show(id,push){
    tabs.forEach(t=>{const on=t.id===id;t.setAttribute('aria-selected',on);document.getElementById(t.getAttribute('aria-controls')).hidden=!on;});
    if(push) history.replaceState(null,'','#'+id.slice(2));
    window.dispatchEvent(new CustomEvent('tabshown',{detail:id}));
  }
  tabs.forEach(t=>t.addEventListener('click',()=>show(t.id,true)));
  const h=location.hash.slice(1); if(h&&document.getElementById('t-'+h)) show('t-'+h,false);
})();
