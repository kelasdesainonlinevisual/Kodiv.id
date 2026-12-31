// Mengubah nada (pitch) dan warna suara (formant) secara terpisah, metode TD-PSOLA.
// pitch 0.55 + formant 0.85 mengubah suara wanita menjadi suara pria.
export function ubahSuara(x, sr, pitch, formant){
  if (Math.abs(pitch-1) < .01 && Math.abs(formant-1) < .01) return x;
  const lo = Math.floor(sr/420), hi = Math.floor(sr/110), hop = Math.floor(sr*.008), win = hi*2;
  const nF = Math.ceil(x.length/hop)+1, per = new Float32Array(nF);
  for (let f = 0; f < nF; f++){
    const c = f*hop, a = Math.max(0, c-hi), b = Math.min(x.length-hi-1, a+win-hi);
    let e0 = 0; for (let i=a;i<b;i+=2) e0 += x[i]*x[i];
    if (b-a < hi/2 || e0/((b-a)/2) < 2e-5) continue;
    let best = 0, bl = 0; const r = [];
    for (let l=lo;l<=hi;l++){ let s=0,e1=0; for (let i=a;i<b;i+=2){ s += x[i]*x[i+l]; e1 += x[i+l]*x[i+l]; }
      const v = s/Math.sqrt(e0*e1+1e-9); r[l]=v; if (v>best){best=v;bl=l;} }
    if (best > .6){ for (let l=lo+1;l<bl*.7;l++) if (r[l]>best*.92 && r[l]>=r[l-1] && r[l]>=r[l+1]){bl=l;break;} per[f]=bl; }
  }
  const p2 = per.slice();
  for (let f=2; f<nF-2; f++){ const w=[per[f-2],per[f-1],per[f],per[f+1],per[f+2]].sort((a,b)=>a-b); p2[f]=w[2]; }
  const def = Math.floor(sr*.0055), at = i => p2[Math.min(nF-1, Math.round(i/hop))];
  // tanda analisis: tepat di puncak gelombang pada bagian bersuara
  const marks = []; let t = 0;
  while (t < x.length){
    const P = at(t), v = P>0, T = v ? P : def;
    if (v){ const prev = marks.length ? marks[marks.length-1] : null, w = prev&&prev.v ? T*.25 : T*.5; let m=t,mv=-9;
      for (let i=Math.max(0,Math.floor(t-w)); i<Math.min(x.length,t+w); i++) if (x[i]>mv){mv=x[i];m=i;} t = m; }
    if (marks.length && t <= marks[marks.length-1].t) t = marks[marks.length-1].t + Math.floor(T/2);
    marks.push({t, T, v}); t += T;
  }
  const y = new Float32Array(x.length), norm = new Float32Array(x.length); let s = 0, k = 0;
  while (s < x.length && k < marks.length){
    while (k+1 < marks.length && Math.abs(marks[k+1].t-s) <= Math.abs(marks[k].t-s)) k++;
    const m = marks[k], f = m.v ? formant : 1 + (formant-1)*.4, L = Math.floor(m.T/f);
    for (let i=-L; i<=L; i++){ const o = Math.round(s)+i; if (o<0||o>=y.length) continue;
      const q = m.t+i*f, j = Math.floor(q); if (j<0||j+1>=x.length) continue;
      const w = .5+.5*Math.cos(Math.PI*i/L); y[o] += w*(x[j]+(x[j+1]-x[j])*(q-j)); norm[o] += w; }
    s += m.v ? m.T/pitch : m.T;
  }
  for (let i=0;i<y.length;i++) if (norm[i]>1) y[i]/=norm[i];
  return y;
}
