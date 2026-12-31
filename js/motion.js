// Motion graphic: setiap bingkai dihitung dari waktu, sehingga pratinjau dan ekspor selalu sama.
import {TEMA,UKURAN,muat,setFont,ikon,kotak,bulat,cincin,kelopak,logo,jalan,halus,pegas,clamp} from './draw.js';
import {TIPE,GAYA} from './prompt.js';
export {TIPE,GAYA};
const JEDA = .45;

function warna(t,i){ return [
  {bg:t.bg,ink:t.tinta,sh:t.kuat,on:t.diKuat,ac:t.aksen,oa:t.diAksen,lm:t.lembut},
  {bg:t.kuat,ink:t.diKuat,sh:t.aksen,on:t.diAksen,ac:t.bg,oa:t.tinta,lm:t.diKuat+'22'},
  {bg:t.lembut,ink:t.tinta,sh:t.kuat,on:t.diKuat,ac:t.aksen,oa:t.diAksen,lm:t.bg}][i%3]; }

// Lama adegan mengikuti narasi; tanpa narasi memakai dur.
export function lini(p){ let s = 0;
  if (p.rekaman){ // rekaman sendiri: bagi durasinya menurut panjang narasi tiap adegan
    const bobot = p.scenes.map(a => Math.max(12,String(a.narasi||a.judul||'').length)), j = bobot.reduce((x,y)=>x+y,0), T = p.rekaman.detik+1;
    return p.scenes.map((a,i) => { const r = {a:{...a,audio:0},s,d:T*bobot[i]/j}; s += r.d; return r; }); }
  // tanpa narasi suara, durasi pilihan pengguna dibagi rata menurut panjang teks
  if (p.durasi && !p.scenes.some(a=>a.audio)){ const bobot = p.scenes.map(a => 40+Math.min(140,String(a.narasi||a.judul||'').length)), j = bobot.reduce((x,y)=>x+y,0); return p.scenes.map((a,i) => { const r = {a,s,d:p.durasi*bobot[i]/j}; s += r.d; return r; }); }
  return p.scenes.map(a => { const kata = String(a.narasi||'').split(/\s+/).filter(Boolean).length,
  d = a.audio ? Math.max(3, a.audio+JEDA+.75) : +a.dur || clamp(kata/2.4+1.2,3.5,14); const r = {a,s,d}; s += d; return r; }); }
export const total = p => lini(p).reduce((x,y)=>x+y.d,0);

