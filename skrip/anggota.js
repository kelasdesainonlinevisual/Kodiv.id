// npm run anggota -- admin email@contoh.id        jadikan pengelola
// npm run anggota -- kredit email@contoh.id 100   tambah kredit
// npm run anggota -- sandi email@contoh.id        buat kata sandi sementara
import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "../src/db.js";
const [aksi, email, n] = process.argv.slice(2);
const u = email && db.prepare("SELECT * FROM users WHERE email=?").get(email.toLowerCase());
if (!u) { console.error("Member tidak ditemukan. Ia harus mendaftar dulu lewat halaman web."); process.exit(1); }
if (aksi === "admin") { db.prepare("UPDATE users SET role='admin' WHERE id=?").run(u.id); console.log(u.email, "sekarang pengelola."); }
else if (aksi === "kredit" && Number.isInteger(+n) && +n > 0) {
  db.transaction(() => { db.prepare("UPDATE users SET credits=credits+? WHERE id=?").run(+n, u.id); db.prepare("INSERT INTO credit_ledger (user_id,amount,reason) VALUES (?,?,'Tambahan dari pengelola')").run(u.id, +n); })();
  console.log(u.email, "sekarang punya", u.credits + +n, "kredit.");
} else if (aksi === "sandi") {
  const s = randomBytes(9).toString("base64url"); db.prepare("UPDATE users SET password_hash=?,token_version=token_version+1 WHERE id=?").run(bcrypt.hashSync(s, 12), u.id); console.log("Kata sandi sementara:", s);
} else { console.error("Pakai: admin | kredit <jumlah> | sandi"); process.exit(1); }
