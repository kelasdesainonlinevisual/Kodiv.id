// Menguji alur lengkap terhadap VoiceStudio tiruan yang mengikuti kontrak /v1/audio/speech.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { tulisWav, pecahNaskah, bacaWav, siapkanInput } from "../src/providers/tts.js";

const permintaan = []; let sibuk = 1, rusak = false;
const vs = http.createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)).on("end", () => {
  if (q.url === "/health") return r.end("{}");
  if (rusak) { r.writeHead(500, { "content-type": "application/json" }); return r.end('{"error":{"message":"rusak"}}'); }
  if (sibuk-- > 0) { r.writeHead(503, { "retry-after": "1" }); return r.end("{}"); }
  permintaan.push({ auth: q.headers.authorization, ...JSON.parse(b) }); r.writeHead(200, { "content-type": "audio/wav" }); r.end(tulisWav([Buffer.alloc(8820)], 44100)); }); });
await new Promise((r) => vs.listen(0, r));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kodiv-"));
Object.assign(process.env, { PORT: "0", JWT_SECRET: "rahasia-uji-yang-cukup-panjang-1", DATABASE_PATH: ":memory:", FILES_PATH: tmp, TTS_PROVIDER: "voicestudio", TTS_API_URL: `http://127.0.0.1:${vs.address().port}`, TTS_API_KEY: "kunci", TTS_MODEL: "supertonic3", START_CREDITS: "5", MOTION_PROVIDER: "claude", ANTHROPIC_API_KEY: "" });
const { server } = await import("../src/server.js"); const { db } = await import("../src/db.js");
if (!server.listening) await new Promise((r) => server.once("listening", r));
const U = `http://127.0.0.1:${server.address().port}`;
const api = async (p, o = {}) => { const r = await fetch(U + p, { method: o.body ? "POST" : "GET", ...o, headers: { "content-type": "application/json", ...(o.token ? { authorization: "Bearer " + o.token } : {}) }, body: o.body && JSON.stringify(o.body) }); return { s: r.status, j: await r.json().catch(() => null) }; };
const tunggu = async (id, token) => { for (;;) { const { j } = await api("/api/jobs/" + id, { token }); if (j.job.status !== "processing") return j; await new Promise((r) => setTimeout(r, 50)); } };
test.after(() => { server.close(); vs.close(); server.closeAllConnections(); vs.closeAllConnections(); fs.rmSync(tmp, { recursive: true }); });

let A, B;
test("daftar, masuk, dan token", async () => {
  A = (await api("/api/auth/register", { body: { name: "Ali", email: "Ali@x.id", password: "sandi-aman-1" } })).j.token;
  B = (await api("/api/auth/register", { body: { name: "Budi", email: "budi@x.id", password: "sandi-aman-2" } })).j.token;
  assert.equal((await api("/api/auth/register", { body: { name: "Ali", email: "ali@x.id", password: "sandi-aman-1" } })).s, 409);
  assert.equal((await api("/api/auth/login", { body: { email: "ali@x.id", password: "salah-salah" } })).s, 401);
  assert.equal((await api("/api/me", { token: A })).j.user.credits, 5);
  assert.equal((await api("/api/me", { token: "palsu" })).s, 401);
});
test("suara lewat VoiceStudio, menunggu saat sibuk, dan hanya milik pemesan", async () => {
  const r = await api("/api/tts/generate", { token: A, body: { text: "Halo, selamat datang di KODIV.", voice: "Wanita · Hangat", language: "Bahasa Indonesia", speed: "Normal" } });
  assert.equal(r.s, 202); assert.equal(r.j.credits, 4);
  const { job } = await tunggu(r.j.jobId, A); assert.equal(job.status, "completed");
  assert.deepEqual([permintaan[0].model, permintaan[0].voice, permintaan[0].language, permintaan[0].response_format, permintaan[0].auth], ["supertonic3", "F5", "id", "wav", "Bearer kunci"]);
  const f = await fetch(U + job.result_url, { headers: { authorization: "Bearer " + A } }); assert.equal(f.headers.get("content-type"), "audio/wav"); assert.equal(bacaWav(Buffer.from(await f.arrayBuffer())).sr, 44100);
  assert.equal((await api(job.result_url, { token: B })).s, 404); assert.equal((await api("/api/jobs/" + r.j.jobId, { token: B })).s, 404);
});
test("gagal mengembalikan kredit satu kali, kredit kurang ditolak", async () => {
  rusak = true; const r = await api("/api/tts/generate", { token: A, body: { text: "Coba." } }); assert.equal((await tunggu(r.j.jobId, A)).job.status, "failed"); rusak = false;
  assert.equal((await api("/api/me", { token: A })).j.user.credits, 4);
  assert.throws(() => db.prepare("INSERT INTO credit_ledger (user_id,job_id,amount,reason) VALUES (1,?,1,'ganda')").run(r.j.jobId));
  assert.equal((await api("/api/tts/generate", { token: B, body: { text: "a ".repeat(1500) } })).s, 402);
});
test("proyek terpisah per member, kelas hanya oleh pengelola", async () => {
  await api("/api/docs/p1", { method: "PUT", token: A, body: { json: "{}" } });
  assert.equal((await api("/api/docs", { token: A })).j.docs.length, 1); assert.equal((await api("/api/docs", { token: B })).j.docs.length, 0);
  assert.equal((await api("/api/courses/x", { method: "PUT", token: A, body: { json: "{}" } })).s, 403);
  db.prepare("UPDATE users SET role='admin' WHERE email='ali@x.id'").run(); assert.equal((await api("/api/courses/x", { method: "PUT", token: A, body: { json: "{}" } })).s, 200);
});
test("AI tanpa kunci tidak memotong kredit; keluar dari semua perangkat", async () => {
  assert.equal((await api("/api/ai", { token: A, body: { kind: "naskah", data: { perintah: "halo" } } })).s, 503); assert.equal((await api("/api/me", { token: A })).j.user.credits, 4);
  await api("/api/auth/logout-all", { method: "POST", token: A }); assert.equal((await api("/api/me", { token: A })).s, 401);
});
test("naskah panjang dipecah tanpa kehilangan kata", () => {
  const t = Array.from({ length: 300 }, (_, i) => `Kalimat nomor ${i} di sini.`).join(" "); const p = pecahNaskah(t);
  assert.ok(p.length > 5 && p.every((x) => x.length <= 900)); assert.equal(p.join(" "), t); assert.equal(siapkanInput({ text: "x", speed: "Cepat" }).speed, 1.25);
});
