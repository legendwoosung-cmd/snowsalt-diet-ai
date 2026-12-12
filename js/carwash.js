/* 하부 세차 추천 (참고용 추정)
 * ① 최근 7일 중 '제설제가 뿌려졌을 가능성이 큰 밤' = AI 결빙 확률 ≥ 0.3(가동 권장 기준) 또는 그날 눈
 * ② 세차 적기 = 낮(10~16시) 최고기온 3℃ 이상 + 비·눈 없음인 날 중, 그날 밤 결빙 확률이 가장 낮은 날
 *    (겨울엔 밤 결빙 확률이 대부분 높아 '0.3 미만'을 조건으로 두면 추천일이 거의 안 나와서, 가장 낮은 날을 고르는 방식으로 바꿈)
 * 근거: 염화칼슘은 차량 하부 부식을 빠르게 하므로 하부 세차를 하고, 영하가 되기 전 낮에 세차·건조하라는 보도 내용 */
(function(S){
  const el=document.getElementById('wash'); if(!el) return;
  const DOW='일월화수목금토';
  const md=d=>{const t=new Date(d+'T12:00:00+09:00');return `${t.getMonth()+1}/${t.getDate()}(${DOW[t.getDay()]})`;};
  async function load(){
    el.innerHTML='<p class="note2">최근 7일과 앞으로 일주일 예보를 불러오는 중…</p>';
    try{
      const c=S.CENTER;
      const url=`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&hourly=${S.HOURLY}&past_days=9&forecast_days=7&timezone=Asia%2FSeoul`;
      const res=await fetch(url); if(!res.ok) throw new Error('HTTP '+res.status);
      const h=(await res.json()).hourly; const now=S.seoulNow(), D=S.decisionDate();
      const past=[]; for(let n=-7;n<=-1;n++){const d=S.addDays(D,n),i=S.idx(h,d),v=S.features(h,i); if(!v) continue;
        const p=S.prob(v); past.push({d,p,salt:p>=S.SPRAY_ON||v.snow24>0});}
      const exp=past.filter(x=>x.salt).length;
      let pick=null; const fut=[];
      for(let n=0;n<=5;n++){const d=S.addDays(now.date,n),i=S.idx(h,d); if(i<0) continue;
        let mx=-99,wet=0; for(let k=i+10;k<=i+16;k++){mx=Math.max(mx,h.temperature_2m[k]);wet+=(h.precipitation[k]||0)+(h.snowfall[k]||0);}
        const v=S.features(h,i), pn=v?S.prob(v):null;
        const ok=mx>=3&&wet===0&&pn!==null&&!(n===0&&now.hour>=16);
        fut.push({d,mx,wet,pn,ok,score:(pn===null?9:pn)+0.03*n});}
      fut.filter(x=>x.ok).forEach(x=>{if(!pick||x.score<pick.score) pick=x;});
      const lv=exp>=3?['높음','var(--hi)']:exp>=1?['보통','var(--mid)']:['낮음','var(--calm)'];
      el.innerHTML=`<div class="cgrid"><div>
          <div class="big" style="border-color:${lv[1]}"><span>최근 7일 염분 노출(추정)</span><b style="color:${lv[1]}">${lv[0]}</b><small>제설제가 뿌려졌을 가능성이 큰 밤 ${exp}일 / ${past.length}일</small></div>
          <div class="days">${past.map(x=>`<span class="${x.salt?'on':''}" title="${md(x.d)} 밤 결빙 확률 ${S.pct(x.p)}"><i></i>${md(x.d).replace(/\(.\)/,'')}</span>`).join('')}</div>
          <p class="note2">주황 점 = AI 결빙 확률 30% 이상이었거나 눈이 온 밤</p></div>
        <div>${pick?`<div class="big" style="border-color:var(--ok)"><span>하부 세차 추천일</span><b style="color:var(--ok)">${md(pick.d)}</b><small>낮 최고 ${pick.mx.toFixed(0)}℃ · 비·눈 없음 · 그날 밤 결빙 확률 ${S.pct(pick.pn)}</small></div>${pick.pn>=0.5?'<p class="note2">그날 밤에도 얼 수 있어요. 세차 뒤 하부·문틈 물기를 꼭 말리세요.</p>':''}`
              :`<div class="big" style="border-color:var(--calm)"><span>하부 세차 추천일</span><b style="color:var(--calm)">이번 주 없음</b><small>앞으로 6일 동안 낮 기온이 3℃ 이상이면서 비·눈이 없는 날이 예보에 없어요</small></div>`}
          <ul class="tips"><li>자동 세차는 <b>하부 세차</b>가 들어간 코스를 고르세요.</li><li>기온이 영하로 떨어지기 전 <b>낮</b>에 하고, 문틈·하부 물기를 말리세요.</li><li>세차한 날 밤에 다시 제설제가 뿌려지면 효과가 줄어요. 그래서 영상·건조한 낮 가운데 <b>그날 밤 결빙 확률이 가장 낮은 날</b>을 골랐어요.</li></ul></div></div>
        <p class="note2">참고용 추정입니다. 실제 살포 여부는 대전시 제설 작업 기록이 없어(정보공개청구 결과 '정보부존재') AI 확률로 대신 추정했습니다.</p>`;
    }catch(e){el.innerHTML='<p class="note2">예보를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>';console.warn(e);}
  }
  // 시민 탭을 처음 열 때 받음(첫 화면 로딩을 가볍게, 예보 서버 요청 줄이기)
  let started=false; const go=()=>{if(!started){started=true;load();}};
  if(!document.getElementById('p-citizen').hidden) go(); else window.addEventListener('tabshown',e=>{if(e.detail==='t-citizen') go();});
})(window.SS);
