// Penyimpanan. Proyek dan kemajuan belajar bersifat pribadi per akun; kelas dibaca semua orang dan hanya diubah pemilik/editor.
import {KELAS} from './kurikulum.js';
const LS = {get(k,d){ try{ return JSON.parse(localStorage.getItem(k)) ?? d; }catch{ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} }};
let db = null, akar = null, dengar = () => {};
export const S = {selesai:LS.get('kodiv-maju',{}),aktivitas:LS.get('kodiv-aktivitas',[]),nama:LS.get('kodiv-nama',''),proyek:new Map(LS.get('kodiv-proyek',[]).map(p=>[p.id,p])),kelasDb:new Map(),bolehKelola:false,awan:false};
export const saatBerubah = f => { dengar = f; };
export const kelas = () => { const m = new Map(KELAS.map(k=>[k.id,k])); for (const [id,k] of S.kelasDb) k.hapus ? m.delete(id) : m.set(id,k); return [...m.values()]; };
export const siapData = (async () => {
  if (window.KODIV){ const K = window.KODIV; db = K.db; akar = 'data/users/aku'; S.bolehKelola = K.user?.role==='admin'; if (K.user) S.nama = K.user.name; if (!K.user){ dengar('siap'); return; } await K.muat(S); S.awan = true; dengar('siap'); return; }
  try{ const [d,u] = await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]); if (!d) return; db = d;
    S.bolehKelola = !!(await u?.canEdit?.()); const id = await u?.id?.(); if (id) akar = 'data/users/'+id;
    db.collection('courses').onSnapshot(s => { S.kelasDb = new Map(s.docs.map(x => { try{ return [x.id,JSON.parse(x.data().json)]; }catch{ return null; } }).filter(Boolean)); dengar('kelas'); },()=>{});
    if (akar) db.collection(akar).onSnapshot(s => { S.awan = true; const baru = new Map(); for (const x of s.docs){ const v = x.data(); if (x.id==='kemajuan') { S.selesai = {...S.selesai,...v.selesai}; if (v.aktivitas) S.aktivitas = v.aktivitas; if (v.nama!=null) S.nama = v.nama; } else if (v.json) try{ baru.set(x.id,JSON.parse(v.json)); }catch{} }
      if (!s.metadata?.fromCache || baru.size) { for (const [k,p] of S.proyek) if (!baru.has(k) && p.lokal) baru.set(k,p); S.proyek = baru; } dengar('pribadi'); },()=>{});
    dengar('siap');
  }catch{ /* tetap jalan dengan penyimpanan perangkat */ }
})();
let kunci = Promise.resolve(); const urut = f => (kunci = kunci.then(f,f));
const lokal = () => LS.set('kodiv-proyek',[...S.proyek.values()].slice(-30));
export function simpanProyek(p){ const v = JSON.parse(JSON.stringify(p)); v.diubah = Date.now();
  if (!akar){ v.lokal = true; S.proyek.set(v.id,v); lokal(); return Promise.resolve('Tersimpan di perangkat ini'); }
  S.proyek.set(v.id,v); return urut(async () => { try{ await db.doc(akar+'/'+v.id).set({json:JSON.stringify(v)}); return 'Tersimpan'; }catch{ v.lokal = true; S.proyek.set(v.id,v); lokal(); return 'Tersimpan di perangkat ini'; } }); }
export async function hapusProyek(id){ S.proyek.delete(id); lokal(); if (akar) await urut(() => db.doc(akar+'/'+id).delete().catch(()=>{})); }
export function tandai(k,ya=true){ if (!!S.selesai[k]===ya) return; S.selesai = {...S.selesai,[k]:ya}; simpanDiri(); }
function simpanDiri(){ LS.set('kodiv-maju',S.selesai); LS.set('kodiv-aktivitas',S.aktivitas); LS.set('kodiv-nama',S.nama); if (akar) urut(() => db.doc(akar+'/kemajuan').set({selesai:S.selesai,aktivitas:S.aktivitas,nama:S.nama}).catch(()=>{})); }
export function catatAktivitas(ikon,judul,ket){ S.aktivitas = [{ikon,judul,ket,t:Date.now()},...S.aktivitas].slice(0,60); simpanDiri(); }
export function gantiNama(n){ S.nama = n; simpanDiri(); dengar('pribadi'); }
export async function simpanKelas(k){ if (!db) throw Error('Penyimpanan bersama tidak tersedia di sini.'); await db.doc('courses/'+k.id).set({json:JSON.stringify(k)}); S.kelasDb.set(k.id,k); }

// Foto disimpan di perangkat (IndexedDB), tidak ikut ke penyimpanan bersama.
const idb = () => new Promise((r,j) => { const q = indexedDB.open('kodiv',1); q.onupgradeneeded = () => q.result.createObjectStore('foto'); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); });
export async function taruhFoto(id,blob){ try{ const d = await idb(); d.transaction('foto','readwrite').objectStore('foto').put(blob,id); }catch{} }
export async function ambilFoto(id){ try{ const d = await idb(); return await new Promise(r => { const q = d.transaction('foto').objectStore('foto').get(id); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); }catch{ return null; } }
