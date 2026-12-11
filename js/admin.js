/* 관리자 화면: 오늘 밤 요약 + 살포 우선순위 표
 * 자동염수분사장치 가동 기준 p ≥ 0.3: 평가 데이터에서 '켜고 끄기' 총비용이 가장 낮았던 기준값(보고서 4막) */
(function(S){
  const ON=0.3; S.SPRAY_ON=ON;
  S.notes=(s,r)=>{const t=[];
    if(S.cloudNote) {const c=S.cloudNote(r); if(c) t.push(c);}
    if(s.group==='B') t.push(r.p>=ON?'자동염수분사 <b>가동 권장</b>':'자동염수분사 대기');
    if(s.type==='bridge') t.push('교량: 아래로도 열을 잃어 일반 도로보다 먼저 얼 수 있음');
    return t.length?'<br>'+t.join('<br>'):'';};
  const side=document.getElementById('side'), wrap=document.getElementById('rank');
  let filter='all';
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
    wrap.innerHTML=`<div class="filt" role="group" aria-label="표 거르기">${[['all','전체'],['A','결빙취약구간'],['B','자동염수분사장치']].map(f=>`<button type="button" data-f="${f[0]}" aria-pressed="${filter===f[0]}">${f[1]}</button>`).join('')}</div>
      <div class="tscroll"><table class="rank"><thead><tr><th>순위</th><th>지점</th><th>유형</th><th>결빙 확률</th><th>권장 g/m²</th><th>관행</th><th>메모</th></tr></thead><tbody>`+
      rows.map((s,i)=>{const r=R[s.id];return `<tr data-id="${s.id}" tabindex="0"><td>${i+1}</td><td>${s.name}<br><small>${S.GROUP_KO[s.group]}${s.precise?'':' · 근사 위치'}</small></td><td>${S.TYPE_KO[s.type]}</td>
        <td><span class="sw" style="background:${S.colorOf(r.p)}"></span>${S.pct(r.p)}</td><td class="hl">${r.q.toFixed(1)}</td><td>${r.rule}</td><td class="memo">${S.notes(s,r).replace(/^<br>/,'').replace(/<br>/g,' · ')}</td></tr>`;}).join('')+'</tbody></table></div>';
    S.countUp&&S.countUp(side);
    window.dispatchEvent(new CustomEvent('adminrendered'));
  }
  wrap&&wrap.addEventListener('click',e=>{
    const f=e.target.closest('button[data-f]'); if(f){filter=f.dataset.f;render();return;}
    const tr=e.target.closest('tr[data-id]'); if(tr) focusSite(tr.dataset.id);});
  wrap&&wrap.addEventListener('keydown',e=>{const tr=e.target.closest('tr[data-id]'); if(tr&&(e.key==='Enter'||e.key===' ')){e.preventDefault();focusSite(tr.dataset.id);}});
  function focusSite(id){const s=S.SITES.find(x=>x.id===id),m=S.markers[id]; if(!s||!m) return;
    document.getElementById('icemap').scrollIntoView({behavior:'smooth',block:'center'}); S.goTo(s.lat,s.lon); setTimeout(()=>m.openPopup(),S.RM?0:950);}
  S.renderAdmin=render;
  window.addEventListener('forecast',render);
})(window.SS);
