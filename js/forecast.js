/* 지점별 예보 → 결빙 확률 p, 권장 살포량 q* 계산 → 지도 색·크기 반영
 * 예보: Open-Meteo Forecast API (지점 82곳 + 대전시청 좌표를 한 번에 요청) */
(function(S){
  const BINS=[[0.9,'#8f3410','90% 이상'],[0.7,'#c9521b','70~90%'],[0.5,'#f47230','50~70%'],[0.3,'#f9b083','30~50%'],[0.05,'#fde0cc','5~30%'],[0,'#c5cbd6','5% 미만(살포 안 함)']];
  S.BINS=BINS;
  S.colorOf=p=>BINS.find(b=>p>=b[0])[1];
  S.CENTER={name:'대전시청',lat:36.3504,lon:127.3845};
  const pct=p=>Math.round(p*100)+'%';
  S.pct=pct;
  S.popup=s=>{const r=S.results&&S.results[s.id];
    let h=`<b>${s.name}</b><br>${S.GROUP_KO[s.group]} · ${S.TYPE_KO[s.type]}<br><span style="color:var(--sub)">${s.addr}${s.precise?'':' (동 중심 근사 위치)'}</span>`;
    if(r) h+=`<hr style="border:0;border-top:1px solid var(--line);margin:6px 0">결빙 확률 <b>${pct(r.p)}</b> · 권장 <b style="color:var(--mid)">${r.q.toFixed(1)} g/m²</b><br>관행 규칙 ${r.rule} g/m² · 21시 ${r.v.t21.toFixed(1)}℃ · 밤 최저 노면(추정) ${r.v.minRoad.toFixed(1)}℃`;
    if(r&&S.notes) h+=S.notes(s,r);
    return h;};
  async function load(){
    const msg=document.getElementById('mapMsg');
    const pts=S.SITES.concat([S.CENTER]);
    const url='https://api.open-meteo.com/v1/forecast?latitude='+pts.map(p=>p.lat.toFixed(4)).join(',')+'&longitude='+pts.map(p=>p.lon.toFixed(4)).join(',')
      +'&hourly='+S.HOURLY+'&past_days=1&forecast_days=2&timezone=Asia%2FSeoul';
    msg.textContent='오늘 밤 예보를 불러오는 중…';
    const V=Object.values(S.vms||{}); V.forEach(v=>v.step(1,'예보 받는 중'));
    window.dispatchEvent(new Event('forecastload'));
    try{
      const res=await fetch(url);
      if(res.status===429) throw new Error('예보 서버 하루 이용 한도 초과');
      if(!res.ok) throw new Error('예보 서버 응답 '+res.status);
      let arr=await res.json(); if(!Array.isArray(arr)) arr=[arr];
      V.forEach(v=>v.step(2,'82곳 계산 중')); await new Promise(r=>setTimeout(r,350));
      const D=S.decisionDate(); const out={};
      S.SITES.forEach((s,i)=>{const h=arr[i].hourly,v=S.features(h,S.idx(h,D)); if(!v) return;
        const p=S.prob(v); out[s.id]={p,q:S.dose(p),rule:v.t21<=S.M.ruleT?S.M.q0:0,v};});
      const hc=arr[arr.length-1].hourly,vc=S.features(hc,S.idx(hc,D));
      S.results=out; S.center=vc?{v:vc,p:S.prob(vc)}:null; S.decision=D;
      V.forEach(v=>v.step(3,'살포량 결정 중')); await new Promise(r=>setTimeout(r,300));
      const km=(a,b)=>Math.hypot((a.lat-b.lat)*111,(a.lon-b.lon)*89);
      S.SITES.forEach(s=>{const r=out[s.id],m=S.markers[s.id]; if(!r||!m) return;
        S.reveal(m,{fillColor:S.colorOf(r.p),color:'#ffffff',weight:2,dashArray:s.precise?null:'3 3'},5+r.q*0.32,Math.min(1400,km(s,S.CENTER)*85));});
      const N=Object.keys(out).length;
      msg.textContent=`${D} 21시 결정 · 다음날 00~08시 결빙 예측 (Open-Meteo 예보, ${N}곳 계산)`;
      window.dispatchEvent(new CustomEvent('forecast',{detail:out}));
      S.vmsResult&&S.vmsResult();
    }catch(e){ msg.textContent='예보를 받지 못해 지점 위치만 보여 줍니다. 인터넷 연결을 확인하고 다시 불러오세요.'; console.warn(e);
      const limit=/한도/.test(e.message);
      V.forEach(v=>v.fail(limit?'내일 다시 시도':'연결 확인 후 다시 시도'));
      window.dispatchEvent(new CustomEvent('forecastfail',{detail:{limit}})); }
  }
  // 예보를 받지 못했을 때 각 칸에 보여 줄 안내(무엇이 안 됐는지 + 다음 행동)
  S.failBox=(limit,what)=>`<div class="state" role="alert"><b>예보를 받지 못했어요</b><p>${limit?'예보 서버의 하루 이용 한도를 넘었어요. 내일 다시 열면 정상으로 계산돼요.':'인터넷 연결을 확인한 뒤 다시 불러오세요.'} ${what||''}</p>${limit?'':'<button type="button" class="reload">다시 불러오기</button>'}</div>`;
  document.addEventListener('click',e=>{if(e.target.closest('.reload')) load();});
  // 범례
  const lg=document.getElementById('mlegend');
  if(lg) lg.innerHTML='<span style="width:100%;color:var(--ink)">결빙 확률(색) · 원이 클수록 권장 살포량이 많음</span>'+BINS.map(b=>`<span><i style="background:${b[1]}"></i>${b[2]}</span>`).join('')+'<span><i style="background:#c5cbd6;border-style:dashed"></i>점선 테두리 = 동 중심 근사 위치</span><span><i style="background:#f47230;border-color:var(--ink);border-width:3px"></i>굵은 테두리 = 구름 갬 경고</span>';
  S.vmsResult=()=>{
    const R=S.results,L=S.SITES.filter(s=>R[s.id]),c=S.center; if(!c) return;
    const hi=L.filter(s=>R[s.id].p>=0.5).length, sq=L.reduce((a,s)=>a+R[s.id].q,0), sr=L.reduce((a,s)=>a+R[s.id].rule,0);
    const cw=L.filter(s=>S.cloudWarn&&S.cloudWarn(R[s.id].v)).length, sp=L.filter(s=>s.group==='B'&&R[s.id].p>=(S.SPRAY_ON||0.3)).length;
    const lv=c.p>=0.7?'높음':c.p>=0.4?'주의':c.p>=0.05?'낮음':'매우 낮음';
    const nd=S.addDays(S.decision,1), md=nd.slice(5).replace('-','/').replace(/^0/,'');
    const pg=[[`결빙 위험 ${lv}`, `${md} 00~08시 대전시청 ${pct(c.p)}`],[`위험 지점 ${hi}곳 / ${L.length}곳`,`자동염수분사 가동 권장 ${sp}곳`]];
    if(cw) pg.push([`구름 갬 경고 ${cw}곳`,'밤사이 노면 급랭 주의']);
    pg.push([`AI 권장 ${Math.round(sq).toLocaleString()} g`, sr?`관행 ${Math.round(sr).toLocaleString()} g 대비 ${sq>=sr?'+':''}${Math.round((sq-sr)/sr*100)}%`:'관행 규칙은 오늘 살포 안 함']);
    const t=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit'}).format(new Date());
    if(S.vms.map){S.vms.map.show(pg,`오늘 밤 결빙 위험 ${lv}. 확률 50% 이상 지점 ${hi}곳.`); S.vms.map.el.querySelector('.stamp').textContent=`${t} 예보 반영`;}
    if(S.vms.citizen){const cp=[[`내일 아침 결빙 ${lv}`, c.p>=0.4?'교량·고가 서행':'평소처럼 안전 운전']];
      if(c.v.minRoad<=0) cp.push([`노면 최저 ${c.v.minRoad.toFixed(1)}℃`,`${String(c.v.minAt).padStart(2,'0')}시 무렵 가장 차가움`]);
      if(cw) cp.push(['구름 갬 경고','예보보다 미끄러울 수 있음']);
      S.vms.citizen.show(cp,`내일 아침 결빙 위험 ${lv}.`); S.vms.citizen.el.querySelector('.stamp').textContent=`${t} 예보 반영`;}
  };
  S.reload=load; load();
})(window.SS);
