/* Claude lewat Messages API. Kunci API hanya ada di server. */
import { PROMPT, urai } from "../../public/js/prompt.js";
export const adaAI = () => !!process.env.ANTHROPIC_API_KEY;
export async function mintaAI(jenis, data, foto) {
  if (!adaAI()) throw Object.assign(new Error("AI belum dikonfigurasi di server."), { kode: "none" });
  const teks = { type: "text", text: PROMPT[jenis](data) };
  const isi = foto ? [{ type: "image", source: { type: "base64", media_type: foto.type, data: foto.data } }, teks] : [teks];
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", signal: AbortSignal.timeout(180_000),
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-6", max_tokens: 12000, messages: [{ role: "user", content: isi }] }),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(j?.error?.message || `HTTP ${r.status}`), { kode: r.status === 429 || r.status === 529 ? "rate_limited" : "gagal" });
  return urai((j.content || []).filter((c) => c.type === "text").map((c) => c.text).join(""));
}
