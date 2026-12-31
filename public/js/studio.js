// AI Studio: satu perintah menjadi poster, motion graphic, dan suara. Semua hasil tetap bisa disunting.
import {$,esc,svg,jam,slug,pilihan} from './ui.js';
import {TEMA,UKURAN,siapGambar,muat} from './draw.js';
import {susunPoster,gambarPoster,bersihkan,idBaru} from './poster.js';
import {gambarVideo,lini,total,TIPE,GAYA} from './motion.js';
import * as AI from './ai.js';
import * as M from './media.js';
import {ICONS} from './icons.js';
import {simpanProyek,taruhFoto,ambilFoto,catatAktivitas} from './data.js';

export const CONTOH = ['Kelas desain poster gratis pakai HP, Sabtu 9 Januari 2027 pukul 16.00 WIB lewat Zoom','Tiga kesalahan desain yang membuat poster sulit dibaca','Diskon 30% kue kering rumahan sampai akhir pekan','Pentingnya menjaga lisan dalam kehidupan sehari-hari','Kedai kopi baru buka di Makassar, buka setiap hari pukul 08.00 WITA'];
const uid = () => 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const CHIP = {'Logo intro':'Pembuka singkat untuk memperkenalkan kodiv.id, tempat belajar desain dan editing','Kinetic typography':'Tipografi bergerak untuk judul promosi kelas desain, kalimat pendek dan berirama','Promo produk':'Promosi produk digital: sebutkan masalah pembeli, tiga manfaat, lalu ajakan membeli'};
const awalSuara = {tokoh:'M1',emosi:'netral',cepat:1,bahasa:'id'};
let P, tab = 'semua', foto = {}, pilih = null, urung = [], ulang = [], tSimpan, sibuk = false, batalkan = null, fotoLampir = null, hasilSuara = null;
const pemV = new M.Pemutar((t,m) => { gambarV(t); if (!m) ikonPutar(); }), pemS = new M.Pemutar((t,m) => { gelombang(t); if (!m) ikonS(); });

export function proyekKosong(){
  const isi = {label:'Contoh karya',judul:'Poster terbaca dalam tiga detik',sub:'Satu pesan utama, kontras yang jelas, dan ruang kosong yang cukup.',poin:[],info:[],ajakan:'Mulai belajar',ikon:'eye',tataletak:'blok'};
  return {id:uid(),nama:'Contoh: Poster terbaca',format:'4:5',vformat:'9:16',gaya:'minimalis',durasi:0,tema:'samudra',suara:{...awalSuara},isi,poster:susunPoster(isi,'4:5','samudra'),takarir:true,logo:true,caption:'',naskah:'',contoh:true,scenes:AI.rapikanAdegan([
    {tipe:'judul',judul:'Postermu dilewati begitu saja?',sub:'Mungkin sulit dibaca',ikon:'eye',narasi:'Postermu sering dilewati begitu saja? Bisa jadi masalahnya bukan pada idemu, melainkan pada keterbacaannya.'},
    {tipe:'poin',judul:'Periksa tiga hal',poin:['Satu pesan utama','Kontras yang jelas','Ruang kosong cukup'],narasi:'Periksa tiga hal ini. Satu pesan utama, kontras yang jelas, dan ruang kosong yang cukup.'},
    {tipe:'banding',judul:'Ubah sedikit saja',poin:['Lima warna sama kuat','Satu warna memimpin'],narasi:'Daripada memakai lima warna yang sama kuat, biarkan satu warna memimpin dan yang lain mendukung.'},
    {tipe:'ajakan',judul:'Belajar dasarnya sekarang',sub:'Gratis di kodiv.id',ikon:'graduation-cap',narasi:'Ingin memahami dasarnya? Mulai belajar sekarang, langkah demi langkah.'}])};
}
const vp = () => ({format:P.vformat,tema:P.tema,scenes:P.scenes,suara:P.suara,takarir:P.takarir,logo:P.logo,rekaman:P.rekaman,gaya:P.gaya,durasi:P.durasi});
const bersih = () => { const {rekaman,...p} = P; return {...p,scenes:P.scenes.map(({audio,...s})=>s)}; };
export const keadaan = () => P ? {p:bersih(),tab} : null;
function ubahan(){ P.contoh = false; clearTimeout(tSimpan); $('statusSimpan').textContent = 'Menyimpan…'; tSimpan = setTimeout(async () => { const p = P, s = await simpanProyek(bersih()); if (p===P) $('statusSimpan').textContent = s; },900); }
const galat = s => { $('galat').hidden = !s; $('galat').textContent = s||''; if (s) $('galat').scrollIntoView({block:'nearest',behavior:'smooth'}); };
const catat = s => { $('catatan').textContent = s||''; };

