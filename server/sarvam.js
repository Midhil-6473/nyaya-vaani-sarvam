// Sarvam AI integration. Key comes ONLY from SARVAM_API_KEY env var.
// Without a key the server runs in clearly-labelled demo mode.
const BASE = "https://api.sarvam.ai";
export const hasKey = () => Boolean(process.env.SARVAM_API_KEY);
const key = () => process.env.SARVAM_API_KEY;

async function postJson(path, body, headers = {}) {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Sarvam ${path} failed (${res.status})`);
  return res.json();
}

// Sarvam 105B chat: plain-language explanation as structured JSON.
// Live-verified Dec 28, 2026: V2 endpoint; the flagship sarvam-105b spends
// its token budget on reasoning (null content at max_tokens 700), so the
// reasoning-off conversations variant is used for fast structured output.
export async function explainWithSarvam(text, languageName) {
  const data = await postJson(
    "/v2/chat/completions",
    {
      model: "sarvam-105b-conversations",
      temperature: 0.2,
      max_tokens: 1200,
      messages: [
        {
          role: "system",
          content:
            `You explain Indian court notices/orders to a litigant in very simple ${languageName}. ` +
            "Reply ONLY with JSON: {\"whatHappened\":string,\"whatItMeans\":string,\"nextStep\":string,\"documents\":string[],\"spokenSummary\":string}. " +
            "Use only facts present in the notice; if a date/document is not stated, say it is not stated. " +
            "This is explanation only, not legal advice; do not advise what the person should argue.",
        },
        { role: "user", content: text.slice(0, 6000) },
      ],
    },
    { "api-subscription-key": key() },
  );
  const raw = data.choices?.[0]?.message?.content ?? "";
  return JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim());
}

// Bulbul TTS: returns base64 WAV audio.
export async function speakWithBulbul(text, languageCode) {
  const data = await postJson(
    "/text-to-speech",
    {
      text: text.slice(0, 2400),
      language_code: languageCode,
      model: "bulbul:v3",
      speaker: "priya",
      output_audio_codec: "wav",
    },
    { "api-subscription-key": key() },
  );
  return data.audios?.[0] ?? null;
}

// Saaras STT: audio Buffer -> transcript.
export async function transcribeWithSaaras(buffer, mime, languageCode) {
  const form = new FormData();
  form.append("file", new Blob([buffer], { type: mime || "audio/webm" }), "voice.webm");
  form.append("model", "saaras:v3");
  form.append("language_code", languageCode);
  const res = await fetch(BASE + "/speech-to-text", {
    method: "POST",
    headers: { "api-subscription-key": key() },
    body: form,
  });
  if (!res.ok) throw new Error(`Sarvam STT failed (${res.status})`);
  const data = await res.json();
  return data.transcript ?? "";
}

// Mayura Translate: used to render UI confirmation lines in the chosen language.
export async function translateWithMayura(text, targetLanguageCode) {
  const data = await postJson(
    "/translate",
    {
      input: text.slice(0, 950),
      source_language_code: "auto",
      target_language_code: targetLanguageCode,
      model: "mayura:v1",
      mode: "modern-colloquial",
    },
    { "api-subscription-key": key() },
  );
  return data.translated_text ?? text;
}
