// Materi bawaan. Pemilik dapat menambah kelas atau menimpa kelas ini dari menu "Kelola kelas".
// Paragraf dipisah baris kosong; baris berawalan "- " menjadi daftar.
import {daftarVideo} from './video.js';
export const KELAS = [
{id:'dasar',judul:'Dasar Desain Grafis',alat:'Mulai dari sini',jenis:'Prinsip desain',warna:'#07566a',ikon:'ruler',
 ringkas:'Lima prinsip yang berlaku di aplikasi apa pun. Setiap pelajaran punya alat peraga yang bisa kamu geser.',
 materi:[
 {judul:'Kontras: supaya terbaca',menit:6,demo:'kontras',isi:`Kontras adalah beda terang-gelap antara tulisan dan latarnya. Inilah hal pertama yang menentukan poster terbaca atau dilewati, apalagi di layar HP yang silau.

Ukurannya disebut rasio kontras, dari 1 sampai 21. Pedoman aksesibilitas WCAG menyarankan minimal 4,5 untuk teks biasa dan minimal 3 untuk teks besar.

- Teks terang di atas foto? Tambahkan lapisan gelap transparan di antara keduanya.
- Beda warna saja tidak cukup. Merah dan hijau bisa sama gelapnya.
- Uji cepat: kecilkan layar sampai seukuran ibu jari. Judul harus tetap terbaca.`,
  tugas:'Geser terang teks pada alat peraga sampai rasionya melewati 4,5. Lalu buka salah satu poster lamamu dan perbaiki teks yang paling sulit dibaca.',
  kuis:{t:'Judul putih di atas foto langit cerah sulit dibaca. Apa perbaikan paling tepat?',o:['Mengganti jenis huruf judul','Menambah lapisan gelap di antara foto dan judul','Memiringkan judul supaya menonjol'],b:1,p:'Masalahnya ada pada kontras. Lapisan gelap transparan menurunkan terang latar tanpa menghilangkan foto.'},
  praktik:'Buat poster tips foto produk dengan HP, teks terang di atas latar gelap'},
 {judul:'Hierarki: apa yang dibaca dulu',menit:7,demo:'hierarki',isi:`Mata mencari yang paling menonjol lebih dulu. Hierarki berarti kamu yang mengatur urutannya: judul, lalu alasan peduli, lalu tindakan.

Alat paling mudah adalah ukuran. Kalau judul hanya sedikit lebih besar dari isi, keduanya terasa berebut. Buat bedanya jelas, misalnya dua sampai tiga kali lipat.

- Pilih satu hal yang paling penting. Hanya satu.
- Pakai tiga tingkat ukuran, jangan lebih.
- Tebal, warna, dan ruang kosong juga menaikkan tingkat, jadi tidak semuanya perlu besar.`,
  tugas:'Atur skala judul pada alat peraga sampai urutan bacanya langsung terasa. Catat perbandingannya dan pakai di desain berikutnya.',
  kuis:{t:'Poster acara memuat judul, tanggal, tempat, dan 6 nama pengisi. Mana yang paling masuk akal?',o:['Semua dibuat sama besar supaya adil','Judul paling besar, tanggal dan tempat sedang, nama kecil','Nama pengisi paling besar, judul paling kecil'],b:1,p:'Orang perlu tahu dulu acaranya apa, lalu kapan dan di mana. Rincian menyusul.'},
  praktik:'Buat poster kajian Sabtu pagi pukul 08.00 WIB di Masjid Al-Falah, judulnya paling menonjol'},
 {judul:'Jarak: beri ruang napas',menit:6,demo:'jarak',isi:`Benda yang berdekatan dianggap satu kelompok. Karena itu jarak sudah bisa menjelaskan hubungan tanpa garis atau kotak.

Aturannya sederhana: jarak di dalam kelompok harus lebih kecil daripada jarak antarkelompok. Tepi kanvas juga perlu ruang, sekitar 6 sampai 8 persen dari lebar.

- Tanggal dan tempat berdekatan, karena satu informasi.
- Tombol ajakan agak jauh, karena fungsinya berbeda.
- Kalau terasa sesak, hapus sesuatu sebelum mengecilkan huruf.`,
  tugas:'Geser jarak dalam dan jarak luar pada alat peraga. Temukan titik saat dua kelompok terlihat jelas terpisah.',
  kuis:{t:'Bagaimana menunjukkan bahwa harga milik produk tertentu tanpa garis?',o:['Mendekatkan harga ke produknya dan menjauhkan produk lain','Menaruh semua harga di bawah poster','Membuat semua jarak sama'],b:0,p:'Kedekatan menciptakan kelompok. Jarak yang sama rata membuat hubungan jadi kabur.'},
  praktik:'Buat poster daftar harga jasa desain logo, feed, dan banner'},
 {judul:'Perataan: garis yang tak terlihat',menit:5,demo:'rata',isi:`Setiap elemen sebaiknya sejajar dengan elemen lain. Garis bantu ini tidak terlihat, tetapi mata merasakannya sebagai kerapian.

Rata kiri paling mudah dibaca untuk teks lebih dari dua baris, karena awal setiap baris selalu di tempat yang sama. Rata tengah cocok untuk teks pendek dan suasana resmi.

- Pilih satu perataan utama dan pertahankan.
- Hindari mencampur rata kiri dan rata tengah dalam satu kelompok.
- Aktifkan garis bantu di aplikasimu, jangan mengandalkan perasaan.`,
  tugas:'Coba tiga perataan pada alat peraga dan baca teksnya dengan suara pelan. Rasakan mana yang paling lancar.',
  kuis:{t:'Teks empat baris berisi penjelasan kelas. Perataan mana yang paling nyaman dibaca?',o:['Rata tengah','Rata kanan','Rata kiri'],b:2,p:'Pada rata kiri, mata selalu kembali ke titik yang sama untuk memulai baris baru.'},
  praktik:'Buat poster lowongan admin media sosial, tata letak rata kiri yang rapi'},
 {judul:'Warna: satu memimpin',menit:7,demo:'warna',isi:`Desain pemula sering memakai lima warna yang sama kuatnya. Hasilnya ramai dan tidak ada yang diingat.

Pembagian 60-30-10 membantu: 60 persen warna utama, 30 persen warna pendukung, 10 persen warna aksen untuk hal yang harus diklik atau diingat.

- Mulai dari satu warna merek, lalu cari pendampingnya.
- Aksen paling efektif ketika jarang dipakai.
- Simpan kode warnanya supaya semua kontenmu terasa satu keluarga.`,
  tugas:'Geser rona pada alat peraga dan amati bagaimana aksen ikut berubah. Simpan satu kombinasi untuk akunmu.',
  kuis:{t:'Di mana warna aksen 10 persen paling berguna?',o:['Di seluruh latar','Di tombol ajakan atau angka penting','Di semua judul dan isi'],b:1,p:'Aksen bekerja karena langka. Letakkan di tempat yang ingin kamu tuju matanya.'},
  praktik:'Buat poster diskon 30% kue kering dengan satu warna aksen di harganya'}]},
{id:'canva',judul:'Mahir Poster dengan Canva',alat:'Canva',jenis:'Desain grafis',warna:'#2f86d6',ikon:'layout-grid',
 ringkas:'Dari ukuran kanvas sampai berkas siap unggah, tanpa bergantung pada template.',
 materi:[
 {judul:'Kanvas dan ukuran yang benar',menit:5,isi:`Tentukan dulu tempat tayangnya, baru ukurannya. Mengubah ukuran di akhir berarti menyusun ulang semuanya.

- Feed Instagram potret: 1080 × 1350 piksel.
- Story, Reels, dan status: 1080 × 1920 piksel.
- Cetak A4: 21 × 29,7 cm.

Buat desain baru dengan ukuran khusus, lalu nyalakan penggaris dan garis bantu. Tarik garis bantu dari penggaris, sekitar 80 piksel dari setiap tepi. Itulah batas aman teksmu.`,
  tugas:'Buat kanvas 1080 × 1350 dengan garis bantu 80 piksel di keempat sisi, lalu simpan sebagai kanvas kosong yang bisa disalin.',
  kuis:{t:'Kapan sebaiknya menentukan ukuran kanvas?',o:['Sebelum mulai menata','Setelah semua elemen jadi','Saat mengunduh'],b:0,p:'Ukuran menentukan komposisi. Mengubahnya belakangan membuat jarak dan skala berantakan.'},praktik:'Buat poster pembukaan kelas Canva untuk pemula'},
 {judul:'Memilih dan memasangkan huruf',menit:6,isi:`Satu keluarga huruf dengan beberapa ketebalan sudah cukup untuk hampir semua poster. Tebal untuk judul, sedang untuk isi.

Kalau ingin dua jenis huruf, pilih yang jelas berbeda perannya: satu berkarakter untuk judul, satu polos untuk isi.

- Rapatkan sedikit spasi huruf pada judul besar.
- Longgarkan jarak baris pada teks isi, sekitar 1,3 sampai 1,5.
- Hindari huruf kapital semua untuk kalimat panjang.`,
  tugas:'Tulis judul yang sama dengan tiga ketebalan dari satu keluarga huruf. Pilih yang paling cocok dengan pesannya.',
  kuis:{t:'Berapa jenis huruf yang aman untuk satu poster?',o:['Satu atau dua','Empat','Sebanyak mungkin supaya menarik'],b:0,p:'Semakin sedikit jenis huruf, semakin mudah menjaga keseragaman.'},praktik:'Buat poster kutipan motivasi belajar dengan tipografi besar'},
 {judul:'Foto, bingkai, dan lapisan',menit:7,isi:`Foto yang kuat bisa menggantikan banyak hiasan. Pilih foto dengan ruang kosong di satu sisi supaya teks punya tempat.

Bingkai memotong foto menjadi bentuk tertentu. Seret foto ke atasnya, lalu klik dua kali untuk menggeser posisi foto di dalamnya.

- Susun urutan lewat menu Posisi: foto di belakang, lapisan warna di tengah, teks di depan.
- Kelompokkan elemen yang selalu bergerak bersama.
- Kunci latar supaya tidak ikut tergeser.`,
  tugas:'Buat poster dengan satu foto penuh, satu lapisan gelap transparan, dan satu judul.',
  kuis:{t:'Urutan lapisan dari belakang ke depan yang tepat?',o:['Teks, foto, lapisan warna','Foto, lapisan warna, teks','Lapisan warna, teks, foto'],b:1,p:'Lapisan warna harus berada di antara foto dan teks supaya teks terbaca.'},praktik:'Buat poster kedai kopi baru buka di Makassar'},
 {judul:'Seragam dan siap unggah',menit:5,isi:`Akun yang dikenali punya pola yang berulang: warna, huruf, dan letak logo yang sama. Simpan ketiganya sebagai pedoman, lalu salin desain lama ketika membuat yang baru.

Sebelum mengunduh, periksa ejaan, tanggal, dan nomor kontak. Kesalahan paling mahal hampir selalu ada di teks.

- PNG untuk poster dengan teks dan bidang warna.
- JPG untuk desain yang didominasi foto.
- PDF cetak untuk percetakan.`,
  tugas:'Buat tiga poster dengan warna, huruf, dan letak logo yang sama. Lihat berdampingan: apakah terasa satu akun?',
  kuis:{t:'Format terbaik untuk poster dengan banyak teks di Instagram?',o:['PNG','PDF cetak','MP4'],b:0,p:'PNG menjaga tepi huruf tetap tajam.'},praktik:'Buat poster pengumuman libur kelas, tenang dan jelas'}]},
{id:'figma',judul:'Mahir Poster dengan Figma',alat:'Figma',jenis:'Desain grafis',warna:'#b0567f',ikon:'pen-tool',
 ringkas:'Dari mengenal Figma sampai praktik poster, langkah demi langkah lewat video.',
 materi:[
 {judul:'Frame dan kisi',menit:6,isi:`Frame adalah kanvas sekaligus wadah. Tekan F, lalu tentukan ukurannya di panel kanan, misalnya 1080 × 1350.

Tambahkan Layout grid berbentuk kolom pada frame. Empat kolom dengan margin 80 dan jarak 24 sudah cukup untuk poster.

- Tepi teks mengikuti tepi kolom.
- Gambar boleh melewati kolom kalau memang disengaja.
- Beri nama frame dan layer sejak awal.`,
  tugas:'Buat frame 1080 × 1350 dengan kisi 4 kolom, lalu letakkan judul selebar 4 kolom dan isi selebar 3 kolom.',
  kuis:{t:'Apa fungsi kisi kolom?',o:['Menghias latar','Memberi patokan tepi yang konsisten','Mengecilkan ukuran berkas'],b:1,p:'Kisi membuat perataan antarelemen konsisten tanpa menebak.'},praktik:'Buat poster webinar UI design untuk pemula'},
 {judul:'Auto layout tanpa pusing',menit:8,isi:`Auto layout menyusun isi frame otomatis. Pilih beberapa layer, tekan Shift + A. Sekarang jaraknya diatur oleh satu angka.

Ketika teks bertambah panjang, wadahnya ikut membesar. Tombol dan daftar poin paling terasa manfaatnya.

- Gap mengatur jarak antarisi.
- Padding mengatur jarak isi ke tepi wadah.
- Hug mengikuti isi, Fill mengisi ruang yang tersedia.`,
  tugas:'Buat satu tombol dengan auto layout, lalu ganti tulisannya menjadi lebih panjang. Tepinya harus tetap rapi.',
  kuis:{t:'Tombol harus melebar mengikuti tulisannya. Pengaturan apa yang dipakai?',o:['Fixed','Hug contents','Hidden'],b:1,p:'Hug membuat wadah mengikuti ukuran isinya.'},praktik:'Buat poster jadwal kelas mingguan dengan tiga poin'},
 {judul:'Komponen untuk seri konten',menit:7,isi:`Komponen adalah induk. Salinannya disebut instance. Ubah induk, semua salinan ikut berubah.

Ini sangat berguna untuk konten berseri: logo, label, dan tombol cukup dibuat sekali.

- Pilih elemen, lalu buat komponen dari menu di bagian atas.
- Teks pada instance tetap bisa diganti satu per satu.
- Simpan warna dan gaya teks sebagai style supaya bisa dipakai ulang.`,
  tugas:'Buat komponen label dan pakai di tiga poster. Ubah warnanya dari induk dan lihat ketiganya berubah.',
  kuis:{t:'Apa yang terjadi pada instance ketika induknya diubah?',o:['Ikut berubah','Terhapus','Tidak terpengaruh'],b:0,p:'Itulah gunanya komponen: satu perubahan untuk semua salinan.'},praktik:'Buat poster seri tips desain, bagian pertama: warna'}]},
{id:'capcut',judul:'Mahir Video dengan CapCut',alat:'CapCut',jenis:'Editing video',warna:'#1b2b36',ikon:'video',
 ringkas:'Video pendek yang ditonton sampai habis, disunting langsung dari HP.',
 materi:[
 {judul:'Tiga detik pertama',menit:5,isi:`Penonton memutuskan lanjut atau geser dalam beberapa detik pertama. Mulailah dari inti, bukan dari salam panjang atau logo.

- Ajukan masalah yang dikenali penonton.
- Tunjukkan hasil akhirnya dulu, lalu caranya.
- Tulis janji video dalam satu kalimat di layar.

Contoh: "Postermu terasa ramai? Hapus tiga hal ini."`,
  tugas:'Tulis lima kalimat pembuka untuk satu topik. Bacakan ke teman dan pilih yang membuatnya bertanya lanjutannya.',
  kuis:{t:'Pembuka mana yang paling kuat?',o:['Halo semua, kembali lagi di channel saya','Postermu sulit dibaca karena satu kesalahan ini','Sebelum mulai, jangan lupa ikuti akun ini'],b:1,p:'Kalimat itu langsung menyebut masalah penonton dan menjanjikan jawabannya.'},praktik:'Buat video tiga kesalahan poster yang membuat orang malas membaca'},
 {judul:'Memotong dan irama',menit:7,isi:`Buat proyek baru, atur rasio 9:16, lalu masukkan klip. Letakkan garis putar di titik potong, pilih klip, dan ketuk Pisahkan.

Buang jeda napas, kata "eee", dan bagian yang mengulang. Ganti gambar setiap kali gagasannya berganti.

- Potong tepat sebelum gerakan selesai supaya terasa mengalir.
- Jangan menumpuk transisi. Potongan langsung biasanya paling bersih.
- Dengarkan tanpa melihat layar: iramanya harus tetap enak.`,
  tugas:'Ambil rekaman satu menit dan pangkas menjadi 35 detik tanpa kehilangan isi.',
  kuis:{t:'Kapan sebaiknya mengganti gambar?',o:['Setiap 10 detik tepat','Saat gagasannya berganti','Hanya di akhir video'],b:1,p:'Pergantian gambar yang mengikuti gagasan membuat penonton lebih mudah menangkap isi.'},praktik:'Buat video cara memotong video supaya tidak membosankan'},
 {judul:'Keyframe: menggerakkan elemen',menit:8,isi:`Keyframe menyimpan posisi, ukuran, atau transparansi pada satu waktu. Buat dua keyframe dengan nilai berbeda, dan aplikasi mengisi gerakan di antaranya.

Letakkan garis putar, pilih teks, ketuk ikon keyframe. Majukan setengah detik, lalu ubah posisinya.

- Gerak masuk 0,3 sampai 0,6 detik sudah cukup.
- Pakai grafik kurva supaya gerakan melambat di akhir.
- Satu gerakan pada satu waktu.`,
  tugas:'Buat judul yang naik dari bawah dalam 0,5 detik dan berhenti dengan halus.',
  kuis:{t:'Berapa keyframe paling sedikit untuk membuat gerakan?',o:['Satu','Dua','Lima'],b:1,p:'Gerakan membutuhkan nilai awal dan nilai akhir.'},praktik:'Buat motion graphic menjelaskan apa itu keyframe'},
 {judul:'Suara, takarir, dan ekspor',menit:6,isi:`Banyak orang menonton tanpa suara, jadi takarir wajib ada. Pakai fitur takarir otomatis, lalu periksa satu per satu: nama dan istilah sering salah.

Suara narasi harus paling jelas. Kecilkan suara latar sampai kata-kata terdengar tanpa usaha.

- Letakkan takarir di atas area tombol aplikasi, tidak di tepi bawah.
- Ekspor 1080p, 30 fps sudah cukup untuk media sosial.
- Tonton sekali lagi di HP sebelum mengunggah.`,
  tugas:'Tambahkan takarir pada satu video dan perbaiki semua kata yang salah.',
  kuis:{t:'Mengapa takarir tidak ditaruh tepat di tepi bawah video 9:16?',o:['Tertutup tombol dan keterangan aplikasi','Membuat berkas lebih besar','Dilarang oleh CapCut'],b:0,p:'Antarmuka aplikasi media sosial menutupi bagian bawah video.'},praktik:'Buat video promosi kelas editing dengan narasi semangat'}]},
{id:'pixellab',judul:'Mahir Editing dengan PixelLab',alat:'PixelLab',jenis:'Desain di HP',warna:'#177c91',ikon:'smartphone',
 ringkas:'Dari alat dasar sampai flyer dan ilustrasi, seluruhnya dikerjakan di HP.',
 materi:[
 {judul:'Menyiapkan kanvas di HP',menit:5,isi:`Mulai dari ukuran gambar, bukan dari teks. Atur ukuran khusus 1080 × 1350 piksel, lalu pilih latar satu warna.

Kerjakan dengan urutan tetap supaya layar kecil tidak membingungkan: latar, gambar, bentuk, teks, logo.

- Nyalakan kisi bila tersedia untuk membantu meratakan.
- Kunci lapisan yang sudah selesai.
- Simpan proyeknya, bukan hanya gambarnya, supaya bisa disunting lagi.`,
  tugas:'Buat proyek 1080 × 1350 dengan latar polos dan simpan sebagai dasar untuk poster berikutnya.',
  kuis:{t:'Mengapa menyimpan proyek, bukan hanya gambar?',o:['Supaya bisa disunting lagi','Supaya warnanya lebih cerah','Supaya ukurannya lebih kecil'],b:0,p:'Gambar sudah menyatu, sedangkan proyek masih menyimpan setiap lapisan.'},praktik:'Buat poster jual beli HP bekas terpercaya'},
 {judul:'Huruf sendiri dan efek secukupnya',menit:6,isi:`PixelLab mendukung huruf yang kamu pasang sendiri. Periksa lisensinya dulu kalau dipakai untuk usaha.

Bayangan, garis tepi, dan efek 3D menggoda untuk dipakai bersamaan. Pilih satu saja, dan hanya kalau membantu keterbacaan.

- Bayangan lembut memisahkan teks dari foto.
- Garis tepi tebal membuat huruf kecil sulit dibaca.
- Efek 3D cocok untuk satu kata, bukan satu kalimat.`,
  tugas:'Buat judul tanpa efek apa pun yang tetap menonjol. Andalkan ukuran, tebal, dan ruang kosong.',
  kuis:{t:'Efek teks yang baik itu...',o:['Sebanyak mungkin','Satu, dan membantu keterbacaan','Selalu 3D'],b:1,p:'Efek adalah alat bantu baca. Kalau tidak membantu, hapus.'},praktik:'Buat poster ucapan selamat wisuda yang sederhana'},
 {judul:'Rapi sebelum dibagikan',menit:5,isi:`Kecilkan tampilan sampai seukuran gambar mini, lalu lihat apa yang pertama terbaca. Kalau bukan judulnya, perbaiki ukuran atau kontrasnya.

Periksa keempat tepi: adakah teks yang terlalu mepet? Samakan jarak kiri dan kanan.

- Simpan sebagai PNG dengan kualitas tertinggi.
- Kirim lewat WhatsApp sebagai dokumen supaya tidak dikompres.
- Simpan satu salinan tanpa teks untuk dipakai ulang.`,
  tugas:'Ambil satu poster lama, periksa dengan tiga langkah di atas, dan perbaiki dua hal.',
  kuis:{t:'Bagaimana mengirim poster lewat WhatsApp tanpa turun kualitas?',o:['Sebagai stiker','Sebagai dokumen','Sebagai tangkapan layar'],b:1,p:'Berkas yang dikirim sebagai dokumen tidak dikompres seperti foto biasa.'},praktik:'Buat poster undangan buka bersama warga RT 05'}]},
];
// kelas dengan video: video lebih dulu, lalu catatan ringkas (kuncinya tetap supaya kemajuan belajar lama tidak bergeser)
for (const k of KELAS) if (k.id==='figma'||k.id==='pixellab') k.materi = [...daftarVideo(k.id),...k.materi.map((m,i)=>({...m,kunci:String(i),bagian:'Catatan ringkas'}))];
