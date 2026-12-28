import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hasKey, explainWithSarvam, speakWithBulbul, transcribeWithSaaras, translateWithMayura } from "./sarvam.js";
import { LANGUAGES, SAMPLE_NOTICE, DEMO_EXPLANATIONS, DEMO_VOICE_MP3_B64 } from "./demo.js";

const PUBLIC = join(fileURLToPath(new URL(".", import.meta.url)), "..", "public");
const PORT = process.env.PORT || 4173;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript" };

const send = (res, status, body, type = "application/json") => {
  res.writeHead(status, { "Content-Type": type });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};
const readBody = (req, limit = 8 * 1024 * 1024) =>
  new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on("data", (c) => { size += c.length; if (size > limit) reject(new Error("too large")); else chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
const langOf = (code) => LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];

async function explain(req, res) {
  const { text = "", language = "te-IN" } = JSON.parse((await readBody(req)).toString() || "{}");
  if (!text.trim()) return send(res, 400, { error: "Please paste a court notice or use the sample notice." });
  const lang = langOf(language);
  if (!hasKey()) {
    return send(res, 200, { mode: "demo", language: lang.code, explanation: DEMO_EXPLANATIONS[lang.code] });
  }
  try {
    const explanation = await explainWithSarvam(text, lang.name);
    // Mayura renders a confirmation line in the chosen language.
    explanation.confirmation = await translateWithMayura(
      "Here is your court notice explained in simple words.", lang.code).catch(() => "");
    send(res, 200, { mode: "sarvam", language: lang.code, explanation });
  } catch {
    send(res, 502, { error: "Sarvam could not explain this right now. Please try again." });
  }
}

async function speak(req, res) {
  const { text = "", language = "te-IN" } = JSON.parse((await readBody(req)).toString() || "{}");
  // Demo mode: real pre-recorded Bulbul Telugu sample (base64 MP3 in demo.js),
  // clearly labelled as a sample by the client — browser speechSynthesis is
  // absent/voiceless in many browsers, so it cannot be the demo voice.
  if (!hasKey()) return send(res, 200, { mode: "demo", audio: DEMO_VOICE_MP3_B64, audioFormat: "mp3", demoSample: true });
  try {
    send(res, 200, { mode: "sarvam", audio: await speakWithBulbul(text, langOf(language).code) });
  } catch { send(res, 502, { error: "Voice could not be generated right now." }); }
}

async function transcribe(req, res, url) {
  const audio = await readBody(req);
  if (!hasKey()) return send(res, 200, { mode: "demo", transcript: "" });
  try {
    const transcript = await transcribeWithSaaras(
      audio, req.headers["content-type"], langOf(url.searchParams.get("language")).code);
    send(res, 200, { mode: "sarvam", transcript });
  } catch { send(res, 502, { error: "Could not hear that clearly. Please try again." }); }
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname === "/api/status")
      return send(res, 200, { mode: hasKey() ? "sarvam" : "demo", languages: LANGUAGES, sampleNotice: SAMPLE_NOTICE });
    if (url.pathname === "/api/explain" && req.method === "POST") return await explain(req, res);
    if (url.pathname === "/api/speak" && req.method === "POST") return await speak(req, res);
    if (url.pathname === "/api/transcribe" && req.method === "POST") return await transcribe(req, res, url);
    const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (!/^[\w.-]+$/.test(file)) return send(res, 404, { error: "not found" });
    send(res, 200, await readFile(join(PUBLIC, file)), TYPES[extname(file)] || "application/octet-stream");
  } catch { send(res, 500, { error: "Something went wrong. Please try again." }); }
}).listen(PORT, () => console.log(`Nyaya Vaani on http://localhost:${PORT} (${hasKey() ? "Sarvam" : "demo"} mode)`));
