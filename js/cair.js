// Tab bar cair: permukaan bar menggembung di tab aktif dan mengalir ke tab berikutnya.
// Dua pegas (depan cepat, belakang lambat) membuat gembungan memanjang saat bergerak; pegas ketiga membuat tingginya bergoyang saat berhenti.
const tenang = matchMedia('(prefers-reduced-motion:reduce)');
const pegas = (s,ke,k,c,dt) => { s.v += ((ke-s.x)*k-s.v*c)*dt; s.x += s.v*dt; return Math.abs(ke-s.x)>.15||Math.abs(s.v)>2; };
let no = 0;
export function cair(bar,{pilih,atas=20,turun=0,jari=0,angkat=0}){
  const id = 'cair'+(++no), svg = document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('class','cair'); svg.setAttribute('aria-hidden','true');
  svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#7fdfe8"/><stop offset=".5" stop-color="#2eabbe"/><stop offset="1" stop-color="#07566a"/></linearGradient></defs><path class="air"/><path class="tetes"${angkat?` fill="url(#${id})"`:''}/>`;
  bar.prepend(svg); bar.classList.add('barCair'); const [air,tetes] = svg.querySelectorAll('path'), butir = [...bar.children].filter(e=>e!==svg);
  const D = {x:0,v:0}, B = {x:0,v:0}, L = {x:0,v:0}, T = {x:1,v:0}; let W = 0, H = 0, kotak = [], siap = false, jalan = 0, lalu = 0;
  const aktif = () => butir.findIndex(e=>e.matches(pilih));
  const ukur = () => { const a = butir.at(-1); H = bar.clientHeight; W = Math.max(bar.clientWidth,a?a.offsetLeft+a.offsetWidth+(jari?6:0):0); if (jari) W = a.offsetLeft+a.offsetWidth+6; kotak = butir.map(e=>({x:e.offsetLeft+e.offsetWidth/2,l:e.offsetWidth/2,y:e.offsetTop,h:e.offsetHeight})); svg.style.width = W+'px'; svg.style.height = H+'px'; return bar.offsetParent!==null||getComputedStyle(bar).position==='fixed'&&bar.clientWidth>0; };
  const gambar = () => {
    const lo = Math.min(D.x,B.x), hi = Math.max(D.x,B.x), rentang = hi-lo, dasar = angkat?0:L.x*.62, s = angkat?30:20, a0 = atas*T.x, laju = Math.max(-1,Math.min(1,D.v/900));
    // tinggi gembungan di titik X, dengan riak kecil di belakang arah gerak
    const g = X => { const d = X<lo-dasar?lo-dasar-X:X>hi+dasar?X-hi-dasar:0, riak = angkat?Math.sin((X-B.x)/17)*Math.exp(-Math.abs(X-B.x)/75)*laju*5:0; return a0*Math.exp(-(d*d)/(s*s))+riak*(1-Math.exp(-(d*d)/900)); };
    const y1 = jari?turun+2:0, y2 = jari?H-turun-2:H+60, r = jari, ujung = X => r?Math.min(1,Math.max(0,Math.min(X,W-X)-r*.6)/r):1; let p = '';
    const n = Math.max(8,Math.ceil((W-2*r)/4));
    for (let i=0;i<=n;i++){ const X = r+(W-2*r)*i/n; p += (i?'L':'M')+X.toFixed(1)+' '+(y1-g(X)*ujung(X)).toFixed(2); }
    if (r){ p += `Q${W-1} ${y1} ${W-1} ${y1+r}V${y2-r}Q${W-1} ${y2} ${W-r} ${y2}`; for (let i=n;i>=0;i--){ const X = r+(W-2*r)*i/n; p += 'L'+X.toFixed(1)+' '+(y2+g(X)*ujung(X)).toFixed(2); } p += `Q1 ${y2} 1 ${y2-r}V${y1+r}Q1 ${y1} ${r} ${y1}Z`; }
    else p += `H${W+2}V${y2}H-2V${y1}Z`;
    air.setAttribute('d',p);
    // tetes di dalamnya: melebar saat mengalir, volumenya tetap
    const pipih = 1/(1+rentang/130); let cy, ry, lx;
    if (angkat){ const k = kotak[0], m = butir[0].querySelector('.mi'); const pusat = k.y+(m?m.offsetTop-(m.offsetParent===butir[0]?0:k.y)+m.offsetHeight/2:22); cy = pusat-angkat*T.x; ry = 25*(.72+.28*T.x)*(.55+.45*pipih); lx = 25; }
    else { cy = H/2; ry = (H/2-turun-7+atas*.75*(T.x-.2))*(.7+.3*pipih); lx = L.x-1; }
    const kr = lo-lx, kn = hi+lx, q = Math.min(ry,(kn-kr)/2)*(angkat?1:.72), pinggang = angkat?Math.min(ry*.5,rentang*.16):Math.min(ry*.22,rentang*.05), tg = (kr+kn)/2;
    tetes.setAttribute('d',`M${kr+q} ${cy-ry}Q${tg} ${cy-ry+pinggang*2} ${kn-q} ${cy-ry}C${kn-q*.45} ${cy-ry} ${kn} ${cy-ry+q*.55} ${kn} ${cy}C${kn} ${cy+ry-q*.55} ${kn-q*.45} ${cy+ry} ${kn-q} ${cy+ry}Q${tg} ${cy+ry-pinggang*2} ${kr+q} ${cy+ry}C${kr+q*.45} ${cy+ry} ${kr} ${cy+ry-q*.55} ${kr} ${cy}C${kr} ${cy-ry+q*.55} ${kr+q*.45} ${cy-ry} ${kr+q} ${cy-ry}Z`);
    if (angkat) butir.forEach((e,i) => { const d = Math.min(Math.abs(kotak[i].x-D.x),rentang>1&&kotak[i].x>lo&&kotak[i].x<hi?18:1e4), n = Math.exp(-(d*d)/900)*T.x, m = e.querySelector('.mi'); if (m) m.style.transform = n>.005?`translateY(${(-angkat*n).toFixed(2)}px) scale(${(1+.1*n).toFixed(3)})`:''; });
  };
  const langkah = t => { const i = aktif(), k = kotak[i]; jalan = 0; if (!k) return; let sisa = Math.min(.05,(t-(lalu||t-16))/1000), ramai = false; lalu = t;
    while (sisa>0){ const dt = Math.min(.008,sisa); sisa -= dt; const reg = Math.abs(D.x-B.x); ramai = [pegas(D,k.x,210,21,dt),pegas(B,k.x,95,15.5,dt),pegas(L,k.l,150,19,dt),(() => { const ke = 1-.55*Math.min(1,reg/95); T.v += ((ke-T.x)*260-T.v*11)*dt; T.x += T.v*dt; return Math.abs(ke-T.x)>.004||Math.abs(T.v)>.03; })()].some(Boolean); }
    if (!ramai){ D.x = B.x = k.x; L.x = k.l; T.x = 1; D.v = B.v = L.v = T.v = 0; } gambar(); if (ramai) jalan = requestAnimationFrame(langkah); else lalu = 0; };
  const loncat = () => { const k = kotak[aktif()]; if (!k){ siap = false; T.x = T.v = D.v = 0; gambar(); tetes.setAttribute('d',''); return; } D.x = B.x = k.x; L.x = k.l; T.x = 1; D.v = B.v = L.v = T.v = 0; siap = true; gambar(); };
  const alir = () => { if (!ukur()) { siap = false; return; } const i = aktif(); if (jari&&i>=0&&bar.scrollWidth>bar.clientWidth) bar.scrollTo({left:kotak[i].x-bar.clientWidth/2,behavior:tenang.matches?'auto':'smooth'}); if (!siap||i<0||tenang.matches) return loncat(); if (!jalan) jalan = requestAnimationFrame(langkah); };
  bar.addEventListener('pointerdown',e => { if (siap&&!tenang.matches&&e.target.closest(':is(a,button)')){ T.v -= 3; if (!jalan) jalan = requestAnimationFrame(langkah); } });
  new MutationObserver(alir).observe(bar,{subtree:true,attributes:true,attributeFilter:['class','aria-selected']});
  const RO = new ResizeObserver(() => { if (ukur()) { if (!jalan||!siap) loncat(); } else siap = false; }); RO.observe(bar); butir.forEach(e=>RO.observe(e)); document.fonts?.ready.then(()=>ukur()&&loncat());
}
