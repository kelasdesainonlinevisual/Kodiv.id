// Rute: #dashboard, #kelas-saya, #kelas-<id>[-m<no>], #studio[-semua|-suara|-video|-poster|-caption|-naskah], #proyek, #aktivitas, #akun, #kelola. Selain itu landing page.
import {cair} from './cair.js';
import {kartuRutinitas} from './rutinitas.js';
import {$,esc} from './ui.js';
import {morf,pasangGradasi} from './morph.js';
$('rutinLanding').innerHTML = kartuRutinitas('#dashboard','Mulai perjalanan kreatifmu →'); pasangGradasi(); document.querySelectorAll('[data-i]').forEach(i => { i.outerHTML = morf(i.dataset.i,i.dataset.u||(i.closest('.tabhasil')?28:34)); });
cair(document.querySelector('.bawah'),{pilih:'.on',atas:21,angkat:15}); cair($('tabhasil'),{pilih:'[aria-selected=true]',atas:7,turun:9,jari:18});
const temaIkon = () => ['theme','theme2'].forEach(i => { $(i).innerHTML = morf(document.documentElement.dataset.theme==='dark'?'sun':'moon',26,true); }); temaIkon(); new MutationObserver(temaIkon).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
// Di claude.ai data dan AI disediakan halaman. Di hosting sendiri, server KODIV mengisinya lewat window.KODIV.
if (!window.claude) try{ const r = await fetch('api/config'); if (r.ok && /json/.test(r.headers.get('content-type')||'')) await (await import('./server.js')).pasang(await r.json()); }catch{ /* halaman statis tanpa server */ }
const {saatBerubah,S,siapData,kelas} = await import('./data.js');
const B = await import('./belajar.js'), studio = await import('./studio.js');
const muatan = await (window.claude?.hot?.ready ? new Promise(r => { const t = setTimeout(()=>r({}),1500); window.claude.hot.ready(d => { clearTimeout(t); r(d||{}); }); }) : window.claude?.hot?.data) || {};
await studio.mulai(muatan.studio);
if (muatan.perintah) studio.isiPerintah(muatan.perintah);
window.claude?.hot?.snapshot?.(() => ({studio:studio.keadaan(),perintah:$('perintah').value}));

