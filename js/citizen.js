/* 시민 화면: 출근길 결빙 안내 · 내 주변 위험 지점 · 공유 */
(function(S){
  const box=document.getElementById('commute'), near=document.getElementById('near');
  const GU=[['유성구',36.3622,127.3561],['서구',36.3554,127.3838],['중구',36.3256,127.4213],['동구',36.3120,127.4548],['대덕구',36.3466,127.4156]];
  function level(p){return p>=0.7?['높음','var(--hi)']:p>=0.4?['주의','var(--mid)']:p>=0.05?['낮음','var(--calm)']:['매우 낮음','var(--calm)'];}
  function commute(){
    const c=S.center; if(!c||!box) return;
    const R=S.results, list=S.SITES.filter(s=>R[s.id]);
    const hi=list.filter(s=>R[s.id].p>=0.5).length, warn=list.filter(s=>S.cloudWarn&&S.cloudWarn(R[s.id].v)).length;
    const [lv,col]=level(c.p);
    const tips=[];
    if(c.p>=0.4) tips.push('교량·고가·지하차도 출입구는 다른 길보다 먼저 얼어요. 속도를 줄이고 급제동을 피하세요.');
    if(warn) tips.push(`밤사이 구름이 걷히는 곳이 ${warn}곳 있어요. 예보보다 더 미끄러울 수 있어요.`);
    if(c.v.minRoad<=0) tips.push(`노면은 ${String(c.v.minAt).padStart(2,'0')}시 무렵 가장 차가울 것으로 보여요(추정 ${c.v.minRoad.toFixed(1)}℃).`);
    tips.push('제설제가 뿌려진 길을 달린 뒤에는 차 하부에 염분이 남아요. 아래 \'하부 세차 추천\'을 확인하세요.');
    box.innerHTML=`<div class="big" style="border-color:${col}"><span>내일 아침 대전 도로 결빙 확률</span><b style="color:${col}">${S.pct(c.p)}<small style="display:inline;margin-left:8px;font-size:20px;color:${col}">${lv}</small></b><small>대전시청 기준, 전날 21시 ${c.v.t21.toFixed(1)}℃</small><small>관리 지점 82곳 중 ${hi}곳이 50% 이상</small></div>
      <ul class="tips">${tips.map(t=>`<li>${t}</li>`).join('')}</ul>`;
  }
  const km=(a,b,c,d)=>{const R=6371,t=x=>x*Math.PI/180,dl=t(c-a),dn=t(d-b);const h=Math.sin(dl/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h));};
  function listNear(lat,lon,label){
    const R=S.results||{};
    const top=S.SITES.map(s=>({s,d:km(lat,lon,s.lat,s.lon)})).sort((a,b)=>a.d-b.d).slice(0,6);
    near.querySelector('.res2').innerHTML=`<p class="note2">${label}에서 가까운 지점</p><ol class="nl">`+top.map(({s,d})=>{const r=R[s.id];
      return `<li><button type="button" data-id="${s.id}"><span><b>${s.name}</b><small>${S.TYPE_KO[s.type]} · ${d<1?Math.round(d*1000)+'m':d.toFixed(1)+'km'}</small></span>${r?`<em style="background:${S.colorOf(r.p)}">${S.pct(r.p)}</em>`:''}</button></li>`;}).join('')+'</ol>';
  }
  if(near){
    near.innerHTML=`<div class="filt"><button type="button" id="geo">내 위치로 찾기</button>${GU.map(g=>`<button type="button" data-gu="${g[0]}">${g[0]}</button>`).join('')}</div><div class="res2"><p class="note2">위치를 고르면 가까운 결빙 관리 지점 6곳의 오늘 밤 위험을 보여 줍니다. 내 위치는 이 화면 안에서만 쓰이고 어디에도 보내지 않아요.</p></div>`;
    near.addEventListener('click',e=>{
      const g=e.target.closest('[data-gu]'); if(g){const x=GU.find(v=>v[0]===g.dataset.gu); listNear(x[1],x[2],x[0]+' 중심'); return;}
      if(e.target.closest('#geo')){ if(!navigator.geolocation){listNear(S.CENTER.lat,S.CENTER.lon,'대전시청');return;}
        near.querySelector('.res2').innerHTML='<p class="note2">위치를 확인하는 중…</p>';
        navigator.geolocation.getCurrentPosition(p=>listNear(p.coords.latitude,p.coords.longitude,'내 위치'),()=>listNear(S.CENTER.lat,S.CENTER.lon,'위치 권한이 없어 대전시청'),{timeout:8000});return;}
      const b=e.target.closest('button[data-id]'); if(b){document.getElementById('t-map').click(); setTimeout(()=>{const s=S.SITES.find(x=>x.id===b.dataset.id);S.map.invalidateSize();document.getElementById('icemap').scrollIntoView({block:'start'});S.goTo(s.lat,s.lon);setTimeout(()=>S.markers[s.id].openPopup(),S.RM?0:950);},120);}
    });
  }
  const sh=document.getElementById('share');
  sh&&sh.addEventListener('click',async()=>{const c=S.center,t=c?`내일 아침 대전 도로 결빙 위험: ${level(c.p)[0]} (확률 ${S.pct(c.p)}) — 제설제 다이어트 AI`:'제설제 다이어트 AI';
    const url=location.href.split('#')[0]+'#citizen';
    try{ if(navigator.share) await navigator.share({title:'제설제 다이어트 AI',text:t,url}); else {await navigator.clipboard.writeText(t+' '+url); sh.textContent='링크를 복사했어요';} }catch(e){}});
  window.addEventListener('forecast',commute);
  const SKEL=box?box.innerHTML:'';
  window.addEventListener('forecastfail',e=>{if(box) box.innerHTML=S.failBox(e.detail.limit);});
  window.addEventListener('forecastload',()=>{if(box&&box.querySelector('.state')) box.innerHTML=SKEL;});
})(window.SS);
