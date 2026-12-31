import jwt from "jsonwebtoken";
import { db } from "./db.js";

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), v: user.token_version ?? 0 }, process.env.JWT_SECRET, { expiresIn: "7d", algorithm: "HS256" });
}
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Silakan login terlebih dahulu." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    const user = db.prepare("SELECT id,role,token_version FROM users WHERE id = ?").get(Number(payload.sub));
    if (!user || user.token_version !== payload.v) throw new Error("revoked");
    req.userId = user.id;
    req.role = user.role;
  } catch {
    return res.status(401).json({ error: "Sesi tidak valid atau sudah kedaluwarsa." });
  }
  next();
}
export function requireAdmin(req, res, next) {
  if (req.role !== "admin") return res.status(403).json({ error: "Khusus pengelola." });
  next();
}
