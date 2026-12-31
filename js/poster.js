// Poster = latar + daftar lapisan. Lapisan paling akhir berada paling depan.
import {TEMA,UKURAN,muat,setFont,ikon,kotak,cover,logo,cincin,kelopak,warnaSah,clamp} from './draw.js';
import {ICONS} from './icons.js';
let n = 0; export const idBaru = () => 'l'+Date.now().toString(36)+(n++);
const L = (t,x,y,w,h,o={}) => ({id:idBaru(),t,x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h),...o});

export function gambarPoster(c,p,foto={}){
  const {w:W,h:H} = p; c.save(); c.fillStyle = p.bg; c.fillRect(0,0,W,H);
  c.beginPath(); c.rect(0,0,W,H); c.clip();
  for (const l of p.layers){ c.save(); c.globalAlpha = l.opacity ?? 1; const {x,y,w,h} = l;
    if (l.t==='kotak') kotak(c,x,y,w,h,l.r||0,l.color);
    else if (l.t==='lingkaran'){ c.beginPath(); c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7); c.fillStyle=l.color; c.fill(); }
    else if (l.t==='kelopak') kelopak(c,x+w/2,y+h/2,w/2,l.n||12,0,l.color);
    else if (l.t==='cincin') cincin(c,x+w/2,y+h/2,w/2,l.color,l.tebal||4);
    else if (l.t==='ikon') ikon(c,l.nama,x,y,Math.min(w,h),l.color,l.tebal||1.5);
    else if (l.t==='logo') logo(c,x,y,w,l.color);
    else if (l.t==='foto'){ const g=foto[l.foto]; if (g) cover(c,g,x,y,w,h,l.r||0); else { kotak(c,x,y,w,h,l.r||0,'#8aa4ab'); ikon(c,'image',x+w/2-50,y+h/2-50,100,'#ffffff'); } }
    else if (l.t==='teks' && l.text){ const f = muat(c,l.text,w,h,l.size,l.weight||700,l.lh||1.1,l.italic);
      setFont(c,f.size,l.weight||700,l.italic); c.fillStyle=l.color; c.textBaseline='middle'; c.textAlign=l.align||'left';
      const ax = l.align==='center'?x+w/2:l.align==='right'?x+w:x, y0 = l.v==='tengah'?y+(h-f.h)/2 : l.v==='bawah'?y+h-f.h : y;
      f.lines.forEach((s,i) => c.fillText(s,ax,y0+(i+.5)*f.size*f.lh)); }
    c.restore(); }
  c.restore();
}

const ukur = document.createElement('canvas').getContext('2d');
const tinggi = (t,w,h,s,wt,lh) => muat(ukur,t,w,h,s,wt,lh).h;

