// Mesin suara: berjalan seluruhnya di perangkat pengguna (tidak ada teks yang dikirim ke server).
import * as ort from '../voice/ort.js';
import {kalimat, keIPA} from './g2p.js';
import {ubahSuara} from './psola.js';
const at = p => new URL(p, import.meta.url).href;
let siap, lex, pid, sesi;
const SR = 22050;

async function unduh(daftar){
  const total = daftar.reduce((a,f)=>a+f[1],0); let got = 0;
  return Promise.all(daftar.map(async ([url]) => {
    const r = await fetch(at(url)); if (!r.ok) throw Error('Berkas suara gagal dimuat ('+r.status+')');
    const parts = [], rd = r.body.getReader();
    for (;;){ const {done,value} = await rd.read(); if (done) break; parts.push(value); got += value.length;
      postMessage({muat: Math.min(1, got/total)}); }
    return new Blob(parts).arrayBuffer();
  }));
}
// Model disimpan sebagai JSON berisi potongan base64, supaya dilayani sebagai data biasa.
function gabungModel(bufs){
  const p = bufs.flatMap(b => JSON.parse(new TextDecoder().decode(b))).map(s => Uint8Array.from(atob(s), c => c.charCodeAt(0)));
  const out = new Uint8Array(p.reduce((a,b)=>a+b.length,0)); let k = 0; for (const x of p){ out.set(x,k); k += x.length; } return out;
}
async function muat(){
  const cfg = await (await fetch(at('../voice/config.json'))).json();
  pid = cfg.phoneme_id_map;
  const buf = await unduh(cfg.files);
  lex = JSON.parse(new TextDecoder().decode(buf[0]));
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = buf[1];
  ort.env.wasm.wasmPaths = {mjs: at('../voice/ort-glue.js')};
  sesi = await ort.InferenceSession.create(gabungModel(buf.slice(2)), {executionProviders:['wasm']});
}
async function satu(s, o){
  const ids = [1,0]; for (const c of keIPA(s, lex)) if (pid[c]) ids.push(pid[c][0], 0); ids.push(2);
  const r = await sesi.run({
    input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor('float32', Float32Array.from([o.noise ?? .667, o.lambat ?? 1, .8]), [3])});
  let x = r[Object.keys(r)[0]].data, pk = 1e-4; for (const v of x) if (Math.abs(v)>pk) pk = Math.abs(v);
  x = ubahSuara(Float32Array.from(x, v => v/pk*.9), SR, o.pitch ?? 1, o.formant ?? 1);
  return x;
}
let antre = Promise.resolve(); const batal = new Set();
onmessage = ({data}) => {
  if (data.batal){ batal.add(data.batal); return; }
  antre = antre.then(async () => {
    const {id, teks, opsi} = data;
    try {
      await (siap ||= muat().catch(e => { siap = null; throw e; }));
      const ks = kalimat(teks), out = [];
      for (let i=0;i<ks.length;i++){
        if (batal.delete(id)) throw Error('dibatalkan');
        await new Promise(r => setTimeout(r));
        const jeda = /,$/.test(ks[i]) ? .4 : 1;
        out.push(await satu(ks[i], opsi), new Float32Array(Math.round(SR*(opsi.jeda ?? .3)*jeda*(i<ks.length-1?1:.5))));
        postMessage({id, maju: (i+1)/ks.length});
      }
      const n = out.reduce((a,b)=>a+b.length,0), pcm = new Float32Array(n); let k = 0;
      for (const p of out){ pcm.set(p,k); k += p.length; }
      postMessage({id, pcm, sr: SR}, [pcm.buffer]);
    } catch(e){ postMessage({id, galat: String(e.message||e)}); }
  });
};
