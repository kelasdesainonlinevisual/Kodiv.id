// Mesin suara VoiceStudio di perangkat: Supertonic 3 (Supertone Inc.), mesin yang sama dengan pilihan
// "supertonic3" di VoiceStudio. Alur inferensi mengikuti SDK resminya (lisensi MIT); bobot model berlisensi OpenRAIL-M.
import * as ort from '../voice/ort.js';
import {kalimat} from './g2p.js';
const at = p => new URL(p, import.meta.url).href;
let siap, C, S, huruf, suara;

// Berkas besar disimpan di IndexedDB supaya unduhan hanya terjadi sekali.
const idb = () => new Promise((r,j) => { const q = indexedDB.open('kodiv-suara',1); q.onupgradeneeded = () => q.result.createObjectStore('b'); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); });
const ambil = async k => { try{ const d = await idb(); return await new Promise(r => { const q = d.transaction('b').objectStore('b').get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); }catch{ return null; } };
const taruh = async (k,v) => { try{ const d = await idb(); await new Promise(r => { const t = d.transaction('b','readwrite'); t.objectStore('b').put(v,k); t.oncomplete = t.onerror = t.onabort = () => r(); }); }catch{ /* kuota penuh: tetap jalan */ } };

const biner = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i=0;i<b.length;i++) u[i] = b.charCodeAt(i); return u; };
async function muat(){
  C = await (await fetch(at('../voice/hd/config.json'))).json();
  const semua = [...Object.values(C.model).flat(), C.suara, C.huruf, C.ort], total = semua.reduce((a,f)=>a+f[1],0); let got = 0;
  const maju = n => { got += n; postMessage({muat:Math.min(.99,got/total)}); };
  const unduh = async ([u]) => { const r = await fetch(at(u)); if (!r.ok) throw Error('Berkas suara gagal dimuat ('+r.status+')'); const p = [], rd = r.body.getReader(); for (;;){ const {done,value} = await rd.read(); if (done) break; p.push(value); maju(value.length); } return new Blob(p).text(); };
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = {mjs:at('../voice/ort-glue.js')};
  ort.env.wasm.wasmBinary = await (await fetch(at(C.ort[0]))).arrayBuffer(); maju(C.ort[1]);
  suara = JSON.parse(await unduh(C.suara)); huruf = JSON.parse(await unduh(C.huruf)); S = {};
  for (const [k,f] of Object.entries(C.model)){ // satu per satu supaya hemat memori
    let b = await ambil('st3-'+k); const n = f.reduce((a,x)=>a+x[1],0);
    if (b) maju(n); else { const p = []; for (const x of f) p.push(...JSON.parse(await unduh(x)).map(biner)); b = new Uint8Array(p.reduce((a,x)=>a+x.length,0)); let o = 0; for (const x of p){ b.set(x,o); o += x.length; } await taruh('st3-'+k,b); }
    S[k] = await ort.InferenceSession.create(b,{executionProviders:['wasm']});
  }
  postMessage({muat:1});
}
const f32 = s => new Float32Array(biner(s).buffer), T = (d,s) => new ort.Tensor('float32',d,s);
function siapkan(t,bhs){ t = t.normalize('NFKD').replace(/[–‑—]/g,'-').replace(/[_[\]|/#→←]/g,' ').replace(/[“”]/g,'"').replace(/[‘’´`]/g,"'").replace(/[♥☆♡©\\]/g,'').replace(/\p{Extended_Pictographic}/gu,'').replace(/\s+([,.!?;:'])/g,'$1').replace(/\s+/g,' ').trim(); if (!/[.!?;:,'")\]}…]$/.test(t)) t += '.'; return `<${bhs}>${t}</${bhs}>`; }
async function satu(teks,o){
  const s = siapkan(teks,o.bahasa), n = s.length, ids = BigInt64Array.from([...Array(n)].map((_,i)=>BigInt(huruf[s.charCodeAt(i)] ?? -1))), G = suara[o.suara] || suara.M1;
  const text_ids = new ort.Tensor('int64',ids,[1,n]), text_mask = T(new Float32Array(n).fill(1),[1,1,n]), style_ttl = T(f32(G.ttl),[1,50,256]), style_dp = T(f32(G.dp),[1,8,16]);
  const dur = (await S.dp.run({text_ids,style_dp,text_mask})).duration.data[0]/o.cepat, text_emb = (await S.enc.run({text_ids,style_ttl,text_mask})).text_emb;
  const wav = Math.floor(dur*C.sr), L = Math.ceil(wav/(C.chunk*C.faktor)), D = C.dim*C.faktor; let x = new Float32Array(D*L);
  for (let i=0;i<x.length;i++) x[i] = Math.sqrt(-2*Math.log(Math.max(1e-4,Math.random())))*Math.cos(2*Math.PI*Math.random());
  const latent_mask = T(new Float32Array(L).fill(1),[1,1,L]), langkah = o.langkah||6;
  for (let i=0;i<langkah;i++) x = (await S.vec.run({noisy_latent:T(x,[1,D,L]),text_emb,style_ttl,latent_mask,text_mask,current_step:T(Float32Array.of(i),[1]),total_step:T(Float32Array.of(langkah),[1])})).denoised_latent.data;
  const y = (await S.voc.run({latent:T(x,[1,D,L])})).wav_tts.data.slice(0,wav); let pk = 1e-3; for (const v of y) if (Math.abs(v)>pk) pk = Math.abs(v); const g = Math.min(4,.9/pk); for (let i=0;i<y.length;i++) y[i] *= g; return y;
}
// Teks Arab dan Inggris dibiarkan apa adanya; bahasa Indonesia melewati penormal angka, jam, dan singkatan.
const pecah = (t,b) => b==='id' ? kalimat(t) : t.split(/\n+/).flatMap(p => p.match(/[^.!?؟۔]+[.!?؟۔]*/g)||[]).map(s=>s.trim()).filter(s=>/\p{L}/u.test(s));
let antre = Promise.resolve(); const batal = new Set();
onmessage = ({data}) => { if (data.batal){ batal.add(data.batal); return; }
  antre = antre.then(async () => { const {id,teks,opsi} = data;
    try{ await (siap ||= muat().catch(e => { siap = null; throw e; }));
      let ks = []; for (const k of pecah(teks,opsi.bahasa)){ const a = ks[ks.length-1]; if (a && a.length+k.length<130 && !/[.!?؟]$/.test(a)) ks[ks.length-1] = a+' '+k; else ks.push(k); }
      const out = []; for (let i=0;i<ks.length;i++){ if (batal.delete(id)) throw Error('dibatalkan'); await new Promise(r=>setTimeout(r)); out.push(await satu(ks[i],opsi), new Float32Array(Math.round(C.sr*opsi.jeda*(i<ks.length-1?1:.4)))); postMessage({id,maju:(i+1)/ks.length}); }
      const pcm = new Float32Array(out.reduce((a,b)=>a+b.length,0)); let k = 0; for (const p of out){ pcm.set(p,k); k += p.length; } postMessage({id,pcm,sr:C.sr},[pcm.buffer]);
    }catch(e){ postMessage({id,galat:/memory|allocat|RangeError/i.test(e.message||e)?'Memori perangkat tidak cukup untuk mesin VoiceStudio. Pilih mesin Ringan.':String(e.message||e)}); } }); };
