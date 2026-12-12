/* 원리 탭: 슬라이더 계산기 · 2025년 12월 재현 · 검증 지표 (기존 코드 그대로 분리) */
{
const SC={mu:[0.1379,5.0853,70.0106,50.0413,8.8302,-1.9564,6.5021,0.9404,0.0802,2.1626],sd:[4.8796,2.9508,14.7892,43.1006,3.7896,1.7691,5.4301,4.0496,0.436,3.0176]};
const W=[-1.0407,-0.7716,-0.0373,-0.5636,-0.1262,-0.0876,0.1872,-0.0175,0.1108,-0.5049], B=0.3596, K=0.1498, Q0=20;
const F=[["t21","21시 기온",-10,12,0.5,"℃",-2],["gap21","기온−이슬점 차",0,15,0.5,"℃",3],["rh21","21시 습도",20,100,1,"%",80],["cloud21","21시 운량",0,100,5,"%",10],["wind21","21시 풍속",0,30,1,"km/h",6],["dT","18→21시 변화",-8,3,0.5,"℃",-3],["tmax","낮 최고기온",-6,18,0.5,"℃",5],["rain24","전날 강수량",0,20,0.5,"mm",0],["snow24","전날 적설량",0,8,0.5,"cm",0]];
const PRE={"맑고 추운 밤":[-2,3,80,10,6,-3,5,0,0],"흐리고 습한 밤":[1,1.5,90,90,8,-1,4,2,0.5],"맑지만 건조한 혹한":[-6,10,45,0,10,-4,-1,0,0],"포근한 저녁":[6,6,65,60,9,-2,12,0,0]};
const $=id=>document.getElementById(id);
const st={}; F.forEach(f=>st[f[0]]=f[6]);
$("inputs").innerHTML=F.map(f=>`<div class="row"><label for="i_${f[0]}">${f[1]}</label><input type="range" id="i_${f[0]}" min="${f[2]}" max="${f[3]}" step="${f[4]}" value="${f[6]}"><output id="o_${f[0]}"></output></div>`).join("");
$("presets").innerHTML=Object.keys(PRE).map((k,i)=>`<button type="button" data-k="${k}" aria-pressed="${i===0}">${k}</button>`).join("");
const sig=z=>1/(1+Math.exp(-z));
const dose=p=>Math.max(0,Q0+Math.log(Math.max(p,1e-9))/K);
function prob(){const cool=Math.max(0,3-st.t21)*(1-st.cloud21/100);const x=[st.t21,st.gap21,st.rh21,st.cloud21,st.wind21,st.dT,st.tmax,st.rain24,st.snow24,cool];let z=B;x.forEach((v,i)=>z+=W[i]*(v-SC.mu[i])/SC.sd[i]);return{p:sig(z),cool};}
const cv=$("curve");
function drawCurve(p,q){const w=cv.clientWidth,h=cv.clientHeight,l=44,r=14,t=14,b=34;if(!w)return;const X=v=>l+v*(w-l-r),Y=v=>t+(1-v/22)*(h-t-b);let d="";for(let i=0;i<=200;i++){const pp=i/200;d+=(i?"L":"M")+X(pp).toFixed(1)+","+Y(dose(pp)).toFixed(1);}
let s=`<line x1="${l}" x2="${w-r}" y1="${Y(20)}" y2="${Y(20)}" stroke="#5d6f9e" stroke-dasharray="4 4"/><text x="${l+6}" y="${Y(20)-6}" fill="#9fb0d6" font-size="12">관행 표준량 20 g/m²</text>`;
[0,5,10,15,20].forEach(v=>s+=`<text x="${l-8}" y="${Y(v)+4}" fill="#9fb0d6" font-size="11" text-anchor="end">${v}</text>`);
[0,0.25,0.5,0.75,1].forEach(v=>s+=`<text x="${X(v)}" y="${h-12}" fill="#9fb0d6" font-size="11" text-anchor="middle">${v}</text>`);
s+=`<text x="${(l+w-r)/2}" y="${h}" fill="#9fb0d6" font-size="11" text-anchor="middle">결빙 확률 p</text><path d="${d}" fill="none" stroke="#e9f1ff" stroke-width="2.5"/>`;
s+=`<line x1="${X(p)}" x2="${X(p)}" y1="${Y(q)}" y2="${h-b}" stroke="#f47230" stroke-dasharray="3 3"/><circle id="dot" cx="${X(p)}" cy="${Y(q)}" r="8" fill="#f47230" stroke="#0e1a3a" stroke-width="2"/>`;cv.innerHTML=s;}
function update(){F.forEach(f=>$("o_"+f[0]).textContent=st[f[0]]+f[5]);const {p,cool}=prob();const q=dose(p);const rule=st.t21<=3?20:0;
$("cool").textContent=cool.toFixed(1);$("pOut").textContent=Math.round(p*100)+"%";$("qOut").textContent=q.toFixed(1)+" g";$("rOut").textContent=rule+" g";
$("explain").textContent=p<0.05?"p < 0.05 → 뿌리지 않는 것이 기대손실 최소.":`q* = 20 + ln(${p.toFixed(3)}) / 0.1498 = ${q.toFixed(1)} g/m²  ·  관행 대비 ${(q-rule>=0?"+":"")+(q-rule).toFixed(1)} g/m²`;drawCurve(p,q);}
F.forEach(f=>$("i_"+f[0]).addEventListener("input",e=>{st[f[0]]=+e.target.value;$("presets").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed","false"));update();}));
$("presets").addEventListener("click",e=>{const k=e.target.dataset&&e.target.dataset.k;if(!k)return;PRE[k].forEach((v,i)=>{st[F[i][0]]=v;$("i_"+F[i][0]).value=v;});$("presets").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.k===k)));update();});
const DEC="0.548,0,10.5,16,0;0.668,0,2,17.3,20;0.629,0,-1.5,16.9,20;0.603,0,-3.3,16.6,20;0.503,1,0.2,15.4,20;0.661,1,-3,17.2,20;0.546,0,5.1,16,0;0.375,1,7.9,13.4,0;0.672,1,-0.7,17.3,20;0.792,1,0.3,18.4,20;0.699,0,2.1,17.6,20;0.598,1,0.3,16.6,20;0.35,0,3.3,13,0;0.861,1,0.4,19,20;0.661,1,1.2,17.2,20;0.826,1,1,18.7,20;0.384,0,6.3,13.6,0;0.831,1,0.4,18.8,20;0.723,1,0.4,17.8,20;0.905,0,0.7,19.3,20;0.47,1,5.5,15,0;0.744,0,-3.8,18,20;0.746,1,-1.2,18,20;0.732,0,1.1,17.9,20;0.758,1,-0.2,18.2,20;0.539,0,-5.3,15.9,20;0.525,0,-6.6,15.7,20;0.751,1,0.6,18.1,20;0.735,0,2.5,17.9,20;0.855,1,1.7,19,20;0.624,0,-2.5,16.9,20".split(";").map(r=>r.split(",").map(Number));
const ms=$("month");
function drawMonth(){const w=ms.clientWidth,h=ms.clientHeight,l=36,r=8,t=24,b=26;if(!w)return;const n=DEC.length,bw=(w-l-r)/n,Y=v=>t+(1-v/22)*(h-t-b);const small=w<520;let s="";
[0,10,20].forEach(v=>s+=`<line x1="${l}" x2="${w-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${l-6}" y="${Y(v)+4}" font-size="11" fill="var(--sub)" text-anchor="end">${v}</text>`);
DEC.forEach((d,i)=>{const x=l+i*bw,g=Math.max(1,bw*0.08),cw=(bw-3*g)/2;
s+=`<g data-i="${i}"><rect x="${x}" y="${t-20}" width="${bw}" height="${h-t-b+20}" fill="transparent"/>`;
if(d[4])s+=`<rect x="${x+g}" y="${Y(d[4])}" width="${cw}" height="${Y(0)-Y(d[4])}" fill="var(--grey)" rx="2"/>`;
s+=`<rect x="${x+2*g+cw}" y="${Y(d[3])}" width="${cw}" height="${Y(0)-Y(d[3])}" fill="#257de0" rx="2"/>`;
if(d[1])s+=`<path d="M${x+bw/2-5},${t-14} h10 l-5,8 z" fill="#f47230"/>`;
if(!small||i%5===0)s+=`<text x="${x+bw/2}" y="${h-8}" font-size="10" fill="var(--sub)" text-anchor="middle">${i+1}</text>`;s+="</g>";});ms.innerHTML=s;}
ms.addEventListener("mousemove",e=>{const g=e.target.closest("g[data-i]");if(!g)return;const d=DEC[+g.dataset.i];$("tip").textContent=`12월 ${+g.dataset.i+1}일 · 21시 ${d[2]}℃ · p=${d[0]} · AI ${d[3]}g · 관행 ${d[4]}g${d[1]?" · 결빙 위험":""}`;});
const SALT=[["관행 규칙",5.44,1],["AI 비용 최적",5.95,0],["AI 위험 동일",3.84,0],["완벽 예측(한계)",4.50,1]];
$("salt").innerHTML=SALT.map(s=>`<div class="b"><span>${s[0]}</span><div class="t ${s[2]?"g":""}" style="width:${(s[1]/6.2*100).toFixed(1)}%"></div><span class="v">${s[1].toFixed(2)} kg</span></div>`).join("");
const MET=[["정확도","0.692","0.695"],["정밀도","0.707","0.710"],["재현율","0.858","0.858"],["F1","0.775","0.777"],["AUC","0.774","—"],["상관계수 r","0.469","—"],["남은 결빙 위험(기대 밤 수)","17.4","41.6"],["총비용(제설제 g 환산)","8,270","11,001"]];
$("met").innerHTML=MET.map((m,i)=>`<tr><td>${m[0]}</td><td class="${i>=6?"hl":""}">${m[1]}</td><td>${m[2]}</td></tr>`).join("");

async function loadLive(){
  const msg=$("liveMsg"); msg.textContent="예보를 불러오는 중…";
  try{
    const url="https://api.open-meteo.com/v1/forecast?latitude=36.37&longitude=127.37&hourly=temperature_2m,dew_point_2m,relative_humidity_2m,precipitation,snowfall,cloud_cover,wind_speed_10m&past_days=1&forecast_days=2&timezone=Asia%2FSeoul";
    const h=(await (await fetch(url)).json()).hourly;
    const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Seoul"}).format(new Date());
    const i0=h.time.indexOf(today+"T00:00"); if(i0<0) throw new Error("no today");
    const hD=i0+21,h18=i0+18; let tmax=-99,rain=0,snow=0;
    for(let k=i0;k<=hD;k++){tmax=Math.max(tmax,h.temperature_2m[k]);rain+=h.precipitation[k]||0;snow+=h.snowfall[k]||0;}
    const v={t21:h.temperature_2m[hD],gap21:h.temperature_2m[hD]-h.dew_point_2m[hD],rh21:h.relative_humidity_2m[hD],cloud21:h.cloud_cover[hD],wind21:h.wind_speed_10m[hD],dT:h.temperature_2m[hD]-h.temperature_2m[h18],tmax:tmax,rain24:rain,snow24:snow};
    F.forEach(f=>{const r=Math.round(v[f[0]]/f[4])*f[4];st[f[0]]=+r.toFixed(2);$("i_"+f[0]).value=st[f[0]];});
    $("presets").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed","false"));
    update(); msg.textContent=today+" 21시 예보 기준 (Open-Meteo). 슬라이더 값은 칸 단위로 반올림됨";
  }catch(e){ msg.textContent="예보를 불러오지 못했습니다(인터넷 연결 확인). 아래 프리셋과 슬라이더로 계산할 수 있습니다."; }
}
$("liveBtn").addEventListener("click",loadLive);
const ro=new ResizeObserver(()=>{update();drawMonth();});ro.observe(cv);ro.observe(ms);
update();drawMonth();
// 오늘 밤 예보는 이 탭을 처음 열 때 받음(첫 화면 로딩을 가볍게, 예보 서버 요청 줄이기)
let live=false;const goLive=()=>{if(!live){live=true;loadLive();}};
if(!$("p-principle").hidden) goLive(); else window.addEventListener("tabshown",e=>{if(e.detail==="t-principle")goLive();});
}
