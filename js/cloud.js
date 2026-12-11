/* 구름 갬 경고 (보고서 4막): 평가 데이터에서 AI가 놓친 결빙 32밤 중 13밤이
 * '21시엔 흐렸다가(평균 운량 96%) 밤사이 구름이 걷힌(평균 40%) 밤'이었다.
 * 21시 운량만 보는 모델의 약점이므로, 예보상 밤사이 운량이 30%p 이상 줄고 노면이 0℃ 이하로 내려가면 경고한다. */
(function(S){
  S.cloudWarn=v=>v.cloud21>=70&&(v.cloud21-v.nightCloud)>=30&&v.minRoad<=0;
  S.cloudNote=r=>S.cloudWarn(r.v)?`<b style="color:var(--hi)">⚠ 구름 갬 경고</b>: 21시 운량 ${Math.round(r.v.cloud21)}% → 밤 평균 ${Math.round(r.v.nightCloud)}%. AI가 위험을 낮게 볼 수 있는 밤`:'';
  window.addEventListener('forecast',()=>{
    const R=S.results; let n=0;
    S.SITES.forEach(s=>{const r=R[s.id],m=S.markers[s.id]; if(!r||!m) return;
      if(S.cloudWarn(r.v)){n++; const c=getComputedStyle(document.body).color; setTimeout(()=>m.setStyle({color:c,weight:3.5}),S.RM?0:1700);}});
    S.cloudCount=n;
  });
  window.addEventListener('adminrendered',()=>{
    const box=document.getElementById('cloudBox'); if(!box) return;
    const n=S.cloudCount||0;
    box.innerHTML=n?`<div class="warn"><b>⚠ 구름 갬 경고 ${n}곳</b> (지도에서 굵은 테두리)<br>21시에는 흐리지만 밤사이 구름이 걷혀 노면이 빠르게 식는 예보입니다. 과거 평가에서 AI가 결빙을 놓친 밤의 41%가 이런 밤이었으므로, 확률이 낮게 나와도 순찰·표준량 살포를 검토하세요.</div>`
      :`<p class="note2">구름 갬 경고 없음: 밤사이 구름이 크게 걷히는 지점이 없습니다.</p>`;
  });
})(window.SS);
