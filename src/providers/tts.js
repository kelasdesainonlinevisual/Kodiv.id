/*
  Penyedia suara: VoiceStudio (https://github.com/debpalash/VoiceStudio), dipanggil lewat API
  kompatibel OpenAI: POST /v1/audio/speech. VoiceStudio berjalan sebagai layanan terpisah dan tidak diubah.
*/
import { normalkan } from "../../public/js/g2p.js";
const JEDA = 0.3;
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

// Nama suara dari rancangan awal AI Studio tetap diterima.
const SUARA = { "Pria · Natural": "M1", "Pria · Tegas": "M3", "Wanita · Hangat": "F5", "Wanita · Ceria": "F4" };
const BAHASA = { "Bahasa Indonesia": "id", English: "en", "العربية": "ar" };
const CEPAT = { Pelan: 0.85, Normal: 1.05, Cepat: 1.25 };

export function siapkanInput(d) {
  return {
    text: d.text,
    voice: SUARA[d.voice] || d.voice || "M1",
    language: BAHASA[d.language] || d.language || "id",
    speed: typeof d.speed === "number" ? d.speed : CEPAT[d.speed] || 1.05,
    pause: d.pause ?? JEDA,
  };
}

// VoiceStudio menerima paling banyak 4096 karakter per permintaan; naskah panjang dipecah di batas kalimat.
export function pecahNaskah(teks, maks = 900) {
  const kalimat = teks.split(/\n+/).flatMap((p) => p.match(/[^.!?؟۔]+[.!?؟۔]*\s*/g) || []).map((s) => s.trim()).filter((s) => /\p{L}|\p{N}/u.test(s));
  const out = [];
  for (let k of kalimat) {
    while (k.length > maks) {
      let i = k.lastIndexOf(" ", maks);
      if (i < maks / 2) i = maks;
      out.push(k.slice(0, i).trim());
      k = k.slice(i).trim();
    }
    const akhir = out.length - 1;
    if (akhir >= 0 && out[akhir].length + k.length + 1 <= maks) out[akhir] += " " + k;
    else if (k) out.push(k);
  }
  return out;
}

export function bacaWav(buf) {
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") throw new Error("VoiceStudio tidak mengirim berkas WAV.");
  let o = 12, fmt = null;
  while (o + 8 <= buf.length) {
    const id = buf.toString("ascii", o, o + 4), n = buf.readUInt32LE(o + 4), isi = o + 8;
    if (id === "fmt ") {
      let kode = buf.readUInt16LE(isi);
      if (kode === 0xfffe && n >= 26) kode = buf.readUInt16LE(isi + 24);
      fmt = { kode, kanal: buf.readUInt16LE(isi + 2), sr: buf.readUInt32LE(isi + 4), bit: buf.readUInt16LE(isi + 14) };
    }
    if (id === "data") {
      if (!fmt || fmt.kode !== 1 || fmt.bit !== 16 || fmt.kanal !== 1) throw new Error("Format WAV dari VoiceStudio tidak didukung (butuh PCM 16-bit mono).");
      return { sr: fmt.sr, pcm: buf.subarray(isi, Math.min(buf.length, isi + n)) };
    }
    o = isi + n + (n % 2);
  }
  throw new Error("WAV dari VoiceStudio tidak lengkap.");
}
export function tulisWav(potongan, sr, jeda = JEDA) {
  const sunyi = Buffer.alloc(Math.round(sr * jeda) * 2);
  const data = Buffer.concat(potongan.flatMap((p, i) => (i ? [sunyi, p] : [p])));
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

async function satu(input, d) {
  const mesin = process.env.TTS_MODEL || "supertonic3";
  const headers = { "content-type": "application/json" };
  if (process.env.TTS_API_KEY) headers.authorization = `Bearer ${process.env.TTS_API_KEY}`;
  const body = JSON.stringify({
    model: mesin, input, language: d.language, speed: d.speed, response_format: "wav",
    // Nama M1..F5 milik Supertonic 3; mesin lain memakai suara bawaannya atau TTS_VOICE.
    voice: mesin === "supertonic3" ? d.voice : process.env.TTS_VOICE || "default",
    ...(mesin === "supertonic3" ? { num_step: 8 } : {}),
  });
  for (let coba = 0; ; coba++) {
    const r = await fetch(new URL("/v1/audio/speech", process.env.TTS_API_URL), { method: "POST", headers, body, signal: AbortSignal.timeout(300_000) });
    if (r.ok) return bacaWav(Buffer.from(await r.arrayBuffer()));
    const pesan = (await r.json().catch(() => null))?.error?.message || `HTTP ${r.status}`;
    // 429/503 berarti sedang sibuk atau model masih dimuat: tunggu sesuai Retry-After.
    if ((r.status === 429 || r.status === 503) && coba < 4) { await tidur(Math.min(30, Number(r.headers.get("retry-after")) || 5) * 1000); continue; }
    throw new Error(`VoiceStudio: ${pesan}`);
  }
}

export async function generateSpeech(d) {
  if (process.env.TTS_PROVIDER === "mock") return { mock: true };
  if (process.env.TTS_PROVIDER !== "voicestudio") throw new Error("TTS_PROVIDER harus 'voicestudio' atau 'mock'.");
  // angka, jam, rupiah, dan singkatan Indonesia dijadikan kata dulu supaya dibaca benar
  const teks = d.language === "id" ? d.text.split(/\n+/).map(normalkan).join("\n") : d.text;
  const bagian = pecahNaskah(teks);
  if (!bagian.length) throw new Error("Tidak ada kata yang bisa dibacakan.");
  const hasil = [];
  for (const b of bagian) hasil.push(await satu(b, d)); // berurutan supaya VoiceStudio tidak kewalahan
  if (hasil.some((h) => h.sr !== hasil[0].sr)) throw new Error("Laju suara antarbagian berbeda.");
  return { wav: tulisWav(hasil.map((h) => h.pcm), hasil[0].sr, d.pause) };
}
export async function cekSuara() {
  if (process.env.TTS_PROVIDER !== "voicestudio") return false;
  try { return (await fetch(new URL("/health", process.env.TTS_API_URL), { signal: AbortSignal.timeout(3000) })).ok; } catch { return false; }
}
