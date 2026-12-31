// Suara (worker), pemutar, dan ekspor WAV / MP3 / MP4 / PNG.
import {UKURAN} from './draw.js';
import {gambarVideo,lini,total,JEDA} from './motion.js';
// Tujuh suara bawaan mesin Supertonic 3 di VoiceStudio. "r" adalah penyesuaian nada untuk mesin Ringan.
export const TOKOH = {
  M1:{nama:'Pria Natural',ket:'jernih, serbaguna',r:[.56,.85]}, M3:{nama:'Pria Tegas',ket:'rendah, mantap',r:[.5,.82]}, M4:{nama:'Pria Muda',ket:'nada sedang',r:[.62,.88]}, M5:{nama:'Pria Berat',ket:'paling rendah',r:[.46,.79]},
  F5:{nama:'Wanita Hangat',ket:'rendah, akrab',r:[.86,.95]}, F3:{nama:'Wanita Lembut',ket:'nada sedang',r:[.95,1]}, F4:{nama:'Wanita Ceria',ket:'paling tinggi',r:[1.08,1.03]}};
const LAMA = {nadia:'F3',laras:'F5',bima:'M1',arga:'M5'};
export const tokohSah = k => TOKOH[k] ? k : LAMA[k] || 'M1';
export const EMOSI = {netral:{nama:'Natural dan informatif'},cerita:{nama:'Storytelling',lambat:1.08,noise:.75,pitch:.98,jeda:.48},semangat:{nama:'Semangat dan energik',lambat:.88,noise:.85,pitch:1.07,jeda:.18},tenang:{nama:'Tenang dan formal',lambat:1.16,noise:.5,pitch:.96,jeda:.5},tegas:{nama:'Tegas',lambat:1,noise:.4,pitch:.94,jeda:.36},haru:{nama:'Haru',lambat:1.24,noise:.75,pitch:.92,jeda:.62},ceria:{nama:'Ceria',lambat:.94,noise:.9,pitch:1.1,jeda:.22}};
export const BAHASA = {id:'Bahasa Indonesia',en:'English',ar:'العربية'};
export const MESIN = {hd:{nama:'VoiceStudio (Supertonic 3)',mb:204},ringan:{nama:'Ringan',mb:34}};
// HP memakai mesin Ringan sejak awal: unduhannya jauh lebih kecil dan memorinya cukup. Pilihan pengguna tetap diutamakan.
const hp = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
let mesin = hp?'ringan':'hd', hdGagal = false; try{ const p = localStorage.getItem('kodiv-mesin'); if (p==='ringan'||p==='hd') mesin = p; }catch{}
export const mesinAktif = () => window.KODIV ? 'server' : hdGagal ? 'ringan' : mesin;
export const pilihMesin = m => { mesin = m; hdGagal = false; try{ localStorage.setItem('kodiv-mesin',m); }catch{} };
const W = {}; let no = 0, aktif = null; const tunggu = new Map();
function pekerja(m){ if (W[m]) return W[m]; const w = W[m] = new Worker(new URL(m==='hd'?'./voice-hd-worker.js':'./voice-worker.js',import.meta.url),{type:'module'}), milik = () => [...tunggu].filter(([,t])=>t.m===m);
  w.onmessage = ({data:d}) => { if (d.muat!=null){ milik().forEach(([,t]) => t.maju?.(d.muat*.6,'Menyiapkan suara (sekali saja) '+Math.round(d.muat*100)+'%')); return; }
    const t = tunggu.get(d.id); if (!t) return; if (d.maju!=null) t.maju?.(d.maju,'Membacakan '+Math.round(d.maju*100)+'%'); if (d.pcm){ tunggu.delete(d.id); t.r({pcm:d.pcm,sr:d.sr}); } if (d.galat){ tunggu.delete(d.id); t.j(Error(d.galat)); } };
  w.onerror = e => { e.preventDefault?.(); milik().forEach(([k,t]) => { tunggu.delete(k); t.j(Error(e.message?'Mesin suara berhenti. Tutup tab lain, lalu coba lagi.':'File mesin suara belum terpasang di situs ini. Hubungi pengelola.')); }); w.terminate(); delete W[m]; };
  return w; }
