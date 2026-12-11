/* 움직임: ① 결과가 오면 대전시청에서 바깥쪽으로 지점이 차례로 켜짐(제설차가 퍼져 나가듯) ② 요약 숫자 카운트업
 * '움직임 줄이기' 설정이면 모두 즉시 표시 */
(function(S){
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches; S.RM=RM;
  const ease=t=>1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2); // 살짝 튀어나오는 easeOutBack
  S.reveal=(m,style,radius,delay)=>{
    if(RM){m.setStyle(style);m.setRadius(radius);return;}
    m.setStyle({fillOpacity:0,opacity:0}); m.setRadius(2);
    setTimeout(()=>{m.setStyle(Object.assign({},style,{opacity:1,fillOpacity:.95}));const t0=performance.now();
      (function f(now){const t=Math.min(1,(now-t0)/420);m.setRadius(Math.max(1,radius*ease(t)));if(t<1)requestAnimationFrame(f);})(t0);},delay);
  };
  S.countUp=root=>{
    root.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count,suffix=el.dataset.suffix||'';
      if(RM||!isFinite(to)){el.textContent=Math.round(to).toLocaleString()+suffix;return;}
      const t0=performance.now(),d=700;(function f(now){const t=Math.min(1,(now-t0)/d),v=to*(1-Math.pow(1-t,3));
        el.textContent=Math.round(v).toLocaleString()+suffix; if(t<1) requestAnimationFrame(f);})(t0);});
  };
  S.goTo=(lat,lon)=>{RM?S.map.setView([lat,lon],14):S.map.flyTo([lat,lon],14,{duration:.9});};
})(window.SS);
