// Kartu Rutinitas Produktif (desain dari pemilik). Dipakai di landing page dan dashboard.
const JADWAL = [
 ['06:00 – 08:00', 'Pagi Produktif', 'Dzikir, sarapan &amp; rencana'],
 ['08:00 – 12:00', 'Fokus Utama', 'Belajar &amp; buat karya'],
 ['12:00 – 14:00', 'Istirahat &amp; Dzuhur', 'Makan siang &amp; Qailulah'],
 ['14:00 – 17:00', 'Tugas Ringan', 'Eksplorasi AI Studio'],
 ['17:00 – 19:00', 'Refleksi Sore', 'Olahraga &amp; dzikir petang'],
 ['19:00 – 21:00', 'Keluarga &amp; Tenang', 'Makan malam &amp; murojaah'],
 ['21:00 – 23:00', 'Tidur Berkualitas', 'Istirahat 7-8 jam']];
const TOKOH = `<img src="img/tokoh.webp" width="720" height="768" alt="">`;
export const kartuRutinitas = (href,label) => `<div class="rutinWadah"><section class="rutin"><i class="kilau"></i><i class="kilau"></i><i class="kilau"></i><i class="kilau"></i>
<div class="rKepala"><span>kodiv.id • Workspace</span><span>${new Date().getFullYear()}</span></div>
<div class="rJam"><ol tabindex="0" aria-label="Jadwal harian">${JADWAL.map(([j,n,d])=>`<li><time>${j}</time><strong>${n}</strong><small>${d}</small></li>`).join('')}</ol></div>
<div class="rTokoh"><div class="rPusat" aria-hidden="true"></div>${TOKOH}</div>
<div class="rKaki"><h2>Bagaimana kita mengisi <span>24</span> jam dengan produktif &amp; berkah?</h2><p>Atur waktumu, maksimalkan karya kreatifmu di Kodiv.id</p><a class="btn primary" href="${href}">${label}</a></div></section></div>`;
