import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "./db.js";
import { requireAuth, requireAdmin, signToken } from "./auth.js";
import { debitCredits, refundCredits } from "./credits.js";
import { generateSpeech, siapkanInput, cekSuara } from "./providers/tts.js";
import { submitMotionJob } from "./providers/motion.js";
import { mintaAI, adaAI } from "./providers/ai.js";
import { PROMPT } from "../public/js/prompt.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24 || process.env.JWT_SECRET.startsWith("replace-with"))
  throw new Error("JWT_SECRET wajib diisi dengan string acak minimal 24 karakter.");

const akar = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const FILES = path.resolve(process.env.FILES_PATH || "./data/audio");
fs.mkdirSync(FILES, { recursive: true });
const MAKS = Number(process.env.TTS_MAX_CHARS || 20000), HARI = Number(process.env.FILE_DAYS || 7);
// Job yang terputus karena server mati: tandai gagal dan kembalikan kreditnya.
for (const j of db.prepare("SELECT * FROM jobs WHERE status='processing'").all()) gagalkan(j.id, j.user_id, j.credit_cost, "Server dimulai ulang.");
function gagalkan(id, userId, amount, pesan) {
  db.transaction(() => {
    if (amount > 0 && db.prepare("SELECT 1 FROM credit_ledger WHERE job_id=? AND amount<0").get(id) && !db.prepare("SELECT 1 FROM credit_ledger WHERE job_id=? AND amount>0").get(id))
      refundCredits({ userId, jobId: id, amount, reason: "Refund proses gagal" });
    db.prepare("UPDATE jobs SET status='failed',error_message=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").run(String(pesan).slice(0, 300), id);
  })();
}

export const app = express();
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"], scriptSrc: ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'"], styleSrc: ["'self'", "'unsafe-inline'"], fontSrc: ["'self'", "data:"],
  imgSrc: ["'self'", "data:", "blob:"], mediaSrc: ["'self'", "blob:"], workerSrc: ["'self'", "blob:"], connectSrc: ["'self'"],
  upgradeInsecureRequests: process.env.NODE_ENV === "production" ? [] : null } } }));
app.use(cors({ origin: process.env.APP_ORIGIN?.split(",").map((s) => s.trim()) || false }));
app.use("/api", rateLimit({ windowMs: 60_000, limit: 240, standardHeaders: true, legacyHeaders: false }));
const batasMasuk = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." } });
const batasAI = rateLimit({ windowMs: 60_000, limit: 20, keyGenerator: (r) => String(r.userId), message: { error: "Terlalu sering. Tunggu sebentar." } });
app.use("/api/ai", express.json({ limit: "6mb" }));
app.use(express.json({ limit: "1mb" }));

const publik = (u) => ({ id: u.id, name: u.name, email: u.email, credits: u.credits, role: u.role });
const kredit = (id) => db.prepare("SELECT credits FROM users WHERE id=?").get(id).credits;
const bungkus = (f) => (req, res, next) => Promise.resolve(f(req, res, next)).catch(next);

app.get("/health", (_q, res) => res.json({ ok: true, service: "kodiv-api" }));
app.get("/api/config", bungkus(async (_q, res) => res.json({ name: "KODIV", ai: adaAI(), voice: await cekSuara(), voiceEngine: process.env.TTS_MODEL || "supertonic3", maxChars: MAKS, register: process.env.OPEN_REGISTRATION !== "false" })));

