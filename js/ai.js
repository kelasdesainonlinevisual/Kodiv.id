// Pintu ke AI. Di claude.ai memakai Claude lewat halaman; di hosting sendiri lewat server KODIV. Tanpa keduanya, buatLokal() menyusun draf.
import {ICONS} from './icons.js';
import {PROMPT,TIPE,urai} from './prompt.js';
let sample = null, bisaGambar = false;
export const siapAI = (async () => { try{ sample = await window.claude?.use?.('sample') || null; bisaGambar = !!(sample && (await sample.limits()).images); }catch{ /* tanpa AI */ } return !!sample; })();
export const adaAI = () => !!sample || !!window.KODIV?.config.ai;
const PESAN = {not_granted:'AI belum diizinkan di halaman ini.',rate_limited:'AI sedang sibuk. Tunggu sebentar lalu coba lagi.'};
async function tanya(jenis,data,{foto,signal}={}){
  if (window.KODIV) return window.KODIV.ai(jenis,data,{foto,signal});
  if (!sample) throw Object.assign(Error('AI tidak tersedia'),{code:'none'});
  const o = {cache:false}; if (signal) o.signal = signal; if (foto && bisaGambar) o.images = [foto]; let r;
  try{ r = await sample(PROMPT[jenis](data),o); }catch(e){ throw Object.assign(Error(PESAN[e.code]||'AI gagal menjawab. Coba lagi.'),{code:e.code}); }
  return urai(r.text);
}
export const buatSemua = (perintah,o) => tanya('semua',{perintah,format:o.format,tema:o.tema,adaFoto:!!o.foto},o);
export const buatVideo = (perintah,o) => tanya('videoBaru',{perintah,gaya:o.gaya,durasi:o.durasi,format:o.format,tema:o.tema},o);
export const ubahPoster = (perintah,p) => tanya('poster',{perintah,p});
export const ubahVideo = (perintah,p) => tanya('video',{perintah,tema:p.tema,adegan:p.scenes.map(({id,audio,...a})=>a)});
export const ubahNaskah = (perintah,teks,caption) => tanya('naskah',{perintah,teks,caption});

const potong = (s,n) => { const k = s.trim().split(/\s+/); return k.length>n ? k.slice(0,n).join(' ') : s.trim(); };
const besar = s => s ? s[0].toUpperCase()+s.slice(1) : s;
export function rapikanAdegan(a){ return (Array.isArray(a)?a:[]).slice(0,14).map(x => ({id:'s'+Math.random().toString(36).slice(2,9),tipe:TIPE[x.tipe]?x.tipe:'judul',judul:String(x.judul||'').slice(0,200),sub:String(x.sub||'').slice(0,200),poin:(Array.isArray(x.poin)?x.poin:[]).map(s=>String(s).slice(0,120)).slice(0,5),ikon:ICONS[x.ikon]?x.ikon:'sparkles',narasi:String(x.narasi||'').slice(0,900)})); }

export function buatLokal(perintah,o){
  const bersih = perintah.trim().replace(/^(tolong\s+)?(buat(kan)?|bikin(kan)?|desain(kan)?)\s+(saya\s+)?((poster|video|motion graphic|konten|promosi|pengumuman|undangan|voice over|dan)[\s,]+)*(tentang|untuk|menjelaskan)?\s*/i,'') || perintah;
  const info = []; const ambil = re => { const m = bersih.match(re); if (m && info.length<3) info.push(besar(m[0].trim())); };
  ambil(/(senin|selasa|rabu|kamis|jumat|sabtu|minggu)?,?\s*\d{1,2}\s(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)(\s\d{4})?/i);
  ambil(/(pukul\s|jam\s)?\d{1,2}[.:]\d{2}\s?(wib|wita|wit)?/i); ambil(/\bdi\s(masjid|aula|gedung|jalan|jl\.?|zoom|kafe|toko)[^,.;]*/i); ambil(/(08|\+62)[\d -]{8,}/);
  const bagian = bersih.replace(new RegExp(info.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')||'$^','gi'),'').split(/[;,\n]+|\.(?=\s|$)/).map(s=>s.trim()).filter(s=>s.length>2), judul = besar(potong(bagian[0]||bersih,8)), poin = bagian.slice(1,4).map(s=>besar(potong(s,6)));
  const adegan = [{tipe:'judul',judul,sub:poin[0]||'',ikon:'sparkles',narasi:besar(bagian[0]||bersih)+'.'}];
  if (poin.length>1) adegan.push({tipe:'poin',judul:'Yang perlu diketahui',poin,narasi:bagian.slice(1,4).map(besar).join('. ')+'.'});
  if (info.length) adegan.push({tipe:'poin',judul:'Catat waktunya',poin:info,narasi:'Catat ya. '+info.join('. ')+'.'});
  adegan.push({tipe:'ajakan',judul:'Yuk, mulai sekarang',sub:'Info selengkapnya',ikon:'arrow-right',narasi:'Simpan informasi ini dan bagikan kepada yang membutuhkan.'});
  return {nama:potong(judul,5),tema:o.tema==='auto'?'samudra':o.tema,emosi:'netral',poster:{judul,sub:poin.length?poin.join('. ')+'.':'',poin:[],info,ajakan:'Info selengkapnya',ikon:'megaphone',tataletak:'blok'},adegan,caption:besar(bersih)};
}