/* ---------- Poster ---------- */
let ctxP, rafP;
export function gambarP(){ cancelAnimationFrame(rafP); rafP = requestAnimationFrame(() => { const c = $('posterKanvas'), p = P.poster; if (c.width!==p.w||c.height!==p.h){ c.width = p.w; c.height = p.h; } ctxP ||= c.getContext('2d'); gambarPoster(ctxP,p,foto); seleksi(); }); }
const lapis = () => P.poster.layers.find(l => l.id===pilih);
function seleksi(){ const l = lapis(), s = $('seleksi'); s.hidden = !l; $('posterWadah').style.touchAction = l?'none':'pan-y'; if (!l) return; const {w,h} = P.poster; Object.assign(s.style,{left:l.x/w*100+'%',top:l.y/h*100+'%',width:l.w/w*100+'%',height:l.h/h*100+'%'}); }
const salinan = () => JSON.stringify({poster:P.poster,isi:P.isi,format:P.format,tema:P.tema});
function rekam(){ urung.push(salinan()); if (urung.length>60) urung.shift(); ulang = []; tombolUrung(); }
function tombolUrung(){ $('urung').disabled = !urung.length; $('ulang').disabled = !ulang.length; }
function pulih(dari,ke){ if (!dari.length) return; ke.push(salinan()); Object.assign(P,JSON.parse(dari.pop())); pilih = null; tombolUrung(); inspektur(); kendaliPoster(); gambarP(); ubahan(); }
function susunUlang(){ P.poster = susunPoster(P.isi,P.format,P.tema,P.isi.foto); pilih = null; inspektur(); kendaliPoster(); gambarP(); ubahan(); }
function kendaliPoster(){ $('p-format').value = P.format; $('p-letak').value = P.isi.tataletak; document.querySelectorAll('#p-tema button').forEach(b => b.setAttribute('aria-pressed',b.dataset.k===P.tema)); $('v-tema').value = P.tema; }
function titik(e){ const r = $('posterKanvas').getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*P.poster.w,y:(e.clientY-r.top)/r.height*P.poster.h}; }
function inspektur(){
  const l = lapis(), el = $('inspektur'); if (!l){ el.innerHTML = '<p class="kecil">Ketuk elemen di poster untuk mengubah isi, warna, ukuran, dan posisinya. Atau tulis perintah di atas.</p>'; return; }
  const NAMA = {teks:'Teks',kotak:'Kotak',lingkaran:'Lingkaran',kelopak:'Kelopak',cincin:'Cincin',ikon:'Ikon',logo:'Logo kodiv.id',foto:'Foto'};
  el.innerHTML = `<b>${NAMA[l.t]}</b>`+(l.t==='teks'?`<textarea id="i-text" rows="3" aria-label="Isi teks">${esc(l.text)}</textarea><div class="brs"><select id="i-weight" aria-label="Ketebalan"><option value="200">Tipis</option><option value="500">Sedang</option><option value="600">Semi tebal</option><option value="700">Tebal</option></select><input type="number" id="i-size" min="12" max="600" aria-label="Ukuran huruf" value="${Math.round(l.size)}"><button type="button" class="ik" id="i-align" aria-label="Ganti perataan">${svg('align-left')}</button></div>`:'')
   +(l.t==='ikon'?`<select id="i-nama" class="brs" aria-label="Jenis ikon" style="min-height:44px;border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:0 10px">${Object.keys(ICONS).map(n=>`<option${n===l.nama?' selected':''}>${n}</option>`).join('')}</select>`:'')
   +`<div class="brs">${l.t==='foto'?'':`<input type="color" id="i-color" aria-label="Warna" value="${l.color.slice(0,7)}">`}<button type="button" class="ik" data-a="naik" aria-label="Majukan">${svg('chevron-up')}</button><button type="button" class="ik" data-a="turun" aria-label="Mundurkan">${svg('chevron-down')}</button><button type="button" class="ik" data-a="gandakan" aria-label="Gandakan">${svg('copy')}</button><button type="button" class="ik" data-a="hapus" aria-label="Hapus">${svg('trash-2')}</button></div>`;
  if (l.t==='teks') $('i-weight').value = l.weight||700;
  const ganti = (id,ev,f) => $(id)?.addEventListener(ev,e => { if (!e.target.dataset.r){ rekam(); e.target.dataset.r = 1; } f(e.target.value); gambarP(); ubahan(); });
  ganti('i-text','input',v => { const u = document.createElement('canvas').getContext('2d'); l.text = v; const t = muat(u,v,l.w,1e5,l.size,l.weight,l.lh||1.1,l.italic); if (t.h>l.h && !l.v) l.h = Math.ceil(t.h)+2; });
  ganti('i-weight','change',v => l.weight = +v); ganti('i-size','input',v => { const n = +v; if (n>=12){ l.h = Math.round(l.h*n/l.size); l.size = n; } }); ganti('i-color','input',v => l.color = v); ganti('i-nama','change',v => l.nama = v);
  $('i-align')?.addEventListener('click',() => { rekam(); l.align = {left:'center',center:'right',right:'left'}[l.align||'left']; gambarP(); ubahan(); });
}
function aksiLapis(a){ const L = P.poster.layers, i = L.findIndex(l=>l.id===pilih); if (i<0) return; rekam();
  if (a==='hapus'){ L.splice(i,1); pilih = null; } if (a==='gandakan'){ const n = {...L[i],id:idBaru(),x:L[i].x+30,y:L[i].y+30}; L.push(n); pilih = n.id; }
  if (a==='naik'&&i<L.length-1) [L[i],L[i+1]] = [L[i+1],L[i]]; if (a==='turun'&&i>0) [L[i],L[i-1]] = [L[i-1],L[i]]; inspektur(); gambarP(); ubahan(); }
function tambah(l){ rekam(); const {w,h} = P.poster, n = {id:idBaru(),x:Math.round(w*.2),y:Math.round(h*.35),w:Math.round(w*.6),h:Math.round(w*.3),color:TEMA[P.tema].kuat,...l}; P.poster.layers.push(n); pilih = n.id; inspektur(); gambarP(); ubahan(); }
async function kecilkan(file,maks=1600){ const b = await createImageBitmap(file), k = Math.min(1,maks/Math.max(b.width,b.height)), c = document.createElement('canvas'); c.width = b.width*k; c.height = b.height*k; c.getContext('2d').drawImage(b,0,0,c.width,c.height); const png = file.type==='image/png'; return {img:c,blob:await new Promise(r => c.toBlob(r,png?'image/png':'image/jpeg',.86))}; }
async function daftarFoto(file,maks){ let f; try{ f = await kecilkan(file,maks); }catch{ throw Error('Foto tidak bisa dibaca. Pakai JPG, PNG, atau WebP.'); } const id = 'f'+uid(); foto[id] = f.img; taruhFoto(id,f.blob); return {id,...f}; }
async function muatFoto(p){ for (const l of p.poster.layers) if (l.t==='foto'&&l.foto&&!foto[l.foto]){ const b = await ambilFoto(l.foto); if (b) try{ foto[l.foto] = await createImageBitmap(b); }catch{} } }

/* ---------- Video ---------- */
let ctxV;
function gambarV(t){ const c = $('videoKanvas'), u = UKURAN[P.vformat], n = total(vp()); if (c.width!==u.w||c.height!==u.h){ c.width = u.w; c.height = u.h; } ctxV ||= c.getContext('2d',{alpha:false}); gambarVideo(ctxV,vp(),t); $('garis').value = n?t/n*1000:0; $('waktu').textContent = jam(t)+' / '+jam(n);
  const ls = lini(vp()), i = ls.findIndex(b => t<b.s+b.d); document.querySelectorAll('.adg').forEach((e,k) => e.classList.toggle('aktif',k===(i<0?ls.length-1:i))); }
