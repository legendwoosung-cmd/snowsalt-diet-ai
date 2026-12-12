/* 관리자 화면: 오늘 밤 요약 + 살포 우선순위 표
 * 자동염수분사장치 가동 기준 p ≥ 0.3: 평가 데이터에서 '켜고 끄기' 총비용이 가장 낮았던 기준값(보고서 4막) */
(function(S){
  const ON=0.3; S.SPRAY_ON=ON;
  S.notes=(s,r)=>{const t=[];
    if(S.cloudNote) {const c=S.cloudNote(r); if(c) t.push(c);}
    if(s.group==='B') t.push(r.p>=ON?'자동염수분사 <b>가동 권장</b>':'자동염수분사 대기');
    if(s.type==='bridge') t.push('교량: 아래로도 열을 잃어 일반 도로보다 먼저 얼 수 있음');
    return t.length?'<br>'+t.join('<br>'):'';};
  // 목록에는 짧은 표시만, 자세한 설명은 지도 말풍선에
  S.tags=(s,r)=>{const t=[];
    if(S.cloudWarn&&S.cloudWarn(r.v)) t.push(['tg-w','구름 갬 경고']);
    if(s.group==='B') t.push(r.p>=ON?['tg-on','자동분사 가동']:['','자동분사 대기']);
    if(s.type==='bridge') t.push(['','교량: 먼저 얼 수 있음']);
    return t;};
  const side=document.getElementById('side'), wrap=document.getElementById('rank');
  let filter='all', expanded=false;
  function render(){
    const R=S.results||{}; const list=S.SITES.filter(s=>R[s.id]);
    const hi=list.filter(s=>R[s.id].p>=0.5).length, sprayOn=list.filter(s=>s.group==='B'&&R[s.id].p>=ON).length, B=list.filter(s=>s.group==='B').length;
    const sq=list.reduce((a,s)=>a+R[s.id].q,0), sr=list.reduce((a,s)=>a+R[s.id].rule,0);
    const diff=sr?((sq-sr)/sr*100):null;
    const c=S.center;
    side.innerHTML=`<h3 style="margin:0 0 10px;font-size:18px">오늘 밤 요약</h3>
      <div class="kpi"><div><b><em data-count="${hi}">0</em><small>곳</small></b><span>결빙 확률 50% 이상</span></div>
      <div><b><em data-count="${sprayOn}">0</em><small>/${B}</small></b><span>자동염수분사 가동 권장</span></div>
      <div><b><em data-count="${sq.toFixed(0)}">0</em><small>g</small></b><span>AI 권장량 합계(지점별 1m²)</span></div>
      <div><b><em data-count="${sr.toFixed(0)}">0</em><small>g</small></b><span>관행 규칙 합계(21시 ≤ 3℃면 20g)</span></div></div>
      <p class="note2">${diff===null?'관행 규칙으로는 오늘 밤 살포하지 않는 조건입니다.':`관행 대비 AI 권장량 <b>${diff>0?'+':''}${diff.toFixed(0)}%</b>. 확률이 낮은 지점은 줄이고 높은 지점은 표준량에 가깝게 뿌립니다.`}</p>
      ${c?`<p class="note2">대전시청 기준: 21시 ${c.v.t21.toFixed(1)}℃, 결빙 확률 ${S.pct(c.p)}, 노면 최저 ${c.v.minRoad.toFixed(1)}℃(다음날 ${String(c.v.minAt).padStart(2,'0')}시 무렵, 추정)</p>`:''}
      <div id="cloudBox"></div>`;
    const rows=list.filter(s=>filter==='all'||s.group===filter).sort((a,b)=>R[b.id].p-R[a.id].p);
    const shown=expanded?rows:rows.slice(0,10);
    wrap.innerHTML=`<div class="filt" role="group" aria-label="목록 거르기">${[['all','전체'],['A','결빙취약구간'],['B','자동염수분사장치']].map(f=>`<button type="button" data-f="${f[0]}" aria-pressed="${filter===f[0]}">${f[1]}</button>`).join('')}</div>
      <div class="rk-head" aria-hidden="true"><span>순위</span><span>지점</span><span>유형</span><span>결빙 확률</span><span>권장</span><span>관행</span><span>표시</span></div>
      <ol class="rk">`+shown.map((s,i)=>{const r=R[s.id],tags=S.tags(s,r);
        return `<li><button type="button" data-id="${s.id}" aria-label="${i+1}위 ${s.name}, 결빙 확률 ${S.pct(r.p)}, 권장 ${r.q.toFixed(1)}그램, 지도에서 보기">
          <span class="rn">${i+1}</span>
          <span class="nm"><b>${s.name}</b><small>${S.GROUP_KO[s.group]}${s.precise?'':', 근사 위치'}</small></span>
          <span class="ty">${S.TYPE_KO[s.type]}</span>
          <span class="pb"><em>${S.pct(r.p)}</em><i><i style="width:${(r.p*100).toFixed(0)}%;background:${S.colorOf(r.p)}"></i></i></span>
          <span class="qq"><b>${r.q.toFixed(1)}</b><small>g/m²</small></span>
          <span class="ru"><small class="m">관행 </small>${r.rule}<small> g</small></span>
          <span class="mm">${tags.map(t=>`<span class="tg ${t[0]}">${t[1]}</span>`).join('')}</span></button></li>`;}).join('')+`</ol>
      ${rows.length>10?`<button type="button" class="more" aria-expanded="${expanded}">${expanded?'상위 10곳만 보기':`나머지 ${rows.length-10}곳 더 보기`}</button>`:''}`;
    S.countUp&&S.countUp(side);
    window.dispatchEvent(new CustomEvent('adminrendered'));
  }
  wrap&&wrap.addEventListener('click',e=>{
    const f=e.target.closest('button[data-f]'); if(f){filter=f.dataset.f;expanded=false;render();return;}
    if(e.target.closest('.more')){expanded=!expanded;render();return;}
    const b=e.target.closest('button[data-id]'); if(b) focusSite(b.dataset.id);});
  function focusSite(id){const s=S.SITES.find(x=>x.id===id),m=S.markers[id]; if(!s||!m) return;
    document.getElementById('icemap').scrollIntoView({behavior:'smooth',block:'center'}); S.goTo(s.lat,s.lon); setTimeout(()=>m.openPopup(),S.RM?0:950);}
  S.renderAdmin=render;
  window.addEventListener('forecast',render);
  // 예보 실패: 자리 표시(반짝이는 막대)를 멈추고 이유와 다시 불러오기를 보여 줌
  const SKEL=side?side.innerHTML:'';
  window.addEventListener('forecastfail',e=>{
    side.innerHTML=`<h3 style="margin:0 0 10px;font-size:18px">오늘 밤 요약</h3>`+S.failBox(e.detail.limit,'지도에는 지점 위치만 표시돼요.');
    wrap.innerHTML=`<p class="note2">예보를 받으면 결빙 확률이 높은 순서로 82곳을 보여 줘요.</p>`;});
  window.addEventListener('forecastload',()=>{if(side.querySelector('.state')) side.innerHTML=SKEL;});
})(window.SS);
