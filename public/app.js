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
  if (!$("noticeText").value.trim()) {
    showError("Please paste a court notice or use the sample notice.");
    $("noticeText").focus();
    return;
  }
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
$("noticeText").addEventListener("input", () => {
  const n = $("noticeText").value.trim().length;
  $("charCount").textContent = n ? `${n} characters` : "";
});

const esc = (t) => String(t ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Pull a hearing date/time out of the next-step text for the banner, if present.
function hearingHighlight(nextStep) {
  const m = String(nextStep).match(
    /(\d{1,2}[-/]\d{1,2}[-/]\d{4}|\d{4}\s+\S+\s+\d{1,2}\S*|\d{1,2}\s+\S+\s+\d{4}|\S+\s+\d{1,2},?\s+\d{4})/);
  const t = String(nextStep).match(/(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?)/);
  if (!m && !t) return "";
  const when = [m && m[1], t && t[1]].filter(Boolean).join(" · ");
  const dm = $("noticeText").value.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  let countdown = "";
  if (dm) {
    const target = new Date(+dm[3], +dm[2] - 1, +dm[1]);
    const days = Math.ceil((target - new Date(new Date().toDateString())) / 864e5);
    countdown = days > 0 ? `<span class="countdown">${days} days from today — pack documents early.</span>`
      : days === 0 ? `<span class="countdown">That is today.</span>` : "";
  }
  return `<div class="hearing-banner"><div class="cal" aria-hidden="true">Date</div>
    <div><small>Your hearing</small><strong>${esc(when)}</strong>${countdown}</div></div>`;
}

function render({ mode: m, explanation: e }) {
  $("demoNote").hidden = m !== "demo";
  const card = (cls, num, title, body) =>
    `<div class="card ${cls}"><h3><span class="num" aria-hidden="true">${num}</span>${title}</h3>${body}</div>`;
  const docs = (e.documents || []).map((d, i) =>
    `<li><label><input type="checkbox" class="doc-check" data-i="${i}"><span>${esc(d)}</span></label></li>`).join("");
  $("cards").innerHTML =
    (e.confirmation ? `<p class="state">${esc(e.confirmation)}</p>` : "") +
    hearingHighlight(e.nextStep) +
    `<div class="cards-grid">` +
    card("", "1", "What happened", `<p>${esc(e.whatHappened)}</p>`) +
    card("", "2", "What it means for you", `<p>${esc(e.whatItMeans)}</p>`) +
    card("next", "3", "Your next step", `<p>${esc(e.nextStep)}</p>`) +
    card("", "4", "Documents to bring",
      `<ul class="checklist">${docs}</ul><p class="doc-progress" id="docProgress" role="status"></p>`) +
    `</div>`;
  const checks = document.querySelectorAll(".doc-check");
  const updateProgress = () => {
    const done = [...checks].filter((c) => c.checked).length;
    checks.forEach((c) => c.closest("label").classList.toggle("done", c.checked));
    $("docProgress").textContent = checks.length
      ? `${done} of ${checks.length} documents ready${done === checks.length ? " — all set ✓" : " — tick each one as you pack it."}`
      : "";
  };
  checks.forEach((c) => c.onchange = updateProgress);
  updateProgress();
  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth", block: "start" });
}

// Voice out: Bulbul audio when the server returns it, browser voice in demo.
// Playback state is always visible (aria-live) so users — and automated
// tests in browsers with no audio output — can see it started/finished.
let playingAudio = null, speaking = false;
const listenBtn = $("listenBtn"), listenState = $("listenState");

function setOrb(state) {
  document.querySelectorAll(".voice-orb").forEach((o) => o.dataset.state = state);
}
function setListenUI(state, message) {
  speaking = state === "playing";
  setOrb(speaking ? "playing" : "idle");
  listenBtn.textContent = speaking ? "Stop listening" : "Listen to the explanation";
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
  setListenUI("playing", "Preparing audio…"); setOrb("preparing");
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
      setOrb("idle");
      $("micBtn").classList.remove("listening");
      $("micBtn").textContent = "Speak";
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
    setOrb("listening");
    $("micBtn").classList.add("listening");
    $("micBtn").textContent = "Stop";
    $("micState").textContent = "Listening… speak now, then tap Stop.";
  } catch {
    setOrb("idle");
    $("micState").textContent =
      "Microphone is not available or permission was denied. You can paste the notice text instead.";
  }
};

init().catch(() => showError("Could not reach the Nyaya Vaani server."));

// Follow-ups, glossary, reminder, share — competitor principle: a first win
// should lead to one clear next action, in Nyaya Vaani's own court identity.
document.querySelectorAll(".qchip[data-q]").forEach((b) => b.onclick = () => {
  if (!lastExplanation) return;
  const e = lastExplanation;
  const answers = {
    when: e.nextStep,
    bring: (e.documents || []).join(" · "),
    cannot: "Do not simply miss it. Speak to your advocate before the date, or ask the District Legal Services Authority about free legal aid. " + e.whatItMeans,
    advice: "No. Nyaya Vaani only explains the notice in simple words. For advice on your case, speak to your advocate or the District Legal Services Authority (free legal aid).",
  };
  const box = $("followAnswer"); box.textContent = answers[b.dataset.q]; box.hidden = false;
});
document.querySelectorAll(".gloss").forEach((b) => b.onclick = () => {
  const box = $("glossAnswer"); box.textContent = b.dataset.g; box.hidden = false;
});
$("reminderBtn").onclick = () => {
  const dm = $("noticeText").value.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  if (!dm) { $("toolState").textContent = "No clear hearing date found in the notice text to make a reminder."; return; }
  const pad = (n) => String(n).padStart(2, "0");
  const dt = `${dm[3]}${pad(dm[2])}${pad(dm[1])}T103000`;
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","BEGIN:VEVENT",`DTSTART:${dt}`,
    "SUMMARY:Court hearing — bring your documents",
    `DESCRIPTION:${(lastExplanation?.nextStep || "Court hearing").replace(/\n/g, " ")}`,
    "BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:Hearing tomorrow — pack documents","END:VALARM",
    "END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "nyaya-vaani-hearing.ics"; a.click(); URL.revokeObjectURL(a.href);
  $("toolState").textContent = "Reminder downloaded — open it to add the hearing to your calendar.";
};
$("shareBtn").onclick = async () => {
  if (!lastExplanation) return;
  const e = lastExplanation;
  const text = `Nyaya Vaani — my court notice in simple words\n${e.whatHappened}\n${e.nextStep}\nBring: ${(e.documents || []).join(", ")}\nExplanation only, not legal advice.`;
  try {
    if (navigator.share) { await navigator.share({ title: "Nyaya Vaani", text }); $("toolState").textContent = "Shared."; }
    else { await navigator.clipboard.writeText(text); $("toolState").textContent = "Summary copied — paste it to family or your advocate. Use your browser Print for a paper copy."; }
  } catch { window.print(); }
};