const segarV = () => { pemV.pos = Math.min(pemV.pos,total(vp())); if (tab==='video') gambarV(pemV.pos||1.8); statusV(); };
function ikonPutar(){ $('putar').innerHTML = svg(pemV.main?'pause':'play'); $('putar').setAttribute('aria-label',pemV.main?'Jeda':'Putar'); }
const berNarasi = () => P.scenes.filter(s => s.narasi.trim());
function cocokkan(){ for (const s of P.scenes){ const v = s.narasi.trim() && M.punyaSuara(s.narasi,P.suara); s.audio = v ? v.pcm.length/v.sr : 0; } }
function statusV(){ cocokkan(); const n = berNarasi(), ada = n.filter(s=>s.audio).length, t = M.TOKOH[M.tokohSah(P.suara.tokoh)].nama; $('v-suara').textContent = P.rekaman?'Kembali ke suara AI':ada===n.length&&n.length?'Suara narasi sudah siap':ada?'Perbarui suara narasi':'Buat suara narasi'; $('v-suara').disabled = !P.rekaman&&(!n.length||ada===n.length);
  $('v-status').textContent = P.rekaman?'Memakai rekaman '+P.rekaman.nama+' ('+jam(P.rekaman.detik)+'). Durasi adegan mengikuti rekaman.':`Suara ${t}, gaya ${M.EMOSI[P.suara.emosi].nama.toLowerCase()}. Ganti di tab Text to Voice.`; $('infoVideo').textContent = `${GAYA[P.gaya||'minimalis']}, rasio ${P.vformat}, ${jam(total(vp()))} menit`; }
async function suaraVideo(maju){ const n = berNarasi(); for (let i=0;i<n.length;i++){ await M.ucapkan(n[i].narasi,P.suara,(v,s)=>maju?.((i+v)/n.length,s.startsWith('Menyiapkan')?s:`Membuat suara adegan ${i+1} dari ${n.length}`)); } cocokkan(); }
let buka = 0;
function daftarAdegan(){ const el = $('adegan'); el.innerHTML = P.scenes.map((s,i) => `<details class="adg" data-i="${i}"${i===buka?' open':''}><summary><span>${i+1}</span><b>${esc(s.judul||TIPE[s.tipe])}</b><small>${TIPE[s.tipe]}</small></summary><div class="isi">
   <div class="brs"><select data-f="tipe" aria-label="Jenis adegan">${Object.entries(TIPE).map(([k,n])=>`<option value="${k}"${k===s.tipe?' selected':''}>${n}</option>`).join('')}</select>${['judul','ajakan'].includes(s.tipe)?`<select data-f="ikon" aria-label="Ikon">${Object.keys(ICONS).map(n=>`<option${n===s.ikon?' selected':''}>${n}</option>`).join('')}</select>`:''}</div>
   <label>${s.tipe==='angka'?'Angka':s.tipe==='kutipan'?'Kalimat':'Judul'}<input data-f="judul" value="${esc(s.judul)}"></label>
   ${['poin','banding'].includes(s.tipe)?`<label>${s.tipe==='banding'?'Baris 1 keliru, baris 2 benar':'Poin, satu per baris'}<textarea data-f="poin" rows="3">${esc(s.poin.join('\n'))}</textarea></label>`:`<label>${s.tipe==='ajakan'?'Tulisan tombol':'Keterangan'}<input data-f="sub" value="${esc(s.sub)}"></label>`}
   <label>Narasi<textarea data-f="narasi" rows="3">${esc(s.narasi)}</textarea></label>
   <div class="brs"><button type="button" class="ik" data-a="naik" aria-label="Naikkan adegan"${i?'':' disabled'}>${svg('chevron-up')}</button><button type="button" class="ik" data-a="turun" aria-label="Turunkan adegan"${i<P.scenes.length-1?'':' disabled'}>${svg('chevron-down')}</button><button type="button" class="ik" data-a="gandakan" aria-label="Gandakan adegan">${svg('copy')}</button><button type="button" class="ik" data-a="hapus" aria-label="Hapus adegan"${P.scenes.length>1?'':' disabled'}>${svg('trash-2')}</button></div></div></details>`).join(''); }
function keAdegan(i){ pemV.henti(); ikonPutar(); const b = lini(vp())[i]; if (b){ pemV.pos = b.s+Math.min(b.d*.75,b.d-.2); gambarV(pemV.pos); } }

/* ---------- Suara ---------- */
function gelombang(t=0){ const c = $('gelombang'), d = Math.min(2,devicePixelRatio||1), W = c.clientWidth*d, H = 120*d; if (!W) return; if (c.width!==W||c.height!==H){ c.width = W; c.height = H; } const x = c.getContext('2d'), n = Math.floor(W/(7*d)), h = hasilSuara, dur = h?h.pcm.length/h.sr:0, s = h?Math.floor(h.pcm.length/n):0, st = getComputedStyle(c); x.clearRect(0,0,W,H);
  for (let i=0;i<n;i++){ let m = 0; if (h) for (let j=i*s;j<(i+1)*s;j+=Math.max(1,s>>6)) m = Math.max(m,Math.abs(h.pcm[j])); else m = .12+.1*Math.abs(Math.sin(i*.55)); const y = Math.max(4*d,m*H*.92); x.fillStyle = st.getPropertyValue(h&&i/n<t/dur?'--deep':'--aqua'); x.beginPath(); x.roundRect(i*7*d,(H-y)/2,4*d,y,2*d); x.fill(); }
  $('s-waktu').textContent = h?jam(t)+' / '+jam(dur):'0:00'; $('s-track').firstChild.style.width = h?t/dur*100+'%':0; for (const b of ['s-putar','unduhWav','unduhMp3','keVideo']) $(b).disabled = !h;
  $('audioJudul').textContent = h?M.TOKOH[M.tokohSah(P.suara.tokoh)].nama:'Voice over-mu tampil di sini'; $('audioKet').textContent = h?`${M.BAHASA[P.suara.bahasa||'id']}, ${M.EMOSI[P.suara.emosi].nama.toLowerCase()}`:'Tulis naskah lalu tekan Buat voice over.'; }
