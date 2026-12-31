import {ICONS} from './icons.js';
export const $ = id => document.getElementById(id);
export const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]||ICONS.sparkles}"/></svg>`;
export const jam = d => Math.floor(d/60)+':'+String(Math.floor(d%60)).padStart(2,'0');
export const slug = (s,ext) => (s||'kodiv').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)+'.'+ext;
export const pilihan = (el,o,v) => { el.innerHTML = Object.entries(o).map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join(''); if (v!=null) el.value = v; };
