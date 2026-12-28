const $ = (id) => document.getElementById(id);
let language = "te-IN", sampleNotice = "", mode = "demo", lastExplanation = null;

$("themeToggle").onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
};

async function init() {
  const s = await (await fetch("/api/status")).json();
  mode = s.mode; sampleNotice = s.sampleNotice;
  $("modeBadge").textContent = mode === "sarvam" ? "● Sarvam live" : "● Demo mode (no API key)";
  $("languages").innerHTML = s.languages.map((l) =>
    `<button class="lang" role="radio" data-code="${l.code}" aria-checked="${l.code === language}">
       <b>${l.native}</b><span>${l.name}</span></button>`).join("");
  document.querySelectorAll(".lang").forEach((b) => b.onclick = () => {
    language = b.dataset.code;
    document.querySelectorAll(".lang").forEach((x) =>
      x.setAttribute("aria-checked", String(x.dataset.code === language)));
    if (lastExplanation) explain(); // re-explain in the newly chosen language
  });
}

$("sampleBtn").onclick = () => { $("noticeText").value = sampleNotice; explain(); };

function showError(msg) { const e = $("errorBox"); e.textContent = msg; e.hidden = !msg; }

async function explain() {
  showError("");
  const btn = $("explainBtn");
  btn.disabled = true; btn.textContent = "Explaining… please wait";
  try {
    const res = await fetch("/api/explain", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: $("noticeText").value, language }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    lastExplanation = data.explanation;
    render(data);
  } catch (err) { showError(err.message); }
  btn.disabled = false; btn.textContent = "Explain in simple words →";
}
$("explainBtn").onclick = explain;

function render({ mode: m, explanation: e }) {
  $("demoNote").hidden = m !== "demo";
  const card = (title, body) => `<div class="card"><h3>${title}</h3>${body}</div>`;
  $("cards").innerHTML =
    (e.confirmation ? `<p class="state">${e.confirmation}</p>` : "") +
    card("What happened", `<p>${e.whatHappened}</p>`) +
    card("What it means for you", `<p>${e.whatItMeans}</p>`) +
    card("Your next step", `<p>${e.nextStep}</p>`) +
    card("Documents to bring", `<ul>${e.documents.map((d) => `<li>${d}</li>`).join("")}</ul>`);
  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth", block: "start" });
}

// Voice out: Bulbul audio when the server returns it, browser voice in demo.
// Playback state is always visible (aria-live) so users — and automated
// tests in browsers with no audio output — can see it started/finished.
let playingAudio = null, speaking = false;
const listenBtn = $("listenBtn"), listenState = $("listenState");

function setListenUI(state, message) {
  speaking = state === "playing";
  listenBtn.textContent = speaking ? "⏹ Stop listening" : "🔊 Listen to the explanation";
  listenBtn.setAttribute("aria-pressed", String(speaking));
  listenState.textContent = message;
}

function stopPlayback(message = "Stopped.") {
  if (playingAudio) { playingAudio.pause(); playingAudio = null; }
  if (window.speechSynthesis?.cancel) speechSynthesis.cancel();
  setListenUI("idle", message);
}

function audioFailed() {
  playingAudio = null;
  setListenUI("idle",
    "Audio could not play in this browser. You can read the explanation above.");
}

async function playAudio(src, playingMessage) {
  const audio = new Audio(src);
  playingAudio = audio;
  audio.onended = () => { playingAudio = null; setListenUI("idle", "Finished playing."); };
  audio.onerror = audioFailed;
  setListenUI("playing", playingMessage);
  try { await audio.play(); } catch { audioFailed(); }
}

function speakWithBrowser(text) {
  if (!window.speechSynthesis?.speak || !window.SpeechSynthesisUtterance) {
    audioFailed();
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = language;
  u.onstart = () => setListenUI("playing", "Playing the explanation…");
  u.onend = () => setListenUI("idle", "Finished playing.");
  u.onerror = (e) => {
    if (e.error === "canceled" || e.error === "interrupted") return; // user pressed Stop
    audioFailed();
  };
  // Show the state immediately: some browsers never fire onstart when they
  // have no voices/output, which previously looked like a silent failure.
  setListenUI("playing", "Playing the explanation…");
  try { speechSynthesis.speak(u); } catch { audioFailed(); }
}

listenBtn.onclick = async () => {
  if (!lastExplanation) return;
  if (speaking) { stopPlayback(); return; }
  stopPlayback(""); // clear any previous playback before starting new
  const text = lastExplanation.spokenSummary;
  setListenUI("playing", "Preparing audio…");
  try {
    const res = await fetch("/api/speak", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language }),
    });
    const data = await res.json();
    if (data.audio && data.demoSample) { // demo: pre-recorded Bulbul sample, labelled honestly
      await playAudio("data:audio/mpeg;base64," + data.audio,
        "Playing demo sample voice (Telugu). Live mode speaks your explanation in your language.");
      return;
    }
    if (data.audio) { // live Bulbul voice of this exact explanation
      await playAudio("data:audio/wav;base64," + data.audio, "Playing the explanation…");
      return;
    }
  } catch { /* fall through to browser voice */ }
  speakWithBrowser(text); // Last fallback only: browser voice, clearly not Bulbul.
};

// Voice in: record with the browser mic, transcribe via Saaras on the server.
let recorder = null, chunks = [];
$("micBtn").onclick = async () => {
  if (recorder?.state === "recording") { recorder.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recorder = new MediaRecorder(stream); chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      $("micBtn").classList.remove("listening");
      $("micBtn").textContent = "🎙 Speak";
      $("micState").textContent = "Understanding your voice…";
      const blob = new Blob(chunks, { type: recorder.mimeType });
      const res = await fetch(`/api/transcribe?language=${language}`,
        { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
      const data = await res.json();
      if (data.transcript) {
        $("noticeText").value = data.transcript;
        $("micState").textContent = "Heard you. Explaining now…";
        explain();
      } else {
        $("micState").textContent = mode === "demo"
          ? "Demo mode: voice needs a Sarvam API key (Saaras). Please paste text or try the sample notice."
          : "Could not hear that clearly. Please try again, closer to the mic.";
      }
    };
    recorder.start();
    $("micBtn").classList.add("listening");
    $("micBtn").textContent = "⏹ Stop";
    $("micState").textContent = "Listening… speak now, then tap Stop.";
  } catch {
    $("micState").textContent =
      "Microphone is not available or permission was denied. You can paste the notice text instead.";
  }
};

init().catch(() => showError("Could not reach the Nyaya Vaani server."));