const ikonS = () => { $('s-putar').innerHTML = svg(pemS.main?'pause':'play'); };
function kendaliSuara(){ const k = M.tokohSah(P.suara.tokoh); P.suara.tokoh = k; $('s-tokoh').innerHTML = Object.entries(M.TOKOH).map(([i,t])=>`<button type="button" data-k="${i}" aria-pressed="${i===k}">${t.nama}<small>${t.ket}</small></button>`).join(''); $('s-emosi').value = P.suara.emosi; $('s-bahasa').value = P.suara.bahasa||'id'; $('s-cepat').value = P.suara.cepat; $('s-cepatNilai').textContent = (+P.suara.cepat).toLocaleString('id-ID')+'×'; $('o-tokoh').value = k; $('naskah').dir = P.suara.bahasa==='ar'?'rtl':'ltr';
  const m = M.mesinAktif(); $('mesinWadah').hidden = m==='server'; $('s-mesin').value = m; $('mesinKet').textContent = m==='server'?'Suara dibuat oleh VoiceStudio di server.':m==='hd'?`Paling alami, dibuat di perangkatmu. Pemakaian pertama mengunduh sekitar ${M.MESIN.hd.mb} MB, sebaiknya lewat Wi-Fi.`:`Unduhan pertama ${M.MESIN.ringan.mb} MB. Hanya bahasa Indonesia, suaranya lebih sederhana.`; hitung(); }
function hitung(){ const n = $('naskah').value.trim().split(/\s+/).filter(Boolean).length; $('hitung').textContent = n+' kata'+(n?', sekitar '+jam(Math.max(1,n/2.3/P.suara.cepat)):''); }
function proses(id,v,s){ const el = $(id); el.hidden = v==null; if (v!=null){ el.querySelector('i').style.width = v*100+'%'; el.querySelector('span').textContent = s; } }

/* ---------- Satu perintah ---------- */
const jalan = (v,s) => { $('proses').hidden = v==null; if (v!=null){ $('prosesBar').style.width = v*100+'%'; $('prosesTeks').textContent = s; } };
async function buat(){
  const perintah = $('perintah').value.trim(); if (sibuk) return; if (!perintah){ galat('Tulis dulu perintahnya, atau pilih salah satu contoh di bawah.'); $('perintah').focus(); return; }
  const mau = {poster:$('h-poster').checked,video:$('h-video').checked,suara:$('h-suara').checked}; if (!mau.poster&&!mau.video&&!mau.suara){ galat('Pilih minimal satu hasil.'); return; }
  galat(''); sibuk = true; $('buat').disabled = true; const ac = new AbortController(); let batal = false; batalkan = () => { batal = true; ac.abort(); M.batalkanSuara(); }; const cek = () => { if (batal) throw Object.assign(Error('Dibatalkan.'),{code:'batal'}); };
  const format = $('o-format').value, tema = $('o-tema').value; let v = .06; jalan(v,'Merancang konsep dan naskah'); const det = setInterval(()=>{ v += (.55-v)*.05; jalan(v,'Merancang konsep dan naskah'); },500);
  try{ await AI.siapAI; let r, lokal = false; const o = {format:UKURAN[format].nama+' '+format,tema,foto:fotoLampir?.blob,signal:ac.signal};
    try{ r = await AI.buatSemua(perintah,o); }catch(e){ cek(); if (['none','not_granted'].includes(e.code)){ r = AI.buatLokal(perintah,{tema}); lokal = true; } else throw e; } finally{ clearInterval(det); }
    cek(); const isi = {...r.poster,poin:[].concat(r.poster?.poin||[]).map(String),info:[].concat(r.poster?.info||[]).map(String)}; for (const k of ['label','judul','sub','ajakan']) isi[k] = String(isi[k]||''); isi.judul ||= String(r.nama||perintah); if (!ICONS[isi.ikon]) isi.ikon = 'sparkles'; if (!['blok','tengah','majalah'].includes(isi.tataletak)) isi.tataletak = 'blok'; if (fotoLampir) isi.foto = fotoLampir.id;
    const t = TEMA[tema]?tema:TEMA[r.tema]?r.tema:'samudra'; pemV.henti(); pemS.henti();
    const scenes = AI.rapikanAdegan(r.adegan); if (!scenes.length) throw Error('Jawaban AI belum lengkap. Coba kirim lagi.');
    P = {id:uid(),nama:String(r.nama||isi.judul).slice(0,80),perintah,format,vformat:format==='4:5'?'9:16':format,tema:t,isi,poster:susunPoster(isi,format,t,isi.foto),gaya:'minimalis',durasi:0,scenes,suara:{...awalSuara,tokoh:$('o-tokoh').value,emosi:M.EMOSI[r.emosi]?r.emosi:'netral'},takarir:true,logo:true,caption:String(r.caption||''),naskah:scenes.map(s=>s.narasi).filter(Boolean).join('\n\n')};
    urung = []; ulang = []; pilih = null; hasilSuara = null; tab = 'semua'; tampil(); $('ringkas').hidden = false; ringkas(); ubahan(); catatAktivitas('sparkles','Membuat '+P.nama,'Satu Perintah'); let pesan = lokal?'AI tidak tersedia di tampilan ini, jadi draf disusun langsung dari tulisanmu. Rapikan teksnya sesuai kebutuhan.':'';
    if (mau.suara){ try{ await suaraVideo((x,s) => jalan(.6+.4*x,s)); cek(); const j = M.jalur(vp()); if (j) hasilSuara = gabung(); tampil(); ringkas(); }catch(e){ cek(); pesan += (pesan?' ':'')+'Suara belum jadi: '+e.message; } }
    jalan(null); catat(pesan||'Selesai. Semua bagian bisa kamu ubah langsung atau lewat perintah.'); $('meja').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){ jalan(null); if (e.code!=='batal') galat(e.message); } finally{ clearInterval(det); sibuk = false; $('buat').disabled = false; batalkan = null; }
}
function gabung(){ const v = berNarasi().map(s=>M.punyaSuara(s.narasi,P.suara)).filter(Boolean); if (!v.length) return null; const sr = v[0].sr, j = Math.round(sr*.25), n = v.reduce((a,x)=>a+x.pcm.length+j,0), pcm = new Float32Array(n); let o = 0; for (const x of v){ pcm.set(x.pcm,o); o += x.pcm.length+j; } return {pcm,sr}; }
async function ubah(){ const s = $('ubahTeks').value.trim(); if (!s||sibuk) return; sibuk = true; $('ubahKirim').disabled = true; galat(''); catat('Mengerjakan perubahan…');
  try{ await AI.siapAI; if (!AI.adaAI()) throw Error('Perintah perubahan butuh AI, yang tidak tersedia di tampilan ini. Kamu tetap bisa menyunting manual.');
    let r; const p = P, t = tab;
    if (t==='poster'){ r = await AI.ubahPoster(s,P.poster); if (p!==P) return; const b = bersihkan(r,P.poster); rekam(); P.poster = b; pilih = null; inspektur(); gambarP(); }
    else if (t==='video'){ r = await AI.ubahVideo(s,P); if (p!==P) return; const a = AI.rapikanAdegan(r.adegan); if (!a.length) throw Error('Hasil perubahan kosong. Coba perintah lain.'); pemV.henti(); P.scenes = a; if (TEMA[r.tema]) P.tema = r.tema; daftarAdegan(); kendaliPoster(); segarV(); ikonPutar(); if (berNarasi().some(x=>!x.audio)) r.catatan = (r.catatan||'')+' Tekan "Perbarui suara narasi" untuk menyamakan suaranya.'; }
    else if (t==='suara'){ r = await AI.ubahNaskah(s,$('naskah').value); if (p!==P) return; $('naskah').value = P.naskah = String(r.naskah||P.naskah); hitung(); }
    else { r = await AI.ubahNaskah(s,P.caption,true); if (p!==P) return; $('caption').value = P.caption = String(r.naskah||P.caption); }
    $('ubahTeks').value = ''; catat(String(r.catatan||'Selesai.')); ubahan();
  }catch(e){ catat(''); galat(e.message); } finally{ sibuk = false; $('ubahKirim').disabled = false; } }