// isi: {label,judul,sub,poin[],info[],ajakan,ikon,tataletak}; info: maksimal 3 baris singkat (tanggal, tempat, kontak)
export function susunPoster(isi,format,tema,foto){
  const {w:W,h:H} = UKURAN[format], t = TEMA[tema], k = W>H ? .82 : H<1200 ? .86 : 1, M = 84*k, out = [];
  const info = (isi.info||[]).filter(Boolean).slice(0,3), layout = isi.tataletak || 'blok',
    poin = H<1200 && info.length ? [] : (isi.poin||[]).filter(Boolean).slice(0,3); // format pendek: utamakan judul dan info
  const infoIkon = s => /\b(wib|wita|wit|pukul|jam)\b/i.test(s)?'clock':/\d{4}|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|senin|selasa|rabu|kamis|jumat|sabtu|minggu/i.test(s)?'calendar':/\+?\d[\d -]{7,}/.test(s)?'phone':/\.(id|com|net|org)|http/i.test(s)?'globe':'map-pin';
  const kepala = (ink,x=M,w=W-2*M) => { out.push(L('logo',x,M,64*k,58*k,{color:ink}));
    if (isi.label) out.push(L('teks',x+90*k,M,w-90*k,58*k,{text:isi.label,size:30*k,weight:600,color:ink,v:'tengah'})); };
  const kaki = (x,w,ink,pil,diPil,dasar) => { // info ditumpuk dari bawah, lalu ajakan
    let y = dasar;
    if (isi.ajakan){ y -= 96*k; const s = 36*k, lw = Math.min(w, (ukur.font=`700 ${s}px "DM Sans"`, ukur.measureText(isi.ajakan).width)+110*k);
      out.push(L('kotak',x,y,lw,96*k,{r:60,color:pil}), L('teks',x+12*k,y,lw-24*k,96*k,{text:isi.ajakan,size:s,weight:700,color:diPil,align:'center',v:'tengah'})); y -= 34*k; }
    for (const s of [...info].reverse()){ y -= 56*k; out.push(L('ikon',x,y+6*k,42*k,42*k,{nama:infoIkon(s),color:ink}), L('teks',x+62*k,y,w-62*k,54*k,{text:s,size:34*k,weight:600,color:ink,v:'tengah'})); }
    return y - 36*k; };
  const daftar = (x,y,w,h,ink,acc,diAcc) => { if (!poin.length) return; const lebar = Math.min(92*k, h/poin.length);
    poin.forEach((s,i) => { const yy = y+i*lebar, d = 46*k; out.push(L('lingkaran',x,yy+(lebar-d)/2-6*k,d,d,{color:acc}), L('ikon',x+11*k,yy+(lebar-d)/2+5*k,24*k,24*k,{nama:'check',color:diAcc,tebal:3}),
      L('teks',x+68*k,yy-6*k,w-68*k,lebar,{text:s,size:34*k,weight:500,color:ink,v:'tengah',lh:1.15})); }); };
  const blokTeks = (x,y,w,h,maks,ink,align) => { // judul lalu sub, kembalikan y akhir
    const hs = isi.sub ? Math.min(h*.34, tinggi(isi.sub,w,h*.34,40*k,500,1.3)) : 0, ruang = h-hs-(hs?30*k:0), hj = tinggi(isi.judul,w,ruang,maks,700,1);
    out.push(L('teks',x,y,w,Math.ceil(hj)+2,{text:isi.judul,size:maks,weight:700,lh:1,color:ink,align}));
    if (hs) out.push(L('teks',x,y+hj+30*k,w,Math.ceil(hs)+2,{text:isi.sub,size:40*k,weight:500,lh:1.3,color:ink,align}));
    return y+hj+(hs?hs+30*k:0); };

  if (layout==='tengah'){
    const gelap = foto ? '#0b1a1e' : t.kuat, ink = foto ? '#ffffff' : t.diKuat;
    if (foto) out.push(L('foto',0,0,W,H,{foto}), L('kotak',0,0,W,H,{color:'#06181d',opacity:.66}));
    else { const R = Math.max(W,H); [1.25,.98,.72].forEach((q,i) => out.push(L('lingkaran',W/2-R*q/2,H*.36-R*q/2,R*q,R*q,{color:t.diKuat,opacity:.05+.02*i}))); }
    kepala(ink); const s = (H<1200?190:270), cy = H*.29;
    const medali = !foto && (!poin.length || H>1500);
    if (medali) out.push(L('kelopak',W/2-s*.72,cy-s*.72,s*1.44,s*1.44,{color:t.aksen,n:12}), L('ikon',W/2-s*.38,cy-s*.38,s*.76,s*.76,{nama:isi.ikon,color:t.diAksen}));
    const adaKaki = info.length||isi.ajakan, bh = adaKaki ? (info.length*56+(isi.ajakan?130:0)+90)*k : 0;
    if (bh) out.push(L('kotak',0,H-bh,W,bh,{color:t.bg}));
    const y0 = medali ? cy+s*.72+46*k : H*.17, ph = poin.length*74*k, yy = blokTeks(M,y0,W-2*M,H-bh-y0-50*k-(ph?ph+30*k:0),118*k,ink,'center');
    if (ph) daftar(W/2-300*k,yy+36*k,600*k+M*.6,ph,ink,t.aksen,t.diAksen);
    if (bh) kaki(M,W-2*M,t.tinta,t.kuat,t.diKuat,H-46*k);
    return {w:W,h:H,bg:gelap,layers:out};
  }
  if (layout==='majalah'){
    const landscape = W>H, pw = landscape?W*.46:W, ph = landscape?H:H*(poin.length&&H<1500?.27:.43), px = landscape?W-pw:0;
    if (foto) out.push(L('foto',px,0,pw,ph,{foto}));
    else { const r = Math.min(pw,ph), gx = !landscape&&poin.length&&H<1500 ? W*.24 : 0; out.push(L('kotak',px,0,pw,ph,{color:t.kuat}));
      out.push(L('kelopak',gx+px+pw/2-r*.36,ph*.54-r*.36,r*.72,r*.72,{color:t.aksen,n:14}), L('ikon',gx+px+pw/2-r*.19,ph*.54-r*.19,r*.38,r*.38,{nama:isi.ikon,color:t.diAksen})); }
    kepala(landscape?t.tinta:foto?'#ffffff':t.diKuat);
    const x=M, w=landscape?W-pw-2*M:W-2*M, y0=landscape?M+130*k:ph+56*k, dasar=kaki(x,w,t.tinta,t.kuat,t.diKuat,H-M*.8), ph2=poin.length*80*k;
    const yy = blokTeks(x,y0,w,dasar-y0-(ph2?ph2+30*k:0),112*k,t.tinta); if (ph2) daftar(x,yy+30*k,w,ph2,t.tinta,t.kuat,t.diKuat);
    return {w:W,h:H,bg:t.bg,layers:out};
  }
  // blok: judul besar di atas, bentuk raksasa keluar dari sudut kanan bawah
  const tall = H>1500, land = W>H, R = Math.min(W,H)*(tall?.74:land?.74:.54), cx = W-R*.42, cy = tall ? H-M-(info.length*56+(isi.ajakan?130:0))*k-R*.34 : H-R*.42;
  out.push(L('lingkaran',cx-R*.62,cy-R*.62,R*1.24,R*1.24,{color:t.lembut}));
  if (foto) out.push(L('foto',cx-R*.5,cy-R*.5,R,R,{foto,r:9999}));
  else out.push(L('kelopak',cx-R*.5,cy-R*.5,R,R,{color:t.kuat,n:12}), L('ikon',cx-R*.31,cy-R*.31,R*.52,R*.52,{nama:isi.ikon,color:t.diKuat,tebal:1.3}));
  kepala(t.tinta); const batas = cy-R*.5, wKaki = tall ? W-2*M : cx-R*.5-M-20, dasar = kaki(M,wKaki,t.tinta,t.aksen,t.diAksen,H-M);
  const y0 = M+130*k, ph = poin.length*84*k, wJ = land ? W*.56 : W-2*M, akhir = Math.min(dasar, land ? dasar : Math.max(batas+R*.1, y0+300*k)), yy = blokTeks(M,y0,wJ,akhir-y0-(ph?ph+20*k:0),148*k,t.tinta);
  if (ph) daftar(M,yy+30*k,W-2*M,ph,t.tinta,t.kuat,t.diKuat);
  return {w:W,h:H,bg:t.bg,layers:out};
}

