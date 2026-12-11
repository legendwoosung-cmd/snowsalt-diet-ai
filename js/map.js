/* 지도: 오픈스트리트맵 + Leaflet. 지점 82곳 표시 */
(function(S){
  const el=document.getElementById('icemap'); if(!el||!window.L) return;
  const map=L.map(el,{scrollWheelZoom:false}).setView([36.345,127.39],window.innerWidth<700?11:12);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자'}).addTo(map);
  S.map=map; S.markers={};
  S.SITES.forEach(s=>{
    const m=L.circleMarker([s.lat,s.lon],{radius:7,color:'#ffffff',weight:2,fillColor:'#8792a8',fillOpacity:0.9,dashArray:s.precise?null:'3 3'}).addTo(map);
    m.bindPopup(()=>S.popup?S.popup(s):`<b>${s.name}</b><br>${S.GROUP_KO[s.group]} · ${S.TYPE_KO[s.type]}<br>${s.addr}${s.precise?'':'<br><i>위치: 동 중심 근사</i>'}`);
    S.markers[s.id]=m;
  });
  map.fitBounds(L.latLngBounds(S.SITES.map(s=>[s.lat,s.lon])),{padding:[18,18]});
  // 탭이 다시 보일 때 지도 크기 다시 계산
  window.addEventListener('tabshown',e=>{if(e.detail==='t-map') setTimeout(()=>map.invalidateSize(),50);});
})(window.SS);
