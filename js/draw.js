// Alat gambar bersama untuk poster dan motion graphic.
import {ICONS} from './icons.js';
export const FONT = '"DM Sans", system-ui, sans-serif';

export const TEMA = {
  samudra:{nama:'Samudra', bg:'#f2fbfc', tinta:'#0b2f38', kuat:'#07566a', diKuat:'#ffffff', lembut:'#bfecf0', aksen:'#2eabbe', diAksen:'#04262e'},
  malam:  {nama:'Malam',   bg:'#0b2229', tinta:'#eefbfc', kuat:'#8ddce5', diKuat:'#07303b', lembut:'#123a45', aksen:'#ffd166', diAksen:'#2b2205'},
  fajar:  {nama:'Fajar',   bg:'#fff4ee', tinta:'#4a1526', kuat:'#e2493f', diKuat:'#ffffff', lembut:'#ffd3c2', aksen:'#ffb52e', diAksen:'#4a1526'},
  zaitun: {nama:'Zaitun',  bg:'#f7f8ee', tinta:'#24361f', kuat:'#3c5f34', diKuat:'#ffffff', lembut:'#d9e4bd', aksen:'#e8a93a', diAksen:'#24361f'},
  madu:   {nama:'Madu',    bg:'#ffc93c', tinta:'#2a2013', kuat:'#2a2013', diKuat:'#ffd766', lembut:'#ffe59e', aksen:'#ffffff', diAksen:'#2a2013'},
  beri:   {nama:'Beri',    bg:'#fdf1f7', tinta:'#4b0f39', kuat:'#8f1d5e', diKuat:'#ffffff', lembut:'#f7c6de', aksen:'#ff8fa8', diAksen:'#4b0f39'},
};
export const UKURAN = {
  '9:16':{nama:'Story / Reels', w:1080,h:1920}, '4:5':{nama:'Feed', w:1080,h:1350},
  '1:1':{nama:'Persegi', w:1080,h:1080}, '16:9':{nama:'YouTube', w:1920,h:1080},
};
export const clamp = (v,a=0,b=1) => Math.min(b, Math.max(a, v));
export const jalan = (t,a,b) => clamp((t-a)/(b-a));
export const halus = p => 1-Math.pow(1-p,3);
export const pegas = p => p<=0?0:p>=1?1: 1+2.4*Math.pow(p-1,3)+1.4*Math.pow(p-1,2);

export const mark = new Image();
export const siapGambar = Promise.all([
  new Promise(r => { mark.onload = mark.onerror = r; mark.src = new URL('../img/mark.png', import.meta.url).href; }),
  ...['200 20px','italic 200 20px','500 20px','600 20px','italic 600 20px','700 20px'].map(f => document.fonts.load(f+' "DM Sans"').catch(()=>{})),
]);
const cap = document.createElement('canvas');
export function logo(c,x,y,w,warna){
  if (!mark.naturalWidth) return; const h = w*mark.height/mark.width;
  cap.width = Math.ceil(w); cap.height = Math.ceil(h); const k = cap.getContext('2d');
  k.drawImage(mark,0,0,cap.width,cap.height); k.globalCompositeOperation='source-in'; k.fillStyle=warna; k.fillRect(0,0,cap.width,cap.height);
  c.drawImage(cap,x,y,w,h);
}
export const font = (size,weight=700,italic=false) => `${italic?'italic ':''}${weight} ${size}px ${FONT}`;
const spasi = (s,w) => (w>=600 ? -.035 : -.015)*s;
export function setFont(c,size,weight,italic){ c.font = font(size,weight,italic); if ('letterSpacing' in c) c.letterSpacing = spasi(size,weight)+'px'; }

export function baris(c,text,w){
  const out = [];
  for (const par of String(text).split('\n')){ let l = '';
    for (const kata of par.split(/\s+/).filter(Boolean)){ const n = l ? l+' '+kata : kata;
      if (l && c.measureText(n).width > w){ out.push(l); l = kata; } else l = n; }
    out.push(l); }
  return out;
}
// Mengecilkan huruf sampai teks muat di kotaknya.
export function muat(c,text,w,h,max,weight=700,lh=1.1,italic=false,min=14){
  let s = max, ls;
  for (;;){ setFont(c,s,weight,italic); ls = baris(c,text,w);
    const lebar = Math.max(...ls.map(l => c.measureText(l).width));
    if ((ls.length*s*lh <= h+1 && lebar <= w+1) || s <= min) return {size:s, lines:ls, h:ls.length*s*lh, lh};
    s = Math.max(min, Math.floor(s*.95)); }
}
const P = {};
export function ikon(c,nama,x,y,s,warna,tebal=1.7,p=1){
  const d = ICONS[nama] || ICONS.sparkles; const path = P[nama] ||= new Path2D(d);
  c.save(); c.translate(x,y); c.scale(s/24,s/24); c.strokeStyle=warna; c.lineWidth=tebal; c.lineCap=c.lineJoin='round';
  if (p<1){ if (p<=0){ c.restore(); return; } c.setLineDash([p*70,200]); }
  c.stroke(path); c.restore();
}
export function kotak(c,x,y,w,h,r,fill){ c.beginPath(); c.roundRect(x,y,w,h,Math.min(r,w/2,h/2)); c.fillStyle=fill; c.fill(); }
export function bulat(c,x,y,r,fill){ if (r<=0) return; c.beginPath(); c.arc(x,y,r,0,7); c.fillStyle=fill; c.fill(); }
export function cincin(c,x,y,r,warna,lebar,dash,geser=0){ c.save(); c.beginPath(); c.arc(x,y,Math.max(0,r),0,7); c.strokeStyle=warna; c.lineWidth=lebar; if (dash){c.setLineDash(dash);c.lineDashOffset=geser;} c.stroke(); c.restore(); }
// Bentuk bunga dengan n kelopak, dipakai sebagai medali ikon.
export function kelopak(c,x,y,r,n,rot,fill,dalam=.09){
  c.beginPath(); for (let i=0;i<=180;i++){ const a=i/180*Math.PI*2, q=r*(1-dalam+dalam*Math.cos(a*n)); c.lineTo(x+Math.cos(a+rot)*q, y+Math.sin(a+rot)*q); }
  c.closePath(); c.fillStyle=fill; c.fill();
}
export function cover(c,img,x,y,w,h,r=0){
  const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height, k=Math.max(w/iw,h/ih), sw=w/k, sh=h/k;
  c.save(); c.beginPath(); c.roundRect(x,y,w,h,Math.min(r,w/2,h/2)); c.clip(); c.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h); c.restore();
}
export const warnaSah = v => typeof v==='string' && /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v);
