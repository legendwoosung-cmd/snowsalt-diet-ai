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
    try{
      const res=await fetch(url); if(!res.ok) throw new Error('HTTP '+res.status);
      let arr=await res.json(); if(!Array.isArray(arr)) arr=[arr];
      const D=S.decisionDate(); const out={};
      S.SITES.forEach((s,i)=>{const h=arr[i].hourly,v=S.features(h,S.idx(h,D)); if(!v) return;
        const p=S.prob(v); out[s.id]={p,q:S.dose(p),rule:v.t21<=S.M.ruleT?S.M.q0:0,v};});
      const hc=arr[arr.length-1].hourly,vc=S.features(hc,S.idx(hc,D));
      S.results=out; S.center=vc?{v:vc,p:S.prob(vc)}:null; S.decision=D;
      S.SITES.forEach(s=>{const r=out[s.id],m=S.markers[s.id]; if(!r||!m) return;
        m.setStyle({fillColor:S.colorOf(r.p),radius:5+r.q*0.32,color:'#ffffff'});});
      const N=Object.keys(out).length;
      msg.textContent=`${D} 21시 결정 · 다음날 00~08시 결빙 예측 (Open-Meteo 예보, ${N}곳 계산)`;
      window.dispatchEvent(new CustomEvent('forecast',{detail:out}));
    }catch(e){ msg.textContent='예보를 불러오지 못했습니다(인터넷 연결 또는 예보 서버 확인). 지점 위치만 표시합니다.'; console.warn(e); }
  }
  // 범례
  const lg=document.getElementById('mlegend');
  if(lg) lg.innerHTML='<span style="width:100%;color:var(--ink)">결빙 확률(색) · 원이 클수록 권장 살포량이 많음</span>'+BINS.map(b=>`<span><i style="background:${b[1]}"></i>${b[2]}</span>`).join('')+'<span><i style="background:#c5cbd6;border-style:dashed"></i>점선 테두리 = 동 중심 근사 위치</span><span><i style="background:#f47230;border-color:var(--ink);border-width:3px"></i>굵은 테두리 = 구름 갬 경고</span>';
  S.reload=load; load();
})(window.SS);