const JUDUL = {dashboard:'Dashboard','kelas-saya':'Kelas Saya',kelas:'Kelas Saya',studio:'AI Studio',proyek:'Proyek Saya',aktivitas:'Aktivitas',akun:'Pengaturan Akun',kelola:'Kelola Kelas',masuk:'Masuk'};
let lama = null;
// Menu morph: pil penanda meluncur ke menu aktif; di layar sempit panel tumbuh dari tombol menu.
const sisi = $('sidebar'), pil = $('pil'), sempit = matchMedia('(max-width:860px)');
[...sisi.querySelectorAll('.brand,.nav-label,.nav a,.help-card,.profile-mini')].forEach((e,i) => e.style.setProperty('--d',70+i*28+'ms'));
function letakPil(){ const a = sisi.querySelector('.nav a.on'); pil.classList.toggle('ada',!!a); if (!a) return; let y = 0; for (let e=a;e&&e!==sisi;e=e.offsetParent) y += e.offsetTop; pil.style.height = a.offsetHeight+'px'; pil.style.transform = `translateY(${y}px)`; }
const terbuka = () => sisi.classList.contains('open');
function menu(b){ if (b===terbuka()) return; sisi.classList.toggle('open',b); $('app').classList.toggle('menuBuka',b); $('menuBtn').setAttribute('aria-expanded',b); if (b){ letakPil(); $('tutupMenu').focus({preventScroll:true}); } else if (sempit.matches && sisi.contains(document.activeElement)) $('menuBtn').focus({preventScroll:true}); }
function rute(){
  let h = decodeURIComponent(location.hash.slice(1)); if (h==='belajar') h = 'dashboard'; const m = h.match(/^(dashboard|kelas-saya|studio|proyek|aktivitas|akun|kelola|kelas|masuk)(?:-(.+))?$/), app = m && !(m[1]==='kelas'&&!m[2]);
  $('landing').hidden = !!app; $('app').hidden = !app; B.berhenti();
  if (!app){ if (lama && h) $(h)?.scrollIntoView(); lama = null; document.title = 'kodiv.id'; return; }
  let [,v,x] = m; if (window.KODIV && !window.KODIV.user) v = 'masuk'; else if (v==='masuk') v = 'dashboard';
  for (const n of Object.keys(JUDUL)) $('v-'+n).hidden = n!==v; $('crumb').textContent = JUDUL[v];
  if (v==='dashboard') B.halamanDashboard(); if (v==='kelas-saya') B.halamanKelasSaya(); if (v==='aktivitas') B.halamanAktivitas(); if (v==='akun') B.halamanAkun(); if (v==='kelola') B.halamanKelola(); if (v==='masuk') window.KODIV.masuk($('v-masuk'));
  if (v==='kelas'){ const q = x.match(/^(.+?)(?:-m(\d+))?$/); B.halamanKelas(q[1],+q[2]||0); }
  if (v==='proyek') B.halamanProyek(p => { studio.bukaProyek(p); location.hash = '#studio'; });
  if (v==='studio'){ const naskah = x==='naskah'; studio.pilihTab(naskah?'suara':['semua','poster','video','suara','caption'].includes(x)?x:studio.keadaan().tab); if (naskah) $('ubahTeks').focus({preventScroll:true}); }
  const aktif = v==='kelas'?'kelas-saya':v; document.querySelectorAll('.nav a,.bawah a').forEach(a => { const on = a.hash==='#'+aktif; a.classList.toggle('on',on); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); });
  letakPil(); if (terbuka()) setTimeout(menu,170,false); // beri waktu pil meluncur dulu
  if (lama!==h) scrollTo(0,0); lama = h;
}
function diri(){ const n = S.nama.trim(), i = n?n.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase():'K', K = window.KODIV?.user; document.querySelectorAll('[data-inisial]').forEach(e => { e.textContent = i; }); document.querySelectorAll('[data-nama]').forEach(e => { e.textContent = n||'Member KODIV'; }); $('navKelola').hidden = !S.bolehKelola; letakPil(); $('peran').textContent = S.bolehKelola?'Pengelola':'Member KODIV'; $('kredit').hidden = !K; if (K) $('kredit').textContent = K.credits+' kredit AI'; }
addEventListener('hashchange',rute); addEventListener('kredit',diri);
addEventListener('praktik',e => { studio.isiPerintah(e.detail); location.hash = '#studio-semua'; });
$('menuBtn').onclick = () => menu(true); $('tirai').onclick = () => menu(false); $('tutupMenu').onclick = () => menu(false); sisi.addEventListener('click',e => { const a = e.target.closest('a'); if (a && (a.hash===location.hash || a.protocol==='mailto:' || a.hash==='#home')) menu(false); });
addEventListener('keydown',e => { if (e.key==='Escape' && terbuka()) menu(false); }); addEventListener('resize',() => { if (!sempit.matches) menu(false); letakPil(); }); document.fonts.ready.then(letakPil);
const cari = $('cari'), hasil = $('hasilCari');
cari.oninput = () => { const q = cari.value.toLowerCase().trim(); hasil.hidden = !q; if (!q) return; const L = []; for (const k of kelas()){ if ((k.judul+k.alat+k.jenis).toLowerCase().includes(q)) L.push([k.judul,'Kelas','#kelas-'+k.id]); k.materi.forEach((m,i) => { if (m.judul.toLowerCase().includes(q)) L.push([m.judul,k.alat,`#kelas-${k.id}-m${i+1}`]); }); } for (const [,n,d,h] of B.TOOLS) if ((n+d).toLowerCase().includes(q)) L.unshift([n,'AI Studio',h]); for (const p of S.proyek.values()) if (p.nama.toLowerCase().includes(q)) L.push([p.nama,'Proyek','#proyek']);
  hasil.innerHTML = L.slice(0,8).map(([a,b,h])=>`<a href="${esc(h)}">${esc(a)}<small>${esc(b)}</small></a>`).join('')||'<p>Tidak ada yang cocok. Coba kata lain.</p>'; };
cari.onkeydown = e => { if (e.key==='Enter') hasil.querySelector('a')?.click(); if (e.key==='Escape'){ cari.value = ''; hasil.hidden = true; } }; hasil.onclick = () => { cari.value = ''; hasil.hidden = true; }; addEventListener('click',e => { if (!e.target.closest('.search')) hasil.hidden = true; });
saatBerubah(j => { diri(); const h = $('app').hidden?'':lama; if (!h) return; if (['dashboard','kelas-saya','aktivitas'].includes(h) || h==='proyek' || (j!=='pribadi'&&!document.activeElement?.closest?.('#v-kelas,#v-kelola,#v-akun')&&/^(kelas|kelola)/.test(h))) rute(); });
diri(); rute(); siapData;
