# KODIV

Platform belajar desain dengan AI Studio: landing page, dashboard member, kelas, text to voice, motion graphic, dan poster. Suaranya dari [VoiceStudio](https://github.com/debpalash/VoiceStudio).

```
browser member ──> KODIV (Node.js, folder ini) ──> VoiceStudio (suara)
                                              └──> Claude API (naskah, poster, papan cerita)
```

Video dan poster dibuat di browser member, jadi server tidak perlu GPU.

## Menjalankan dengan Docker

1. `cp .env.example .env`, lalu isi `JWT_SECRET`, `TTS_API_KEY` (kunci acak buatan sendiri), dan `ANTHROPIC_API_KEY`.
2. `docker compose up -d --build`
3. Pasang mesin suara, sekali saja. Buka `http://localhost:3900` di server (dari komputer lain: `ssh -L 3900:localhost:3900 user@server`), masuk dengan `TTS_API_KEY`, lalu buka **Model Catalogue**, pilih **Supertonic-3**, tekan **Install**, baca lisensinya, dan setujui bila cocok.
4. Buka `http://localhost:4000`, daftar, lalu jadikan akun Anda pengelola:
   `docker compose exec kodiv node skrip/anggota.js admin email@anda.id`
5. Pasang domain dan HTTPS di depan port 4000 (Caddy atau Nginx), lalu isi `TRUST_PROXY=1`. Jangan membuka port 3900 ke internet.

## Menjalankan tanpa Docker

Butuh Node.js 20 ke atas dan VoiceStudio yang sudah berjalan di `http://127.0.0.1:3900`.

```bash
npm install
cp .env.example .env    # isi JWT_SECRET dan ANTHROPIC_API_KEY
npm start               # http://localhost:4000
npm run anggota -- admin email@anda.id
```

Belum punya VoiceStudio? Isi `TTS_PROVIDER=mock`. Semua halaman tetap bisa dicoba, hanya suaranya yang tidak dibuat dan kreditnya dikembalikan.

## Memasang sebagai aplikasi

Setelah berjalan di domain dengan HTTPS, KODIV bisa dipasang dengan logonya sendiri:

- **Android, Windows, ChromeOS:** menu Chrome atau Edge, lalu **Instal aplikasi**.
- **iPhone dan iPad:** Safari, tombol Bagikan, lalu **Tambah ke Layar Utama**.
- **Mac:** Safari, menu File, lalu **Tambahkan ke Dock**.

Ikonnya ada di `public/ikon` dan `public/favicon.ico`, daftarnya di `public/manifest.webmanifest`.

## GitHub

- `.env` dan folder `data` sengaja tidak ikut. Jangan pernah memasukkan kunci API ke repositori.
- `public/js/video.js` memuat tautan video kelas, termasuk yang berstatus Tidak Publik. Pakai repositori **Private** bila kelasnya berbayar.
- GitHub Pages hanya menampilkan halaman statis. Akun member, kredit, suara, dan AI membutuhkan server ini.

## Mengelola member

| Perintah | Fungsi |
|---|---|
| `npm run anggota -- admin EMAIL` | jadikan pengelola, bisa mengubah kelas |
| `npm run anggota -- kredit EMAIL 100` | tambah 100 kredit |
| `npm run anggota -- sandi EMAIL` | buat kata sandi sementara |

## Biaya kredit

| Proses | Kredit |
|---|---|
| Text to Voice | 1 per 500 karakter |
| Satu Perintah | 5, ditambah 1 untuk suara setiap adegan |
| Motion Graphic | 5 |
| Ubah poster atau video | 2 |
| Naskah atau caption | 1 |

Proses yang gagal mengembalikan kredit secara otomatis, satu kali saja per proses.

## API

Semua kecuali `/health`, `/api/config`, `/api/courses` (GET), register, dan login memerlukan `Authorization: Bearer <token>`.

| Metode | Alamat | Fungsi |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | daftar, masuk |
| POST | `/api/auth/password`, `/api/auth/logout-all` | ganti kata sandi, keluar dari semua perangkat |
| GET, PATCH | `/api/me` | profil |
| GET | `/api/me/credits` | saldo dan riwayat kredit |
| POST | `/api/tts/generate` | mulai membuat suara, membalas `jobId` |
| POST | `/api/motion/jobs` | mulai menyusun papan cerita |
| GET | `/api/jobs`, `/api/jobs/:id` | riwayat, status proses |
| GET | `/api/files/:id` | berkas WAV milik sendiri |
| POST | `/api/ai` | perintah studio lainnya |
| GET, PUT, DELETE | `/api/docs/:id` | proyek dan kemajuan member |
| GET, PUT | `/api/courses/:id` | kelas (PUT khusus pengelola) |

Bentuk permintaan TTS dan motion dari starter lama tetap diterima.

## Lisensi yang perlu diperhatikan

- **VoiceStudio** berlisensi AGPL-3.0. KODIV memanggilnya sebagai layanan terpisah tanpa mengubah kodenya. Bila Anda mengubah VoiceStudio dan memakainya untuk member, kode hasil perubahan itu harus dibuka untuk mereka.
- **Supertonic 3** (mesin bawaan di sini) memakai OpenRAIL-M: ada pembatasan pemakaian, misalnya meniru orang dan konten menyesatkan.
- **OmniVoice**, mesin bawaan VoiceStudio, memakai CC-BY-NC, jadi tidak untuk layanan berbayar.

- **Di browser:** lamejs (LGPL-3.0), mp4-muxer (MIT), ikon Lucide (ISC), huruf DM Sans (OFL).

Ini ringkasan, bukan nasihat hukum. Baca lisensi aslinya sebelum menjual layanan.

## Sebelum dibuka untuk umum

- Verifikasi email dan lupa kata sandi lewat email belum ada. Sementara, pakai `npm run anggota -- sandi`.
- SQLite cukup untuk satu server. Cadangkan folder `data` setiap hari. Pindah ke PostgreSQL bila nanti memakai beberapa server.
- Suara dibuat bergiliran. Bila antrean panjang, tambah server VoiceStudio.
- Siapkan kebijakan privasi: naskah dan foto member dikirim ke Claude API saat memakai AI.

## Uji

`npm test` menjalankan alur daftar, suara, kredit, dan hak akses terhadap VoiceStudio tiruan.