// Hasil AI selalu diperiksa sebelum dipakai: jenis, angka, dan warna di luar aturan dibuang.
const JENIS = ['teks','kotak','lingkaran','kelopak','cincin','ikon','logo','foto'];
export function bersihkan(baru,lama){
  const angka = (v,d,a=-3000,b=4000) => Number.isFinite(+v) && v!==null && v!=='' ? clamp(+v,a,b) : d, asal = Object.fromEntries(lama.layers.map(l=>[l.id,l]));
  const pakai = new Set();
  const layers = (Array.isArray(baru.layers)?baru.layers:[]).slice(0,80).filter(l => l && JENIS.includes(l.t)).map(l => {
    const o = asal[l.id]||{}; let id = typeof l.id==='string'&&l.id&&!pakai.has(l.id) ? l.id : idBaru(); pakai.add(id);
    const r = {id,t:l.t,x:angka(l.x,o.x??0),y:angka(l.y,o.y??0),w:angka(l.w,o.w??300,4),h:angka(l.h,o.h??200,4),color:warnaSah(l.color)?l.color:o.color||'#17262b'};
    if (l.opacity!=null) r.opacity = angka(l.opacity,1,0,1); if (l.r!=null) r.r = angka(l.r,0,0,9999); if (l.n!=null) r.n = angka(l.n,12,3,40); if (l.tebal!=null) r.tebal = angka(l.tebal,1.5,.4,60);
    if (l.t==='teks') Object.assign(r,{text:String(l.text??o.text??'').slice(0,600),size:angka(l.size,o.size??60,12,600),weight:[200,500,600,700].includes(+l.weight)?+l.weight:o.weight||700,italic:!!l.italic,align:['left','center','right'].includes(l.align)?l.align:'left',v:['tengah','bawah'].includes(l.v)?l.v:undefined,lh:angka(l.lh,o.lh??1.1,.8,2.2)});
    if (l.t==='ikon') r.nama = ICONS[l.nama]?l.nama:'sparkles'; if (l.t==='foto') r.foto = l.foto||o.foto;
    return r; });
  if (!layers.length) throw Error('Hasil edit kosong');
  return {...lama,bg:warnaSah(baru.bg)?baru.bg:lama.bg,layers};
}