function ringkas(){ const p = $('r-poster'), v = $('r-video'), a = $('r-suara'); p.width = P.poster.w/2; p.height = P.poster.h/2; let c = p.getContext('2d'); c.scale(.5,.5); gambarPoster(c,P.poster,foto); const u = UKURAN[P.vformat]; v.width = u.w/2; v.height = u.h/2; c = v.getContext('2d'); c.scale(.5,.5); const b = lini(vp())[0]; if (b) gambarVideo(c,vp(),b.d*.7);
  c = a.getContext('2d'); c.clearRect(0,0,480,300); c.fillStyle = getComputedStyle($('app')).getPropertyValue('--deep'); const h = hasilSuara, s = h?Math.floor(h.pcm.length/40):0; for (let i=0;i<40;i++){ let m = .06; if (h) for (let j=i*s;j<(i+1)*s;j+=97) m = Math.max(m,Math.abs(h.pcm[j])); c.beginPath(); c.roundRect(i*12,150-m*130,7,m*260,4); c.fill(); } }

/* ---------- Motion dari perintah ---------- */
async function buatMotion(){ const s = $('m-prompt').value.trim(); if (sibuk) return; if (s.length<8){ galat('Jelaskan dulu motion graphic yang kamu mau.'); $('m-prompt').focus(); return; } sibuk = true; galat(''); $('m-buat').disabled = true; catat('Menyusun papan cerita…'); pemV.henti(); ikonPutar();
  const durasi = +$('v-durasi').value, gaya = $('v-gaya').value, p = P; try{ await AI.siapAI; let r, lokal = false; try{ r = await AI.buatVideo(s,{gaya,durasi,format:P.vformat,tema:P.temaPilihan||'auto'}); }catch(e){ if (!['none','not_granted'].includes(e.code)) throw e; r = AI.buatLokal(s,{tema:P.tema}); lokal = true; }
    if (p!==P) return; const a = AI.rapikanAdegan(r.adegan); if (!a.length) throw Error('Hasilnya kosong. Coba perintah lain.'); if (/^(Contoh:|Proyek baru)/.test(P.nama)) P.nama = String(r.nama||'Motion graphic').slice(0,80); P.scenes = a; P.gaya = gaya; P.durasi = durasi; delete P.rekaman; if (TEMA[r.tema]) P.tema = r.tema; if (M.EMOSI[r.emosi]) P.suara.emosi = r.emosi; P.naskah = a.map(x=>x.narasi).filter(Boolean).join('\n\n'); buka = 0; pemV.pos = 0; const simpanTab = tab; tampil(); pilihTab(simpanTab); if (innerWidth<960) $('videoKanvas').scrollIntoView({behavior:'smooth',block:'center'}); ubahan(); catatAktivitas('video','Membuat '+P.nama,'Motion Graphic'); catat(lokal?'AI tidak tersedia di tampilan ini, jadi adegan disusun langsung dari tulisanmu.':'Papan cerita siap. Tekan putar untuk melihatnya, lalu buat suara narasinya bila perlu.');
  }catch(e){ catat(''); galat(e.message); }finally{ sibuk = false; $('m-buat').disabled = false; } }

