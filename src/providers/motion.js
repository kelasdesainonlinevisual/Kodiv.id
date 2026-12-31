/*
  Motion graphic KODIV: AI menulis papan cerita (adegan), lalu browser member menganimasikan dan
  mengekspornya menjadi MP4. Tidak ada render video di server, jadi tidak perlu GPU atau penyedia video.
*/
import { mintaAI } from "./ai.js";
const GAYA = { "Modern minimalis": "minimalis", "3D motion": "tiga", "Typography kinetic": "tipografi", "Flat illustration": "ilustrasi", Cinematic: "sinematik" };
export async function submitMotionJob(d) {
  if (process.env.MOTION_PROVIDER === "mock") return { mock: true };
  return mintaAI("videoBaru", { perintah: d.prompt, gaya: GAYA[d.visualStyle] || "minimalis", durasi: parseInt(d.duration, 10), format: d.ratio, tema: d.theme || "auto" });
}