const cache = new Map();
export const kunci = (teks,s) => [mesinAktif(),tokohSah(s.tokoh),s.emosi,s.cepat,s.bahasa||'id',teks].join('|');
export async function ucapkan(teks,s,maju){
  const k = kunci(teks,s); if (cache.has(k)) return cache.get(k); const m = mesinAktif(), tk = tokohSah(s.tokoh), E = EMOSI[s.emosi]||EMOSI.netral, bahasa = s.bahasa||'id', cepat = s.cepat||1, lambat = E.lambat||1, jeda = (E.jeda??.3)/cepat; let v;
  if (m==='server'){ const ac = new AbortController(); aktif = {batal:()=>ac.abort()}; maju?.(.1,'Mengirim naskah ke VoiceStudio'); const buf = await window.KODIV.suara({text:teks,voice:tk,language:bahasa,speed:+(cepat*1.05/lambat).toFixed(3),pause:+jeda.toFixed(2)},{signal:ac.signal,maju}); const b = await konteks().decodeAudioData(buf); v = {pcm:b.getChannelData(0).slice(),sr:b.sampleRate}; }
  else { if (m==='ringan'&&bahasa!=='id') throw Error('Mesin Ringan hanya untuk bahasa Indonesia. Pilih mesin VoiceStudio.'); const id = ++no, [p,f] = TOKOH[tk].r;
    const jalan = mm => { aktif = {batal:()=>W[mm]?.postMessage({batal:id})}; return new Promise((r,j) => { tunggu.set(id,{r,j,maju,m:mm}); pekerja(mm).postMessage({id,teks,opsi:mm==='hd'?{suara:tk,bahasa,cepat:cepat*1.05/lambat,jeda}:{pitch:p*(E.pitch||1),formant:f,lambat:lambat/cepat,noise:E.noise??.667,jeda}}); }); };
    try{ v = await jalan(m); }
    catch(e){ if (m!=='hd'||bahasa!=='id'||/dibatalkan/.test(e.message)) throw e; maju?.(0,'Beralih ke mesin Ringan'); v = await jalan('ringan'); hdGagal = true; W.hd?.terminate(); delete W.hd; cache.set(kunci(teks,s),v); return v; } }
  cache.set(k,v); if (cache.size>40) cache.delete(cache.keys().next().value); return v;
}
export const batalkanSuara = () => aktif?.batal();
export const punyaSuara = (teks,s) => cache.get(kunci(teks,s));