function teks(c,s,x,y,w,h,max,o,t){ // kata naik satu per satu dari balik barisnya
  if (!s) return 0; const f = muat(c,s,w,h,max,o.weight||700,o.lh||1.05,o.italic); setFont(c,f.size,o.weight||700,o.italic);
  c.fillStyle = o.color; c.textBaseline='middle'; c.textAlign='left'; const y0 = o.v==='tengah'?y+(h-f.h)/2:y, sp = c.measureText(' ').width; let n = 0;
  f.lines.forEach((l,i) => { const lw = c.measureText(l).width, yy = y0+i*f.size*f.lh; let xx = o.align==='center'?x+(w-lw)/2:x;
    c.save(); c.beginPath(); c.rect(x-20,yy-f.size*.12,w+60,f.size*f.lh+f.size*.2); c.clip();
    for (const k of l.split(' ')){ const p = halus(jalan(t,n*(o.step||.07),n*(o.step||.07)+.6)); c.globalAlpha = clamp(p*2); c.fillText(k,xx,yy+f.size*f.lh/2+(1-p)*f.size*1.1); xx += c.measureText(k).width+sp; n++; }
    c.restore(); });
  return (o.v==='tengah'?y0-y:0)+f.h;
}
function medali(c,nama,x,y,r,k,t,i,gaya){
  const p = pegas(jalan(t,.1,.85)), ap = Math.sin(t*1.3)*r*.03;
  cincin(c,x,y,r*1.32*p,k.sh,r*.012,[r*.05,r*.09],-t*r*.12); cincin(c,x,y,r*1.5*p,k.sh+'55',r*.01);
  for (let q=0;q<3;q++){ const a = t*(.35+q*.08)+q*2.1+i, R = r*(q%2?1.5:1.32)*p; bulat(c,x+Math.cos(a)*R,y+Math.sin(a)*R,r*(.1-.02*q)*p,q===1?k.ink:k.ac); }
  if (gaya==='tiga'){ // koin tebal yang berayun
    const a = Math.sin(t*1.1)*.55, sx = Math.cos(a), n = 16, tb = r*.2; c.save(); c.fillStyle='#00000026'; c.beginPath(); c.ellipse(x,y+r*1.22,r*.8*p,r*.12*p,0,0,7); c.fill();
    for (let q=n;q>=0;q--){ c.save(); c.translate(x+Math.sin(a)*tb*(q/n-.5)*2,y+ap+q/n*tb*.35); c.scale(Math.max(.05,sx*p),p); kelopak(c,0,0,r,12,0,q?gelap(k.sh,.72):k.sh); if (!q){ const s = r*.98; cincin(c,0,0,r*.7,'#ffffff40',r*.03); ikon(c,nama,-s/2,-s/2,s,k.on,1.6,halus(jalan(t,.45,1.7))); } c.restore(); } c.restore(); return; }
  kelopak(c,x,y+ap,r*p,12,t*.12,k.sh); const s = r*.98; ikon(c,nama,x-s/2,y-s/2+ap,s,k.on,1.35,halus(jalan(t,.45,1.7)));
}
function gelap(h,f){ const n = parseInt(h.slice(1,7),16); return '#'+[16,8,0].map(b=>Math.round((n>>b&255)*f).toString(16).padStart(2,'0')).join(''); }
function adegan(c,W,H,b,i,t,p){
  const J = H/W>1.5, k = warna(TEMA[p.tema]||TEMA.samudra,i), a = b.a, u = Math.min(W,H)/1080, L = W>H*1.2, M = 90*u, d = b.d;
  c.fillStyle = k.bg; c.fillRect(0,0,W,H);
  const gy = p.gaya||'minimalis';
  if (gy==='sinematik'){ const z = 1.04+.05*t/d, q = c.createRadialGradient(W*.5,H*.38,0,W*.5,H*.38,Math.max(W,H)*.8); q.addColorStop(0,k.bg); q.addColorStop(1,gelap(k.bg,.62)); c.fillStyle = q; c.fillRect(0,0,W,H); c.save(); c.translate(W/2,H/2); c.scale(z,z); c.translate(-W/2,-H/2); }
  if (gy==='ilustrasi') for (let q=0;q<9;q++){ const x = W*((q*.37+.08+i*.13)%1), y = H*((q*.61+.05)%1)+Math.sin(t*.9+q)*14*u, e = pegas(jalan(t,.1+q*.05,.8+q*.05))*(26+q%3*16)*u, f = [k.sh,k.ac,k.ink][q%3]+'55'; if (q%3===0) bulat(c,x,y,e,f); else if (q%3===1){ c.save(); c.translate(x,y); c.rotate(t*.3+q); kotak(c,-e,-e,e*2,e*2,e*.35,f); c.restore(); } else kelopak(c,x,y,e*1.3,6,t*.2,f,.18); }
  const kd = [[.95,.06,.42],[.02,.93,.5],[.98,.9,.46]][i%3]; bulat(c,W*kd[0]+Math.sin(t*.5)*20*u,H*kd[1]+Math.cos(t*.4)*20*u,Math.min(W,H)*kd[2]*(.85+.15*halus(jalan(t,0,1.4))),k.lm);
  const g = L ? {x:W*.76,y:H*.47,r:H*.225} : {x:W/2,y:H*(H/W>1.5?.31:.3),r:Math.min(W*.275,H*.16)};
  const T = L ? {x:M*1.2,y:H*.2,w:W*.46,h:H*.6} : {x:M,y:H*(H/W>1.5?.545:.545),w:W-2*M,h:H*(H/W>1.5?.3:.285)};
  if (a.tipe==='poin' || a.tipe==='banding'){
    const B = {x:L?M*1.2:M,y:H*(L?.17:.15),w:W-(L?2.4:2)*M,h:H*(J?.65:L?.65:.68)}, hj = teks(c,a.judul,B.x,B.y,B.w,B.h*(L?.24:.26),(L?84:J?124:96)*u,{color:k.ink},t-.15), y0 = B.y+hj+50*u;
    if (a.tipe==='poin'){ const ps = (a.poin||[]).slice(0,5), n = ps.length||1, kol = L&&n>3?2:1, br = Math.ceil(n/kol), gp = 22*u, hh = Math.min((J?270:190)*u,(B.y+B.h-y0-gp*(br-1))/br), ww = (B.w-gp*(kol-1))/kol;
      ps.forEach((s,q) => { const mulai = .7+q*Math.max(.3,(d-2.2)/n), e = pegas(jalan(t,mulai,mulai+.6)); if (e<=0) return; const x = B.x+(q%kol)*(ww+gp)+(1-e)*120*u, y = y0+Math.floor(q/kol)*(hh+gp);
        c.save(); c.globalAlpha = clamp(jalan(t,mulai,mulai+.25)); kotak(c,x,y,ww,hh,34*u,k.sh); const r = Math.min(hh*.32,52*u); bulat(c,x+44*u+r,y+hh/2,r,k.ac);
        ikon(c,'check',x+44*u+r*.42,y+hh/2-r*.58,r*1.16,k.oa,2.8,jalan(t,mulai+.3,mulai+.8)); const f = muat(c,s,ww-r*2-130*u,hh*.82,(J?60:46)*u,600,1.15); setFont(c,f.size,600); c.fillStyle=k.on; c.textBaseline='middle'; c.textAlign='left';
        f.lines.forEach((l,z) => c.fillText(l,x+r*2+80*u,y+hh/2+(z-(f.lines.length-1)/2)*f.size*1.15)); c.restore(); });
    } else { const gp = 26*u, h = B.y+B.h-y0, ww = L?(B.w-gp)/2:B.w, hh = L?h:(h-gp)/2;
      [0,1].forEach(q => { const m = .6+q*Math.max(.7,(d-2)/2.4), e = pegas(jalan(t,m,m+.7)); if (e<=0) return; const x = B.x+(L?q*(ww+gp):0), y = y0+(L?0:q*(hh+gp))+(1-e)*90*u, r = Math.min(hh*.17,J?84*u:64*u);
        c.save(); c.globalAlpha = clamp(jalan(t,m,m+.25)); kotak(c,x,y,ww,hh,44*u,q?k.sh:k.ink+'18'); bulat(c,x+50*u+r,y+50*u+r,r,q?k.ac:k.ink); ikon(c,q?'check':'x',x+50*u+r*.45,y+50*u+r*.45,r*1.1,q?k.oa:k.bg,2.6,jalan(t,m+.25,m+.7));
        const ty = y+70*u+2*r, f = muat(c,(a.poin||[])[q]||'',ww-100*u,hh-(ty-y)-30*u,(J?78:54)*u,600,1.15); setFont(c,f.size,600); c.fillStyle=q?k.on:k.ink; c.textBaseline='middle'; c.textAlign='left'; f.lines.forEach((l,z)=>c.fillText(l,x+50*u,ty+(z+.5)*f.size*1.15)); c.restore(); }); }
  } else if (a.tipe==='angka'){
    const m = String(a.judul).match(/^(\D*)([\d.,]+)(.*)$/), e = halus(jalan(t,.2,1.7)); let s = a.judul;
    if (m && !/^0\d/.test(m[2])){ const des = /,\d+$/.test(m[2]) ? m[2].split(',')[1].length : 0, v = parseFloat(m[2].replace(/\./g,'').replace(',','.')); if (e<1) s = m[1]+(v*e).toLocaleString('id-ID',{minimumFractionDigits:des,maximumFractionDigits:des,useGrouping:/\./.test(m[2])})+m[3]; }
    const cy = H*(L?.4:.38), r = Math.min(W*(L?.2:.4),H*.27); cincin(c,W/2,cy,r*1.12,k.sh+'44',26*u); c.save(); c.beginPath(); c.arc(W/2,cy,r*1.12,-1.57,-1.57+6.283*e*.999); c.strokeStyle=k.sh; c.lineWidth=26*u; c.lineCap='round'; c.stroke(); c.restore();
    const f = muat(c,String(a.judul),r*1.8,r*1.1,330*u,700,1); setFont(c,f.size,700); c.fillStyle=k.ink; c.textAlign='center'; c.textBaseline='middle'; if (f.lines.length>1) f.lines.forEach((l,z)=>c.fillText(l,W/2,cy+(z-(f.lines.length-1)/2)*f.size)); else c.fillText(s,W/2,cy+f.size*.04);
    teks(c,a.sub,L?W*.2:M,cy+r*1.12+70*u,L?W*.6:W-2*M,H*(L?.14:.2),(J?80:62)*u,{color:k.ink,weight:600,align:'center',lh:1.15},t-.7);
  } else if (a.tipe==='kutipan'){
    const e = pegas(jalan(t,.1,.8)), x = L?W*.14:M, w = W-2*x; c.save(); c.globalAlpha=e; setFont(c,420*u*e,700); c.fillStyle=k.sh; c.textAlign='left'; c.textBaseline='top'; c.fillText('“',x-14*u,H*(L?.08:.13)); c.restore();
    const y = H*(L?.3:.27), h = teks(c,a.judul,x,y,w,H*(L?.38:.42),(L?92:J?132:100)*u,{color:k.ink,lh:1.12,step:.11},t-.4); if (a.sub){ kotak(c,x,y+h+48*u,90*u*halus(jalan(t,1,1.6)),8*u,4,k.sh); teks(c,a.sub,x,y+h+80*u,w,H*.1,42*u,{color:k.ink,weight:500,lh:1.2},t-1.1); }
  } else { const tp = gy==='tipografi'; if (tp){ T.x = M*(L?1.2:1); T.w = W-2*T.x; T.y = H*(L?.2:.2); T.h = H*(L?.6:.58); } else medali(c,a.ikon,g.x,g.y,g.r,k,t,i,gy); const aj = a.tipe==='ajakan'&&a.sub, al = L||tp?'left':'center', hS = aj?120*u:a.sub?T.h*.36:0;
    const mj = (tp?(J?270:L?210:200):J?146:112)*u, h = teks(c,a.judul,T.x,T.y,T.w,T.h-hS-30*u,mj,{color:k.ink,align:al,lh:1.02},t-.35);
    if (aj){ const e = pegas(jalan(t,1.1,1.8)), nd = 1+.025*Math.sin(Math.max(0,t-1.8)*4), f = muat(c,a.sub,T.w-110*u,64*u,48*u,700,1.1), lw = Math.max(...f.lines.map(l=>c.measureText(l).width))+110*u, cx = L||tp?T.x+lw/2:W/2, cy = T.y+h+40*u+60*u;
      if (e>0){ c.save(); c.translate(cx,cy); c.scale(e*nd,e*nd); kotak(c,-lw/2,-58*u,lw,116*u,60*u,k.sh); setFont(c,f.size,700); c.fillStyle=k.on; c.textAlign='center'; c.textBaseline='middle'; f.lines.forEach((l,z)=>c.fillText(l,0,(z-(f.lines.length-1)/2)*f.size*1.1+2*u)); c.restore(); }
    } else teks(c,a.sub,T.x,T.y+h+30*u,T.w,hS,(J?56:46)*u,{color:k.ink,weight:500,align:al,lh:1.28,step:.035},t-.9); }
  if (gy==='sinematik'){ c.restore(); const bh = H*.05*halus(jalan(t,0,.7)); c.fillStyle = '#05080a'; c.fillRect(0,0,W,bh); c.fillRect(0,H-bh,W,bh); }
  if (p.logo!==false) logo(c,M,(L?56:H/W>1.5?130:62)*u,62*u,k.ink);
  if (p.takarir && a.narasi){ const kt = a.narasi.split(/\s+/).filter(Boolean), gr = []; for (let q=0;q<kt.length;q+=5) gr.push(kt.slice(q,q+5).join(' ')); if (gr.length>1&&gr[gr.length-1].length<8) { const z=gr.pop(); gr[gr.length-1]+=' '+z; }
    const pj = gr.reduce((x,y)=>x+y.length+3,0), dn = a.audio||d-1.2; let z = JEDA; for (const s of gr){ const dz = (s.length+3)/pj*dn; if (t>=z&&t<z+dz){ const f = muat(c,s,W*.8,60*u,44*u,600,1); setFont(c,f.size,600); const lw = Math.max(...f.lines.map(l=>c.measureText(l).width))+60*u, y = H*(L?.89:H/W>1.5?.855:.9);
      kotak(c,(W-lw)/2,y-42*u,lw,84*u,26*u,k.ink); c.fillStyle=k.bg; c.textAlign='center'; c.textBaseline='middle'; f.lines.forEach((l,q)=>c.fillText(l,W/2,y+2*u+q*f.size)); break; } z += dz; } }
  return g;
}
export function gambarVideo(c,p,waktu){
  const {w:W,h:H} = UKURAN[p.format], ls = lini(p); if (!ls.length) return; let i = ls.findIndex(b => waktu < b.s+b.d); if (i<0) i = ls.length-1; const b = ls[i], t = Math.min(waktu-b.s, b.d);
  const e = i ? jalan(t,0,.6) : 1; if (e<1){ const g = adegan(c,W,H,ls[i-1],i-1,ls[i-1].d+t,p); c.save(); c.beginPath(); c.arc(g.x,g.y,Math.hypot(W,H)*Math.pow(e,2.2)+1,0,7); c.clip(); adegan(c,W,H,b,i,t,p); c.restore(); }
  else adegan(c,W,H,b,i,t,p);
  c.globalAlpha = 1;
}
export {JEDA};