const daftar = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(180), password: z.string().min(8).max(72) });
app.post("/api/auth/register", batasMasuk, bungkus(async (req, res) => {
  if (process.env.OPEN_REGISTRATION === "false") return res.status(403).json({ error: "Pendaftaran sedang ditutup." });
  const p = daftar.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Isi nama, email yang benar, dan kata sandi 8 sampai 72 karakter." });
  const email = p.data.email.toLowerCase(), hash = await bcrypt.hash(p.data.password, 12);
  try {
    const i = db.prepare("INSERT INTO users (name,email,password_hash,credits) VALUES (?,?,?,?)").run(p.data.name, email, hash, Number(process.env.START_CREDITS || 120));
    const user = db.prepare("SELECT * FROM users WHERE id=?").get(i.lastInsertRowid);
    res.status(201).json({ token: signToken(user), user: publik(user) });
  } catch (e) {
    if (e.code === "SQLITE_CONSTRAINT_UNIQUE") return res.status(409).json({ error: "Email sudah terdaftar." });
    throw e;
  }
}));
const HASH_KOSONG = bcrypt.hashSync(randomUUID(), 12); // waktu balasan sama untuk email yang tidak terdaftar
app.post("/api/auth/login", batasMasuk, bungkus(async (req, res) => {
  const p = z.object({ email: z.string().max(180), password: z.string().max(200) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Isi email dan kata sandi." });
  const user = db.prepare("SELECT * FROM users WHERE email=?").get(p.data.email.trim().toLowerCase());
  const cocok = await bcrypt.compare(p.data.password, user?.password_hash || HASH_KOSONG);
  if (!user || !cocok) return res.status(401).json({ error: "Email atau kata sandi salah." });
  res.json({ token: signToken(user), user: publik(user) });
}));
app.post("/api/auth/logout-all", requireAuth, (req, res) => { db.prepare("UPDATE users SET token_version=token_version+1 WHERE id=?").run(req.userId); res.json({ ok: true }); });
app.post("/api/auth/password", requireAuth, batasMasuk, bungkus(async (req, res) => {
  const p = z.object({ old: z.string().max(200), password: z.string().min(8).max(72) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Kata sandi baru minimal 8 karakter." });
  const user = db.prepare("SELECT * FROM users WHERE id=?").get(req.userId);
  if (!(await bcrypt.compare(p.data.old, user.password_hash))) return res.status(401).json({ error: "Kata sandi lama salah." });
  db.prepare("UPDATE users SET password_hash=?,token_version=token_version+1 WHERE id=?").run(await bcrypt.hash(p.data.password, 12), user.id);
  res.json({ token: signToken({ ...user, token_version: user.token_version + 1 }) });
}));

app.get("/api/me", requireAuth, (req, res) => res.json({ user: publik(db.prepare("SELECT * FROM users WHERE id=?").get(req.userId)) }));
app.patch("/api/me", requireAuth, (req, res) => {
  const p = z.object({ name: z.string().trim().min(2).max(80) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Nama minimal 2 karakter." });
  db.prepare("UPDATE users SET name=? WHERE id=?").run(p.data.name, req.userId);
  res.json({ ok: true });
});
app.get("/api/me/credits", requireAuth, (req, res) => res.json({ credits: kredit(req.userId), ledger: db.prepare("SELECT amount,reason,created_at FROM credit_ledger WHERE user_id=? ORDER BY id DESC LIMIT 50").all(req.userId) }));

// Proyek, kemajuan belajar, dan aktivitas milik member
const idDok = z.string().regex(/^[A-Za-z0-9_-]{1,60}$/);
app.get("/api/docs", requireAuth, (req, res) => res.json({ docs: db.prepare("SELECT id,body FROM member_docs WHERE user_id=?").all(req.userId).map((d) => ({ id: d.id, data: JSON.parse(d.body) })) }));
app.put("/api/docs/:id", requireAuth, (req, res) => {
  if (!idDok.safeParse(req.params.id).success || typeof req.body !== "object") return res.status(400).json({ error: "Data tidak valid." });
  const ada = db.prepare("SELECT 1 FROM member_docs WHERE user_id=? AND id=?").get(req.userId, req.params.id);
  if (!ada && db.prepare("SELECT COUNT(*) n FROM member_docs WHERE user_id=?").get(req.userId).n >= 300) return res.status(409).json({ error: "Proyek sudah penuh (300). Hapus yang lama dulu." });
  db.prepare("INSERT INTO member_docs (user_id,id,body) VALUES (?,?,?) ON CONFLICT(user_id,id) DO UPDATE SET body=excluded.body,updated_at=CURRENT_TIMESTAMP").run(req.userId, req.params.id, JSON.stringify(req.body));
  res.json({ ok: true });
});
app.delete("/api/docs/:id", requireAuth, (req, res) => { db.prepare("DELETE FROM member_docs WHERE user_id=? AND id=?").run(req.userId, req.params.id); res.json({ ok: true }); });

app.get("/api/courses", (_q, res) => res.json({ courses: db.prepare("SELECT id,body FROM courses").all().map((c) => ({ id: c.id, data: JSON.parse(c.body) })) }));
app.put("/api/courses/:id", requireAuth, requireAdmin, (req, res) => {
  if (!idDok.safeParse(req.params.id).success) return res.status(400).json({ error: "Data tidak valid." });
  db.prepare("INSERT INTO courses (id,body) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body,updated_at=CURRENT_TIMESTAMP").run(req.params.id, JSON.stringify(req.body));
  res.json({ ok: true });
});

app.get("/api/jobs", requireAuth, (req, res) => res.json({ jobs: db.prepare("SELECT id,type,status,input_json,result_url,error_message,credit_cost,created_at,updated_at FROM jobs WHERE user_id=? ORDER BY created_at DESC LIMIT 50").all(req.userId).map(({ input_json, ...j }) => ({ ...j, input: JSON.parse(input_json) })) }));
app.get("/api/jobs/:id", requireAuth, (req, res) => {
  const j = db.prepare("SELECT id,type,status,result_url,result_json,error_message,credit_cost FROM jobs WHERE id=? AND user_id=?").get(req.params.id, req.userId);
  if (!j) return res.status(404).json({ error: "Proses tidak ditemukan." });
  const { result_json, ...sisa } = j;
  res.json({ job: { ...sisa, result: result_json ? JSON.parse(result_json) : null }, credits: kredit(req.userId) });
});
app.get("/api/files/:id", requireAuth, (req, res) => {
  const j = db.prepare("SELECT id FROM jobs WHERE id=? AND user_id=? AND type='tts' AND status='completed'").get(req.params.id, req.userId);
  const f = j && path.join(FILES, j.id + ".wav");
  if (!f || !fs.existsSync(f)) return res.status(404).json({ error: "Berkas sudah tidak ada." });
  res.type("audio/wav").set("cache-control", "private, max-age=3600").sendFile(f);
});

function mulaiJob(req, res, { type, input, cost, reason, kerja }) {
  const id = randomUUID();
  if (db.prepare("SELECT COUNT(*) n FROM jobs WHERE user_id=? AND status='processing'").get(req.userId).n >= 3) return res.status(429).json({ error: "Masih ada 3 proses berjalan. Tunggu salah satunya selesai." });
  try {
    db.transaction(() => {
      db.prepare("INSERT INTO jobs (id,user_id,type,status,input_json,credit_cost) VALUES (?,?,?,'processing',?,?)").run(id, req.userId, type, JSON.stringify(input), cost);
      debitCredits({ userId: req.userId, jobId: id, amount: cost, reason });
    })();
  } catch (e) {
    if (e.message === "INSUFFICIENT_CREDITS") return res.status(402).json({ error: `Kredit tidak cukup. Proses ini butuh ${cost} kredit.` });
    throw e;
  }
  const userId = req.userId;
  kerja(id).then((r) => {
    if (r?.mock) { gagalkan(id, userId, cost, "Penyedia belum dikonfigurasi."); db.prepare("UPDATE jobs SET status='needs_provider' WHERE id=?").run(id); return; }
    db.prepare("UPDATE jobs SET status='completed',result_url=?,result_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").run(r.url || null, r.json ? JSON.stringify(r.json) : null, id);
  }).catch((e) => { console.error(`job ${id} gagal:`, e.message); gagalkan(id, userId, cost, e.message); });
  res.status(202).json({ jobId: id, status: "processing", creditCost: cost, credits: kredit(userId) });
}
// Naskah dibacakan satu per satu; antrean menjaga beban VoiceStudio.
let antre = Promise.resolve();
const bergiliran = (f) => (antre = antre.then(f, f));

app.post("/api/tts/generate", requireAuth, bungkus(async (req, res) => {
  const p = z.object({
    text: z.string().trim().min(1).max(MAKS),
    voice: z.string().max(80).default("M1"),
    language: z.string().max(40).default("id"),
    speed: z.union([z.enum(["Normal", "Pelan", "Cepat"]), z.number().min(0.5).max(2)]).default("Normal"),
    style: z.string().max(80).optional(),
    pause: z.number().min(0).max(2).optional(),
  }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: `Naskah kosong, lebih dari ${MAKS} karakter, atau pengaturan suara tidak valid.` });
  const input = siapkanInput(p.data);
  mulaiJob(req, res, { type: "tts", input: p.data, cost: Math.max(1, Math.ceil(p.data.text.length / 500)), reason: "Text to Voice",
    kerja: (id) => bergiliran(async () => {
      const r = await generateSpeech(input);
      if (r.mock) return r;
      await fs.promises.writeFile(path.join(FILES, id + ".wav"), r.wav);
      return { url: `/api/files/${id}` };
    }) });
}));

app.post("/api/motion/jobs", requireAuth, batasAI, bungkus(async (req, res) => {
  const p = z.object({
    prompt: z.string().trim().min(8).max(1500),
    visualStyle: z.string().max(80).default("Modern minimalis"),
    duration: z.enum(["5 detik", "10 detik", "15 detik", "30 detik", "60 detik"]).default("15 detik"),
    ratio: z.enum(["9:16", "4:5", "1:1", "16:9"]).default("9:16"),
    quality: z.string().max(40).optional(), theme: z.string().max(20).optional(),
  }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Prompt atau pengaturan motion tidak valid." });
  mulaiJob(req, res, { type: "motion", input: p.data, cost: Number(process.env.COST_MOTION || 5), reason: "Motion Graphic", kerja: async () => { const r = await submitMotionJob(p.data); return r.mock ? r : { json: r }; } });
}));

// Perintah lain ke AI: paket lengkap, penyuntingan poster/video, naskah, dan caption
const BIAYA = { semua: 5, videoBaru: 5, poster: 2, video: 2, naskah: 1 };
app.post("/api/ai", requireAuth, batasAI, bungkus(async (req, res) => {
  const p = z.object({
    kind: z.enum(Object.keys(PROMPT)), data: z.object({ perintah: z.string().trim().min(1).max(4000) }).passthrough(),
    photo: z.object({ type: z.enum(["image/jpeg", "image/png", "image/webp"]), data: z.string().max(5_500_000) }).optional(),
  }).safeParse(req.body);
  if (!p.success || JSON.stringify(p.data.data).length > 200_000) return res.status(400).json({ error: "Perintah tidak valid." });
  if (!adaAI()) return res.status(503).json({ error: "AI belum dikonfigurasi di server.", code: "none" });
  const id = "ai-" + randomUUID(), cost = BIAYA[p.data.kind];
  try { debitCredits({ userId: req.userId, jobId: id, amount: cost, reason: "AI: " + p.data.kind }); }
  catch (e) { if (e.message === "INSUFFICIENT_CREDITS") return res.status(402).json({ error: `Kredit tidak cukup. Perintah ini butuh ${cost} kredit.` }); throw e; }
  try { res.json({ result: await mintaAI(p.data.kind, p.data.data, p.data.photo), credits: kredit(req.userId) }); }
  catch (e) {
    refundCredits({ userId: req.userId, jobId: id, amount: cost, reason: "Refund AI gagal" });
    console.error("AI gagal:", e.message);
    res.status(502).json({ error: e.kode === "rate_limited" ? "AI sedang sibuk. Coba lagi sebentar." : "AI gagal menjawab. Kredit dikembalikan." });
  }
}));

app.use("/api", (_q, res) => res.status(404).json({ error: "Alamat API tidak ditemukan." }));
app.use(express.static(path.join(akar, "public"), { maxAge: "1h" }));
app.use((err, _q, res, _n) => {
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Data terlalu besar." });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Data tidak terbaca." });
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan pada server." });
});

// Hapus audio lama
const sapu = () => { const batas = Date.now() - HARI * 864e5; for (const f of fs.readdirSync(FILES)) { const p = path.join(FILES, f); if (f.endsWith(".wav") && fs.statSync(p).mtimeMs < batas) fs.rmSync(p, { force: true }); } };
sapu(); setInterval(sapu, 36e5).unref();

const port = Number(process.env.PORT || 4000);
export const server = app.listen(port, () => console.log(`KODIV berjalan di http://localhost:${server.address().port}`));