/* ---------- Tampilan ---------- */
const PETUNJUK = {poster:'Ubah poster, misalnya: perbesar judul dan ganti latarnya jadi hijau tua',video:'Ubah video, misalnya: tambahkan adegan tentang harga',suara:'Tulis atau ubah naskah, misalnya: naskah 30 detik tentang memilih warna',caption:'Tulis atau ubah caption, misalnya: caption promo kelas desain, santai'};
export function pilihTab(t){ tab = t; pemV.henti(); pemS.henti(); ikonPutar(); ikonS(); document.querySelectorAll('#tabhasil button').forEach(b => b.setAttribute('aria-selected',b.dataset.t===t)); for (const x of ['semua','poster','video','suara','caption']) $('p-'+x).hidden = x!==t; const adaR = t==='semua'&&!P.contoh; $('ringkas').hidden = !adaR; $('meja').hidden = t==='semua'&&!adaR; $('ubah').hidden = t==='semua'; $('ubahTeks').placeholder = PETUNJUK[t]||''; catat(''); if (t==='poster') gambarP(); if (t==='video') segarV(); if (t==='suara'){ kendaliSuara(); gelombang(); } if (adaR) ringkas(); }
export function tampil(){ $('namaProyek').value = P.nama; $('statusSimpan').textContent = ''; $('naskah').value = P.naskah||''; $('caption').value = P.caption||''; $('v-format').value = P.vformat; $('v-gaya').value = P.gaya||'minimalis'; $('v-durasi').value = P.durasi||15; $('v-takarir').checked = P.takarir; $('v-logo').checked = P.logo!==false; pemV.pos = 0; buka = 0; kendaliSuara(); cocokkan(); inspektur(); kendaliPoster(); daftarAdegan(); tombolUrung(); pilihTab(tab); }
export async function bukaProyek(p){ pemV.henti(); P = JSON.parse(JSON.stringify(p)); urung = []; ulang = []; pilih = null; hasilSuara = null; tab = 'semua'; await muatFoto(P); tampil(); }
export async function gambarMini(c,p){ await siapGambar; await muatFoto(p); c.width = p.poster.w; c.height = p.poster.h; gambarPoster(c.getContext('2d'),p.poster,foto); }
export function isiPerintah(s){ $('perintah').value = s; }

