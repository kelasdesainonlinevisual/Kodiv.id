// Teks Indonesia -> fonem IPA untuk model suara.
// lex hanya berisi kata yang pelafalannya menyimpang dari aturan di bawah.
const V = /[aiueoəɛɔɪʊ]/;
const DI = [['ngg','ŋɡ'],['ng','ŋ'],['ny','ɲ'],['sy','ç'],['kh','x'],['ph','f'],['th','t']];
const ONE = {c:'tʃ',j:'dʒ',y:'j',g:'ɡ',x:'ks',q:'k',"'":'',"’":'','-':''};

export function ruleIPA(w){
  let out = [], i = 0;
  while (i < w.length){
    const d = DI.find(([a]) => w.startsWith(a, i));
    if (d){ out.push(...(d[0]==='ngg' ? ['ŋ','ɡ'] : [d[1]])); i += d[0].length; continue; }
    const c = w[i], n = w[i+1];
    if (c==='a' && n==='i' && !V.test(w[i+2]||'')){ out.push('aɪ'); i += 2; continue; }
    if (c==='a' && n==='u' && !V.test(w[i+2]||'')){ out.push('aʊ'); i += 2; continue; }
    if (c==='e'){ out.push('ə'); i++; continue; }
    out.push(c in ONE ? ONE[c] : c); i++;
  }
  const vs = out.map((p,k) => V.test(p[0]) ? k : -1).filter(k => k >= 0);
  if (vs.length){ let k = vs.length > 1 ? vs[vs.length-2] : vs[0];
    if (vs.length > 1 && out[k]==='ə') k = vs[vs.length-1];
    out[k] = 'ˈ' + out[k]; }
  return out.join('');
}

const SAT = ['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
export function terbilang(n){
  n = Math.floor(n);
  const s = (k, unit, kata) => { const r = n % unit; return kata + (r ? ' ' + terbilang(r) : ''); };
  if (n < 12) return SAT[n];
  if (n < 20) return SAT[n-10] + ' belas';
  if (n < 100) return s(0, 10, SAT[Math.floor(n/10)] + ' puluh');
  if (n < 200) return s(0, 100, 'seratus');
  if (n < 1000) return s(0, 100, SAT[Math.floor(n/100)] + ' ratus');
  if (n < 2000) return s(0, 1000, 'seribu');
  if (n < 1e6) return s(0, 1e3, terbilang(n/1e3) + ' ribu');
  if (n < 1e9) return s(0, 1e6, terbilang(n/1e6) + ' juta');
  if (n < 1e12) return s(0, 1e9, terbilang(n/1e9) + ' miliar');
  return String(n).split('').map(d => SAT[+d]).join(' ');
}
const HURUF = {a:'a',b:'be',c:'ce',d:'de',e:'e',f:'ef',g:'ge',h:'ha',i:'i',j:'je',k:'ka',l:'el',m:'em',n:'en',o:'o',p:'pe',q:'ki',r:'er',s:'es',t:'te',u:'u',v:'fe',w:'we',x:'eks',y:'ye',z:'zet'};

export function normalkan(t){
  return t.normalize('NFKC')
    .replace(/[\p{Extended_Pictographic}\uFE0F*_#~`]/gu,' ')
    .replace(/Rp\.?\s?(\d[\d.]*)(\s?(?:ribu|juta|miliar))?/gi,(m,a,b)=>a.replace(/\.+$/,'')+(b||'')+' rupiah')
    .replace(/(\d{1,2})[.:](\d{2})\s?(?=WIB|WITA|WIT)/g,(m,a,b)=>+b? `${+a} lewat ${+b} menit `:`${+a} `)
    .replace(/\b(WIB|WITA|WIT|SWT|SAW)\b/g,m=>({WIB:'waktu indonesia barat',WITA:'waktu indonesia tengah',WIT:'waktu indonesia timur',SWT:'subhanahu wataala',SAW:'shallallahu alaihi wasallam'}[m]))
    .replace(/\d{1,3}(?:\.\d{3})+(?!\d)/g,m=>m.replace(/\./g,''))
    .replace(/(\d+),(\d+)/g,(m,a,b)=>terbilang(+a)+' koma '+[...b].map(d=>SAT[+d]).join(' '))
    .replace(/\b0\d{5,}\b/g,m=>[...m].map(d=>SAT[+d]).join(' '))
    .replace(/%/g,' persen').replace(/&/g,' dan ').replace(/\+/g,' plus ').replace(/@/g,' at ')
    .replace(/\d+/g,m=>terbilang(+m))
    .replace(/\b[A-Z]{2,5}\b/g,m=>/[AIUEO]/.test(m)&&m.length>3||m.length>3?m:/^[^AIUEO]+$|^(AI|UI|UX|IG|HP|FB)$/.test(m)?[...m.toLowerCase()].map(c=>HURUF[c]).join(' '):m)
    .replace(/(\w)\.(\w)/g,'$1 titik $2')
    .replace(/[“”"()\[\]{}<>|\\/=]/g,' ').replace(/[—–]/g,', ').replace(/…/g,'.')
    .replace(/\s+/g,' ').trim();
}
export function kalimat(t){
  const out = [];
  for (const par of t.split(/\n+/)){
    const n = normalkan(par); if (!n) continue;
    for (let s of n.match(/[^.!?;:]+[.!?;:]*/g) || []){
      s = s.trim(); if (!/[\p{L}]/u.test(s)) continue;
      while (s.length > 220){ let k = s.lastIndexOf(',', 220); if (k < 60) k = s.lastIndexOf(' ', 200); if (k < 1) k = 200;
        out.push(s.slice(0,k+1).trim()); s = s.slice(k+1).trim(); }
      if (s) out.push(s);
    }
  }
  return out;
}
export function keIPA(s, lex){
  let r = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[a-z'’-]+/g, w => w.split('-').filter(Boolean).map(p => lex[p] || ruleIPA(p)).join('-'));
  if (!/[.!?]$/.test(r)) r = r.replace(/[,;:]*$/,'') + (/,$/.test(s) ? ',' : '.');
  return r;
}
