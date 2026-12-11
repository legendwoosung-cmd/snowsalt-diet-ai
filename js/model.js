/* 결빙 예측 모델과 최적 살포량 공식 (core.js와 같은 값)
 * p = σ(w·z + b),  z = (x − 평균)/표준편차   — 학습: 2016~2022 겨울 848밤
 * q*(p) = 20 + ln(p)/k,  k = 0.1498 (표준량 20 g/m²에서 결빙 위험 95% 제거 가정), p<0.05면 0 */
window.SS=window.SS||{};
(function(S){
  const M={mu:[0.1379,5.0853,70.0106,50.0413,8.8302,-1.9564,6.5021,0.9404,0.0802,2.1626],
           sd:[4.8796,2.9508,14.7892,43.1006,3.7896,1.7691,5.4301,4.0496,0.436,3.0176],
           w:[-1.0407,-0.7716,-0.0373,-0.5636,-0.1262,-0.0876,0.1872,-0.0175,0.1108,-0.5049],
           b:0.3596,k:0.1498,q0:20,ruleT:3,roadOffset:2.0};
  S.M=M;
  S.HOURLY='temperature_2m,dew_point_2m,relative_humidity_2m,precipitation,snowfall,cloud_cover,wind_speed_10m';
  S.sig=z=>1/(1+Math.exp(-z));
  S.dose=p=>Math.max(0,M.q0+Math.log(Math.max(p,1e-9))/M.k);
  S.prob=v=>{const cool=Math.max(0,3-v.t21)*(1-v.cloud21/100);
    const x=[v.t21,v.gap21,v.rh21,v.cloud21,v.wind21,v.dT,v.tmax,v.rain24,v.snow24,cool];
    let z=M.b; x.forEach((a,i)=>z+=M.w[i]*(a-M.mu[i])/M.sd[i]); return S.sig(z);};
  S.roadT=(t,c)=>t-M.roadOffset*(1-c/100);
  // 서울 시각 기준 날짜 문자열
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
  S.seoulNow=()=>{const s=fmt.format(new Date());return {date:s.slice(0,10),hour:+s.slice(11,13)};};
  S.addDays=(d,n)=>{const t=new Date(Date.parse(d+'T12:00:00+09:00')+n*864e5);return fmt.format(t).slice(0,10);};
  // 결정일: 09시 전이면 '지금 진행 중인 밤'(어제 21시 결정), 그 뒤엔 오늘 21시 결정
  S.decisionDate=()=>{const n=S.seoulNow();return n.hour<9?S.addDays(n.date,-1):n.date;};
  // h: Open-Meteo hourly, i0: 결정일 00시 인덱스 → 21시 특징 + 다음날 00~08시 예보 요약
  S.features=(h,i0)=>{
    if(i0<0||h.temperature_2m[i0+32]==null) return null;
    const hD=i0+21,h18=i0+18; let tmax=-99,rain=0,snow=0;
    for(let k=i0;k<=hD;k++){tmax=Math.max(tmax,h.temperature_2m[k]);rain+=h.precipitation[k]||0;snow+=h.snowfall[k]||0;}
    const v={t21:h.temperature_2m[hD],gap21:h.temperature_2m[hD]-h.dew_point_2m[hD],rh21:h.relative_humidity_2m[hD],
      cloud21:h.cloud_cover[hD],wind21:h.wind_speed_10m[hD],dT:h.temperature_2m[hD]-h.temperature_2m[h18],tmax,rain24:rain,snow24:snow};
    const n0=i0+24; let cl=0,minT=99,minRoad=99,minAt=0;
    for(let k=n0;k<=n0+8;k++){cl+=h.cloud_cover[k];minT=Math.min(minT,h.temperature_2m[k]);
      const r=S.roadT(h.temperature_2m[k],h.cloud_cover[k]); if(r<minRoad){minRoad=r;minAt=k-n0;}}
    v.nightCloud=cl/9; v.minT=minT; v.minRoad=minRoad; v.minAt=minAt; return v;};
  S.idx=(h,date)=>h.time.indexOf(date+'T00:00');
})(window.SS);