export function jalur(p){ // satu jalur suara sepanjang video
  const sr = p.rekaman?.sr || p.scenes.map(a=>a.audio&&punyaSuara(a.narasi,p.suara)?.sr).find(Boolean) || 22050, n = Math.ceil(total(p)*sr), out = new Float32Array(n); let ada = false;
  if (p.rekaman){ out.set(p.rekaman.pcm.subarray(0,Math.max(0,n-Math.round(.3*sr))),Math.round(.3*sr)); ada = true; }
  else for (const b of lini(p)){ const v = b.a.audio && punyaSuara(b.a.narasi,p.suara); if (!v) continue; const o = Math.round((b.s+JEDA)*sr); out.set(v.pcm.subarray(0,Math.max(0,n-o)),o); ada = true; }
  return ada ? {pcm:out,sr} : null;
}
let ac; export const konteks = () => ac ||= new AudioContext();
export class Pemutar{
  constructor(tik){ this.tik = tik; this.pos = 0; this.main = false; }
  mulai(trek,panjang){ this.henti(); if (this.pos>=panjang-.05) this.pos = 0; this.panjang = panjang; this.main = true; const c = konteks(); c.resume();
    if (trek){ const b = c.createBuffer(1,trek.pcm.length,trek.sr); b.copyToChannel(trek.pcm,0); this.src = c.createBufferSource(); this.src.buffer = b; this.src.connect(c.destination); this.src.start(0,Math.min(this.pos,b.duration)); }
    let t0 = performance.now(), c0 = c.currentTime; const p0 = this.pos, l = () => { if (!this.main) return; this.pos = p0+(trek&&c.state==='running'?c.currentTime-c0:(performance.now()-t0)/1000);
      if (this.pos>=this.panjang){ this.pos = this.panjang; this.henti(); } this.tik(this.pos,this.main); if (this.main) this.raf = requestAnimationFrame(l); }; l(); }
  henti(){ this.main = false; cancelAnimationFrame(this.raf); try{ this.src?.stop(); }catch{} this.src = null; }
}
export function keWav({pcm,sr}){ const b = new ArrayBuffer(44+pcm.length*2), v = new DataView(b), s = (o,t) => [...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  s(0,'RIFF'); v.setUint32(4,36+pcm.length*2,true); s(8,'WAVEfmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); s(36,'data'); v.setUint32(40,pcm.length*2,true);
  for (let i=0;i<pcm.length;i++) v.setInt16(44+i*2,Math.max(-1,Math.min(1,pcm[i]))*32767,true); return new Blob([b],{type:'audio/wav'}); }
const skrip = {}; const muatSkrip = u => skrip[u] ||= new Promise((r,j) => { const s = document.createElement('script'); s.src = new URL(u,import.meta.url).href; s.onload = r; s.onerror = () => j(Error('Pustaka gagal dimuat')); document.head.append(s); });
export async function keMp3(a,maju){ await muatSkrip('../lib/lame.js'); const {pcm,sr} = await ubahLaju(a,44100), e = new window.lamejs.Mp3Encoder(1,sr,128), out = [], n = 1152;
  for (let i=0,k=0;i<pcm.length;i+=n,k++){ const s = pcm.subarray(i,i+n), q = new Int16Array(s.length); for (let j=0;j<s.length;j++) q[j] = Math.max(-1,Math.min(1,s[j]))*32767; const m = e.encodeBuffer(q); if (m.length) out.push(new Uint8Array(m)); if (k%150===0){ maju?.(i/pcm.length); await new Promise(r=>setTimeout(r)); } }
  const m = e.flush(); if (m.length) out.push(new Uint8Array(m)); return new Blob(out,{type:'audio/mpeg'}); }
async function ubahLaju(a,sr){ if (a.sr===sr) return a; const o = new OfflineAudioContext(1,Math.ceil(a.pcm.length*sr/a.sr),sr), b = o.createBuffer(1,a.pcm.length,a.sr); b.copyToChannel(a.pcm,0); const s = o.createBufferSource(); s.buffer = b; s.connect(o.destination); s.start(); return {pcm:(await o.startRendering()).getChannelData(0),sr}; }
export async function bacaAudio(file){ const b = await konteks().decodeAudioData(await file.arrayBuffer()), pcm = new Float32Array(b.length); for (let c=0;c<b.numberOfChannels;c++){ const d = b.getChannelData(c); for (let i=0;i<d.length;i++) pcm[i] += d[i]/b.numberOfChannels; } return {pcm,sr:b.sampleRate,detik:b.duration}; }

export async function keMp4(p,maju,batal,skala=1){
  if (!('VideoEncoder' in window)) throw Error('Browser ini belum mendukung ekspor video. Buka halaman ini di Chrome, Edge, atau Safari terbaru.');
  const M = await import('../lib/mp4-muxer.js'), W = UKURAN[p.format].w*skala, H = UKURAN[p.format].h*skala, fps = 30, dur = total(p), N = Math.ceil(dur*fps);
  let vc; for (const [codec,mux] of [['avc1.640028','avc'],['avc1.4d0028','avc'],['avc1.42e028','avc'],['vp09.00.40.08','vp9']]){ const c = {codec,width:W,height:H,bitrate:Math.round(7e6*skala),framerate:fps}; try{ if ((await VideoEncoder.isConfigSupported(c)).supported){ vc = {c,mux}; break; } }catch{} }
  if (!vc) throw Error('Perangkat ini tidak punya penyandi video yang cocok.');
  const trek = jalur(p); let au, ac2; if (trek && 'AudioEncoder' in window){ au = await ubahLaju(trek,48000); for (const [codec,mux] of [['mp4a.40.2','aac'],['opus','opus']]){ const c = {codec,sampleRate:48000,numberOfChannels:1,bitrate:128000}; try{ if ((await AudioEncoder.isConfigSupported(c)).supported){ ac2 = {c,mux}; break; } }catch{} } }
  const target = new M.ArrayBufferTarget(), mx = new M.Muxer({target,fastStart:'in-memory',video:{codec:vc.mux,width:W,height:H,frameRate:fps},...(ac2?{audio:{codec:ac2.mux,sampleRate:48000,numberOfChannels:1}}:{})});
  let galat; const ve = new VideoEncoder({output:(c,m)=>mx.addVideoChunk(c,m),error:e=>galat=e}); ve.configure(vc.c);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d',{alpha:false}); c.scale(skala,skala);
  for (let i=0;i<N;i++){ if (galat) throw Error('Penyandian video gagal: '+galat.message); if (batal?.()) { ve.close(); throw Object.assign(Error('Ekspor dibatalkan'),{code:'batal'}); }
    gambarVideo(c,p,i/fps); const f = new VideoFrame(cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)}); ve.encode(f,{keyFrame:i%60===0}); f.close();
    while (ve.encodeQueueSize>6) await new Promise(r=>setTimeout(r,4)); if (i%5===0){ maju?.(i/N); await new Promise(r=>setTimeout(r)); } }
  await ve.flush(); ve.close();
  if (ac2){ const ae = new AudioEncoder({output:(k,m)=>mx.addAudioChunk(k,m),error:e=>galat=e}); ae.configure(ac2.c); const n = 4800; for (let i=0;i<au.pcm.length;i+=n){ const s = au.pcm.slice(i,i+n), d = new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:s.length,numberOfChannels:1,timestamp:Math.round(i/48000*1e6),data:s}); ae.encode(d); d.close(); } await ae.flush(); ae.close(); }
  if (galat) throw Error('Penyandian gagal: '+galat.message);
  mx.finalize(); return {blob:new Blob([target.buffer],{type:'video/mp4'}),bersuara:!!ac2,adaTrek:!!trek,codec:vc.mux};
}
let dl; export const siapUnduh = (async()=>{ try{ dl = await window.claude?.use?.('downloads'); }catch{} })();
export async function simpan(blob,nama){
  if (dl){ try{ await dl.save({filename:nama,data:blob}); return true; }catch(e){ if (/declin|cancel|denied/i.test(e.code||'')) return false; throw Error('Unduhan gagal'+(e.message?': '+e.message:'')); } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),6e4); return true;
}