const aman = f => async (...a) => { try{ await f(...a); }catch(e){ galat(e.message); } };
export async function mulai(simpanan){
  P = simpanan?.p || proyekKosong(); tab = simpanan?.tab || 'semua';
  const uk = Object.fromEntries(Object.entries(UKURAN).map(([k,u])=>[k,u.nama+' '+k])), tm = Object.fromEntries(Object.entries(TEMA).map(([k,t])=>[k,t.nama]));
  pilihan($('o-format'),uk,'4:5'); pilihan($('p-format'),uk); pilihan($('v-format'),uk); pilihan($('o-tema'),{auto:'Pilihkan AI',...tm},'auto'); pilihan($('v-tema'),tm); pilihan($('o-tokoh'),Object.fromEntries(Object.entries(M.TOKOH).map(([k,t])=>[k,t.nama])),'M1'); pilihan($('s-emosi'),Object.fromEntries(Object.entries(M.EMOSI).map(([k,e])=>[k,e.nama]))); pilihan($('s-bahasa'),M.BAHASA); pilihan($('s-mesin'),Object.fromEntries(Object.entries(M.MESIN).map(([k,m])=>[k,m.nama]))); pilihan($('v-gaya'),GAYA);
  $('m-chip').innerHTML = Object.keys(CHIP).map(k=>`<button type="button">${k}</button>`).join(''); $('m-chip').onclick = e => { const b = e.target.closest('button'); if (b){ $('m-prompt').value = CHIP[b.textContent]; $('m-prompt').oninput(); } }; $('m-prompt').oninput = () => { $('m-hitung').textContent = $('m-prompt').value.length+'/1500'; }; $('m-reset').onclick = () => { $('m-prompt').value = ''; $('m-prompt').oninput(); }; $('formMotion').onsubmit = e => { e.preventDefault(); buatMotion(); };
  $('ringkas').onclick = e => { const b = e.target.closest('[data-ke]'); if (b) pilihTab(b.dataset.ke); };
  $('contoh').innerHTML = CONTOH.map(s=>`<button type="button">${esc(s)}</button>`).join(''); $('contoh').onclick = e => { const b = e.target.closest('button'); if (b){ $('perintah').value = b.textContent; $('perintah').focus(); } };
  $('p-tema').innerHTML = Object.entries(TEMA).map(([k,t])=>`<button type="button" data-k="${k}" aria-label="Warna ${t.nama}" title="${t.nama}" style="background:linear-gradient(135deg,${t.bg} 0 34%,${t.kuat} 34% 67%,${t.aksen} 67%)"></button>`).join('');
  for (const [id,n] of Object.entries({urung:'undo-2',ulang:'redo-2','t-teks':'type','t-kotak':'square','t-lingkaran':'circle','t-ikon':'star'})) $(id).innerHTML = svg(n); $('t-foto').insertAdjacentHTML('beforeend',svg('image'));

  $('komposer').onsubmit = e => { e.preventDefault(); buat(); }; $('perintah').onkeydown = e => { if (e.key==='Enter'&&(e.ctrlKey||e.metaKey)) buat(); }; $('batal').onclick = () => batalkan?.();
  $('o-foto').onchange = aman(async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; fotoLampir = await daftarFoto(f); $('namaFoto').textContent = f.name; galat(''); });
  $('tabhasil').onclick = e => { const b = e.target.closest('button'); if (b) pilihTab(b.dataset.t); }; $('ubah').onsubmit = e => { e.preventDefault(); ubah(); };
  $('namaProyek').oninput = e => { P.nama = e.target.value; ubahan(); }; $('proyekBaru').onclick = () => { P = proyekKosong(); P.nama = 'Proyek baru'; hasilSuara = null; urung = []; ulang = []; pilih = null; fotoLampir = null; $('namaFoto').textContent = 'Tambah foto'; $('perintah').value = ''; tab = 'semua'; tampil(); scrollTo({top:0,behavior:'smooth'}); $('perintah').focus({preventScroll:true}); };

  // Kanvas poster: pilih, geser, ubah ukuran
  const w = $('posterWadah'); let g = null;
  w.onpointerdown = e => { const s = e.target.parentElement?.id==='seleksi', p = titik(e); w.setPointerCapture(e.pointerId); if (s){ g = {ukur:1,l:lapis(),p,a:{...lapis()}}; return; }
    const {w:W,h:H} = P.poster, L = [...P.poster.layers].reverse(), kena = l => p.x>=l.x&&p.x<=l.x+l.w&&p.y>=l.y&&p.y<=l.y+l.h, penuh = l => l.w*l.h>=W*H*.9, l = L.find(l => kena(l)&&!penuh(l)) || L.find(kena); pilih = l?.id||null; inspektur(); seleksi(); if (l&&!penuh(l)) g = {l,p,a:{...l}}; };
  w.onpointermove = e => { if (!g) return; const p = titik(e), dx = p.x-g.p.x, dy = p.y-g.p.y; if (!g.gerak){ if (Math.hypot(dx,dy)<6) return; g.gerak = 1; rekam(); g.l = lapis(); } const {l,a} = g, {w:W,h:H} = P.poster;
    if (g.ukur){ const k = Math.max(.08,Math.max((a.w+dx)/a.w,l.t==='teks'||l.t==='kotak'||l.t==='foto'?0:(a.h+dy)/a.h)); if (l.t==='kotak'||l.t==='foto'){ l.w = Math.round(Math.max(10,a.w+dx)); l.h = Math.round(Math.max(10,a.h+dy)); } else { l.w = Math.round(a.w*k); l.h = Math.round(a.h*k); if (l.t==='teks') l.size = Math.max(12,Math.round(a.size*k)); } }
    else { l.x = Math.round(a.x+dx); l.y = Math.round(a.y+dy); if (Math.abs(l.x+l.w/2-W/2)<9) l.x = Math.round((W-l.w)/2); if (Math.abs(l.y+l.h/2-H/2)<9) l.y = Math.round((H-l.h)/2); } gambarP(); };
  w.onpointerup = w.onpointercancel = () => { if (g?.gerak){ inspektur(); ubahan(); } g = null; };
  w.ondblclick = () => $('i-text')?.focus();
  w.onkeydown = e => { const l = lapis(), d = e.shiftKey?20:4, m = {ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key]; if ((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){ e.preventDefault(); e.shiftKey?pulih(ulang,urung):pulih(urung,ulang); } else if (l&&m){ e.preventDefault(); if (!e.repeat) rekam(); l.x += m[0]; l.y += m[1]; gambarP(); ubahan(); } else if (l&&(e.key==='Delete'||e.key==='Backspace')){ e.preventDefault(); aksiLapis('hapus'); } };
  $('inspektur').addEventListener('click',e => { const b = e.target.closest('[data-a]'); if (b) aksiLapis(b.dataset.a); });
  $('urung').onclick = () => pulih(urung,ulang); $('ulang').onclick = () => pulih(ulang,urung);
  $('t-teks').onclick = () => { tambah({t:'teks',text:'Teks baru',size:80,weight:700,align:'left',lh:1.1,h:90,color:TEMA[P.tema].tinta}); $('i-text').select(); }; $('t-kotak').onclick = () => tambah({t:'kotak',r:24}); $('t-lingkaran').onclick = () => tambah({t:'lingkaran',w:300,h:300}); $('t-ikon').onclick = () => tambah({t:'ikon',nama:'star',w:240,h:240});
  $('fotoLapis').onchange = aman(async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const {id,img} = await daftarFoto(f); tambah({t:'foto',foto:id,r:24,h:Math.round(P.poster.w*.6*img.height/img.width)}); });
  $('p-letak').onchange = e => { rekam(); P.isi.tataletak = e.target.value; susunUlang(); }; $('p-format').onchange = e => { rekam(); P.format = e.target.value; susunUlang(); }; $('p-tema').onclick = e => { const b = e.target.closest('button'); if (b){ rekam(); P.tema = b.dataset.k; susunUlang(); } };
  $('unduhPng').onclick = aman(async () => { await siapGambar; const c = document.createElement('canvas'); c.width = P.poster.w; c.height = P.poster.h; gambarPoster(c.getContext('2d'),P.poster,foto); await M.simpan(await new Promise(r=>c.toBlob(r,'image/png')),slug(P.nama,'png')); });

  // Video
  ikonPutar(); $('putar').onclick = () => { if (pemV.main) pemV.henti(); else pemV.mulai(M.jalur(vp()),total(vp())); ikonPutar(); };
  $('garis').oninput = e => { pemV.henti(); ikonPutar(); pemV.pos = e.target.value/1000*total(vp()); gambarV(pemV.pos); };
  $('v-gaya').onchange = e => { P.gaya = e.target.value; segarV(); ubahan(); }; $('v-durasi').onchange = e => { P.durasi = +e.target.value; segarV(); ubahan(); if (P.scenes.some(s=>s.audio)) catat('Durasi mengikuti narasi selama suara dipakai.'); };
  $('v-format').onchange = e => { P.vformat = e.target.value; segarV(); ubahan(); }; $('v-tema').onchange = e => { P.tema = e.target.value; segarV(); ubahan(); kendaliPoster(); }; $('v-takarir').onchange = e => { P.takarir = e.target.checked; segarV(); ubahan(); }; $('v-logo').onchange = e => { P.logo = e.target.checked; segarV(); ubahan(); };
  const A = $('adegan'); A.addEventListener('input',e => { const f = e.target.dataset.f; if (!f) return; const d = e.target.closest('.adg'), i = +d.dataset.i, s = P.scenes[i]; s[f] = f==='poin'?e.target.value.split('\n').map(x=>x.trim()).filter(Boolean):e.target.value; if (f==='tipe'){ buka = i; daftarAdegan(); } if (f==='judul') d.querySelector('b').textContent = s.judul||TIPE[s.tipe]; statusV(); keAdegan(i); ubahan(); });
  A.addEventListener('toggle',e => { const d = e.target; if (d.open&&buka!==+d.dataset.i){ buka = +d.dataset.i; A.querySelectorAll('details').forEach(x => { if (x!==d) x.open = false; }); keAdegan(buka); } },true);
  A.addEventListener('click',e => { const b = e.target.closest('[data-a]'); if (!b) return; const i = +b.closest('.adg').dataset.i, S = P.scenes, a = b.dataset.a; if (a==='hapus'){ S.splice(i,1); buka = Math.max(0,i-1); } if (a==='gandakan'){ S.splice(i+1,0,{...JSON.parse(JSON.stringify(S[i])),id:uid()}); buka = i+1; } if (a==='naik'){ [S[i],S[i-1]] = [S[i-1],S[i]]; buka = i-1; } if (a==='turun'){ [S[i],S[i+1]] = [S[i+1],S[i]]; buka = i+1; } daftarAdegan(); statusV(); keAdegan(buka); ubahan(); });
  $('tambahAdegan').onclick = () => { P.scenes.push(...AI.rapikanAdegan([{tipe:'judul',judul:'Judul adegan',ikon:'sparkles'}])); buka = P.scenes.length-1; daftarAdegan(); keAdegan(buka); ubahan(); };
  const adaProses = async (f) => { $('mp4Batal').hidden = true; try{ await f(); }finally{ proses('mp4Proses',null); $('mp4Batal').hidden = false; } };
  $('v-suara').onclick = aman(async () => { galat(''); pemV.henti(); ikonPutar(); if (P.rekaman){ delete P.rekaman; segarV(); return; } $('v-suara').disabled = true; try{ await adaProses(() => suaraVideo((x,s)=>proses('mp4Proses',x,s))); }finally{ segarV(); } });
  $('v-rekaman').onchange = aman(async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; galat(''); let r; try{ r = await M.bacaAudio(f); }catch{ throw Error('Rekaman tidak bisa dibaca. Coba MP3, WAV, atau M4A.'); } P.rekaman = {...r,nama:f.name}; pemV.henti(); pemV.pos = 0; segarV(); ikonPutar(); });
  let stop = false; $('mp4Batal').onclick = () => { stop = true; };
  $('unduhMp4').onclick = aman(async () => { galat(''); pemV.henti(); ikonPutar(); stop = false; $('unduhMp4').disabled = true; try{ await siapGambar; proses('mp4Proses',0,'Menyusun video'); const r = await M.keMp4(vp(),x=>proses('mp4Proses',x,'Menyusun video '+Math.round(x*100)+'%'),()=>stop,+$('v-mutu').value); proses('mp4Proses',1,'Menyimpan'); await M.simpan(r.blob,slug(P.nama,'mp4')); catat(r.adaTrek&&!r.bersuara?'Video selesai, tetapi browser ini tidak bisa menyandikan suara. Unduh suaranya terpisah atau coba Chrome.':!r.adaTrek?'Video selesai tanpa suara. Tekan "Buat suara narasi" dulu bila ingin bersuara.':'Video selesai.'); }catch(e){ if (e.code!=='batal') throw e; }finally{ proses('mp4Proses',null); $('unduhMp4').disabled = false; } });

  // Suara
  ikonS(); $('naskah').oninput = e => { P.naskah = e.target.value; hitung(); ubahan(); }; $('ambilNarasi').onclick = () => { $('naskah').value = P.naskah = P.scenes.map(s=>s.narasi).filter(Boolean).join('\n\n'); hitung(); ubahan(); };
  $('s-tokoh').onclick = e => { const b = e.target.closest('button'); if (!b) return; P.suara.tokoh = b.dataset.k; kendaliSuara(); ubahan(); }; $('s-emosi').onchange = e => { P.suara.emosi = e.target.value; ubahan(); }; $('s-bahasa').onchange = e => { P.suara.bahasa = e.target.value; kendaliSuara(); ubahan(); }; $('s-mesin').onchange = e => { M.pilihMesin(e.target.value); kendaliSuara(); }; $('s-reset').onclick = () => { $('naskah').value = P.naskah = ''; hasilSuara = null; pemS.henti(); pemS.pos = 0; ikonS(); hitung(); gelombang(); ubahan(); }; $('keVideo').onclick = () => { P.rekaman = {pcm:hasilSuara.pcm,sr:hasilSuara.sr,detik:hasilSuara.pcm.length/hasilSuara.sr,nama:'voice over'}; pilihTab('video'); }; $('s-cepat').oninput = e => { P.suara.cepat = +e.target.value; $('s-cepatNilai').textContent = P.suara.cepat.toLocaleString('id-ID')+'×'; hitung(); ubahan(); };
  let kerja; $('s-buat').onclick = aman(async () => { const t = $('naskah').value.trim(); if (!t){ $('naskah').focus(); throw Error('Naskahnya masih kosong.'); } galat(''); pemS.henti(); $('s-buat').disabled = true; try{ proses('s-proses',.02,'Menyiapkan suara'); kerja = M.ucapkan(t,P.suara,(v,s)=>proses('s-proses',v,s)); hasilSuara = await kerja; if (!hasilSuara.pcm.length) throw Error('Tidak ada kata yang bisa dibacakan.'); pemS.pos = 0; gelombang(); catatAktivitas('volume-2','Membuat voice over',M.TOKOH[M.tokohSah(P.suara.tokoh)].nama); }catch(e){ if (e.message!=='dibatalkan') throw e; }finally{ proses('s-proses',null); $('s-buat').disabled = false; } });
  $('s-batal').onclick = () => M.batalkanSuara(); $('s-putar').onclick = () => { if (pemS.main) pemS.henti(); else if (hasilSuara) pemS.mulai(hasilSuara,hasilSuara.pcm.length/hasilSuara.sr); ikonS(); };
  $('gelombang').onclick = e => { if (!hasilSuara) return; const r = e.currentTarget.getBoundingClientRect(), m = pemS.main; pemS.henti(); pemS.pos = (e.clientX-r.left)/r.width*hasilSuara.pcm.length/hasilSuara.sr; gelombang(pemS.pos); if (m) pemS.mulai(hasilSuara,hasilSuara.pcm.length/hasilSuara.sr); ikonS(); };
  $('unduhWav').onclick = aman(() => M.simpan(M.keWav(hasilSuara),slug(P.nama,'wav'))); $('unduhMp3').onclick = aman(async () => { $('unduhMp3').disabled = true; try{ proses('s-proses',0,'Menyusun MP3'); await M.simpan(await M.keMp3(hasilSuara,v=>proses('s-proses',v,'Menyusun MP3 '+Math.round(v*100)+'%')),slug(P.nama,'mp3')); }finally{ proses('s-proses',null); $('unduhMp3').disabled = false; } });
  $('caption').oninput = e => { P.caption = e.target.value; ubahan(); }; $('salin').onclick = async () => { try{ await navigator.clipboard.writeText($('caption').value); catat('Caption tersalin.'); }catch{ $('caption').select(); catat('Tekan Ctrl+C atau Salin pada teks yang terpilih.'); } };
  tampil(); await muatFoto(P); await siapGambar; if (tab==='poster') gambarP(); if (tab==='video') segarV();
}
