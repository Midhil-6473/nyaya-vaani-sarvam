import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { STRINGS } from "./i18n.js";

/* Nyaya Vaani v3 — conversational model.
   Not a landing page, not panels/cards: one guided conversation thread.
   Assistant asks, user answers, explanation arrives as messages,
   follow-ups are reply chips, voice lives in a persistent bottom dock.
   Default page language English; selecting a language localizes the
   ENTIRE page (chrome + content) into that language. */

const Scales = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M12 3v18M5 21h14M12 6H7m5 0h5M7 6l-2.5 6a3.5 3.5 0 0 0 5 0L7 6Zm10 0l-2.5 6a3.5 3.5 0 0 0 5 0L17 6Z" />
  </svg>
);

function Orb({ state, small = false }) {
  return (
    <div className={"voice-orb" + (small ? " small" : "")} data-state={state} aria-hidden="true">
      <span className="orb-ring ring-a"></span><span className="orb-ring ring-b"></span>
      <span className="orb-sphere">
        <Scales className="orb-scales" />
        <span className="orb-eq"><i></i><i></i><i></i><i></i><i></i></span>
      </span>
    </div>
  );
}

function hearingInfo(nextStep, noticeText, t) {
  const m = String(nextStep).match(/(\d{1,2}[-/]\d{1,2}[-/]\d{4}|\d{4}\s+\S+\s+\d{1,2}\S*|\d{1,2}\s+\S+\s+\d{4}|\S+\s+\d{1,2},?\s+\d{4})/);
  const tm = String(nextStep).match(/(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?)/);
  if (!m && !tm) return null;
  const when = [m && m[1], tm && tm[1]].filter(Boolean).join(" · ");
  const dm = noticeText.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  let countdown = "";
  if (dm) {
    const target = new Date(+dm[3], +dm[2] - 1, +dm[1]);
    const days = Math.ceil((target - new Date(new Date().toDateString())) / 864e5);
    countdown = days > 0 ? t.countdown.replace("{n}", days) : days === 0 ? t.today : "";
  }
  return { when, countdown };
}

function App() {
  const [theme, setTheme] = useState("light");
  const [mode, setMode] = useState("demo");
  const [languages, setLanguages] = useState([]);
  const [language, setLanguage] = useState("en-IN"); // default page language: English
  const [sampleNotice, setSampleNotice] = useState("");
  const [noticeText, setNoticeText] = useState("");
  const [error, setError] = useState("");
  const [explaining, setExplaining] = useState(false);
  const [result, setResult] = useState(null);
  const [checked, setChecked] = useState([]);
  const [micState, setMicState] = useState("");
  const [recording, setRecording] = useState(false);
  const [orbState, setOrbState] = useState("idle");
  const [speaking, setSpeaking] = useState(false);
  const [listenState, setListenState] = useState("");
  const [followAnswer, setFollowAnswer] = useState("");
  const [glossAnswer, setGlossAnswer] = useState("");
  const [toolState, setToolState] = useState("");
  const audioRef = useRef(null);
  const recorderRef = useRef(null);
  const resultRef = useRef(null);
  const noticeRef = useRef(null);
  const t = STRINGS[language] || STRINGS["en-IN"];

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  useEffect(() => {
    fetch("/api/status").then((r) => r.json()).then((s) => {
      setMode(s.mode); setSampleNotice(s.sampleNotice);
      const langs = [...s.languages].sort((a, b) =>
        (a.code === "en-IN" ? -1 : b.code === "en-IN" ? 1 : 0));
      setLanguages(langs);
    }).catch(() => setError(STRINGS["en-IN"].serverError));
  }, []);

  async function explain(text = noticeText, lang = language) {
    const tt = STRINGS[lang] || STRINGS["en-IN"];
    setError("");
    if (!text.trim()) {
      setError(tt.emptyError);
      noticeRef.current?.focus();
      return;
    }
    setExplaining(true);
    try {
      const res = await fetch("/api/explain", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(tt.genericError);
      setResult(data);
      setChecked((data.explanation.documents || []).map(() => false));
      setFollowAnswer("");
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } catch { setError(tt.genericError); }
    setExplaining(false);
  }

  function pickLanguage(code) {
    setLanguage(code);
    // Clear transient messages so no previous-language text lingers.
    setError(""); setMicState(""); setListenState(""); setToolState("");
    setFollowAnswer(""); setGlossAnswer("");
    if (result) explain(noticeText, code);
  }

  function setListenUI(isPlaying, message) {
    setSpeaking(isPlaying);
    setOrbState(isPlaying ? "playing" : "idle");
    setListenState(message);
  }
  function stopPlayback(message = t.stopped) {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (window.speechSynthesis?.cancel) speechSynthesis.cancel();
    setListenUI(false, message);
  }
  function audioFailed() {
    audioRef.current = null;
    setListenUI(false, t.audioFail);
  }
  async function playAudio(src, playingMessage) {
    const audio = new Audio(src);
    audioRef.current = audio;
    audio.onended = () => { audioRef.current = null; setListenUI(false, t.finished); };
    audio.onerror = audioFailed;
    setListenUI(true, playingMessage);
    try { await audio.play(); } catch { audioFailed(); }
  }
  function speakWithBrowser(text) {
    if (!window.speechSynthesis?.speak || !window.SpeechSynthesisUtterance) { audioFailed(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language;
    u.onstart = () => setListenUI(true, t.playing);
    u.onend = () => setListenUI(false, t.finished);
    u.onerror = (e) => {
      if (e.error === "canceled" || e.error === "interrupted") return;
      audioFailed();
    };
    setListenUI(true, t.playing);
    try { speechSynthesis.speak(u); } catch { audioFailed(); }
  }
  async function onListen() {
    if (!result) return;
    if (speaking) { stopPlayback(); return; }
    stopPlayback("");
    const text = result.explanation.spokenSummary;
    setListenUI(true, t.preparing); setOrbState("preparing");
    try {
      const res = await fetch("/api/speak", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
      });
      const data = await res.json();
      if (data.audio && data.demoSample) {
        await playAudio("data:audio/mpeg;base64," + data.audio, t.playingDemo);
        return;
      }
      if (data.audio) {
        await playAudio("data:audio/wav;base64," + data.audio, t.playing);
        return;
      }
    } catch { /* fall through to browser voice */ }
    speakWithBrowser(text);
  }

  async function onMic() {
    if (recorderRef.current?.state === "recording") { recorderRef.current.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t2) => t2.stop());
        setOrbState("idle"); setRecording(false);
        setMicState(t.micUnderstanding);
        const blob = new Blob(chunks, { type: recorder.mimeType });
        const res = await fetch(`/api/transcribe?language=${language}`,
          { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
        const data = await res.json();
        if (data.transcript) {
          setNoticeText(data.transcript);
          setMicState(t.micHeard);
          explain(data.transcript);
        } else {
          setMicState(mode === "demo" ? t.micDemo : t.micUnclear);
        }
      };
      recorder.start();
      setOrbState("listening"); setRecording(true);
      setMicState(t.micListening);
    } catch {
      setOrbState("idle");
      setMicState(t.micDenied);
    }
  }

  function onFollow(q) {
    if (!result) return;
    const e = result.explanation;
    const answers = {
      when: e.nextStep,
      bring: (e.documents || []).join(" · "),
      cannot: t.cannotAnswer + " " + e.whatItMeans,
      advice: t.adviceAnswer,
    };
    setFollowAnswer(answers[q]);
  }

  function onReminder() {
    const dm = noticeText.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
    if (!dm) { setToolState(t.reminderNone); return; }
    const pad = (n) => String(n).padStart(2, "0");
    const dt = `${dm[3]}${pad(dm[2])}${pad(dm[1])}T103000`;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", `DTSTART:${dt}`,
      `SUMMARY:${t.hearing} — ${t.card4}`,
      `DESCRIPTION:${(result?.explanation.nextStep || t.hearing).replace(/\n/g, " ")}`,
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${t.card4}`, "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "nyaya-vaani-hearing.ics"; a.click(); URL.revokeObjectURL(a.href);
    setToolState(t.reminderDone);
  }

  async function onShare() {
    if (!result) return;
    const e = result.explanation;
    const text = `Nyaya Vaani\n${e.whatHappened}\n${e.nextStep}\n${t.card4}: ${(e.documents || []).join(", ")}\n${t.disclaimer}`;
    try {
      if (navigator.share) { await navigator.share({ title: "Nyaya Vaani", text }); setToolState(t.shared); }
      else {
        await navigator.clipboard.writeText(text);
        setToolState(t.copied);
      }
    } catch { window.print(); }
  }

  function startOver() {
    stopPlayback("");
    setResult(null); setNoticeText(""); setError(""); setMicState("");
    setListenState(""); setToolState(""); setFollowAnswer(""); setChecked([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const e = result?.explanation;
  const hearing = e ? hearingInfo(e.nextStep, noticeText, t) : null;
  const doneCount = checked.filter(Boolean).length;

  const Assistant = ({ children, cls = "" }) => (
    <div className={"turn assistant " + cls}>
      <div className="avatar" aria-hidden="true"><Orb state={orbState} small /></div>
      <div className="bubble">
        <p className="who">{t.assistantLabel}</p>
        {children}
      </div>
    </div>
  );
  const UserTurn = ({ children, cls = "" }) => (
    <div className={"turn user " + cls}>
      <div className="bubble user-bubble">
        <p className="who">{t.youLabel}</p>
        {children}
      </div>
    </div>
  );

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="mark" aria-hidden="true"><Scales /></span>
          <strong>Nyaya Vaani</strong>
        </div>
        <div className="top-actions">
          <span id="modeBadge" className="badge" role="status">
            {languages.length ? (mode === "sarvam" ? t.liveBadge : t.demoBadge) : t.checking}
          </span>
          <button id="themeToggle" className="ghost" aria-label={t.theme}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{t.theme}</button>
        </div>
      </header>

      <main className="thread" aria-label="Nyaya Vaani">
        <Assistant cls="greet">
          <h1>{t.greetTitle}</h1>
          <p>{t.greetBody}</p>
          <p className="try-strip">{t.tryStrip}</p>
        </Assistant>

        <Assistant>
          <h2><span className="step">1</span> {t.askLang}</h2>
          <p className="note">{t.langNote}</p>
          <div id="languages" className="lang-grid" role="radiogroup" aria-label={t.askLang}>
            {languages.map((l) => (
              <button key={l.code} className="lang" role="radio" data-code={l.code}
                aria-checked={String(l.code === language)} onClick={() => pickLanguage(l.code)}>
                <b>{l.native}</b><span>{l.name}</span>
              </button>
            ))}
          </div>
        </Assistant>

        <Assistant>
          <h2><span className="step">2</span> {t.askNotice}</h2>
          <p className="note">{t.noticeSub}</p>
          <button id="sampleBtn" className="secondary big sample"
            onClick={() => { setNoticeText(sampleNotice); explain(sampleNotice); }}>
            {t.sample}
          </button>
        </Assistant>

        <UserTurn>
          <label htmlFor="noticeText" className="field-label">{t.fieldLabel}{" "}
            <span id="charCount" className="char-count" aria-hidden="true">
              {noticeText.trim() ? `${noticeText.trim().length} ${t.chars}` : ""}
            </span>
          </label>
          <textarea id="noticeText" ref={noticeRef} rows="6" value={noticeText}
            onChange={(ev) => setNoticeText(ev.target.value)}
            placeholder={t.placeholder}></textarea>
          <button id="explainBtn" className="primary big full" disabled={explaining} onClick={() => explain()}>
            {explaining ? t.explaining : t.explain}
          </button>
          {error && <p id="errorBox" className="error" role="alert">{error}</p>}
          <p id="micState" className="state" role="status" aria-live="polite">{micState}</p>
          <p className="disclaimer">{t.disclaimer}</p>
        </UserTurn>

        {!result && (
          <Assistant cls="promise">
            <h2>{t.promiseTitle}</h2>
            <ol className="promise-list">
              <li><b>{t.card1}</b><span>{t.card1sub}</span></li>
              <li><b>{t.card2}</b><span>{t.card2sub}</span></li>
              <li><b>{t.card3}</b><span>{t.card3sub}</span></li>
              <li><b>{t.card4}</b><span>{t.card4sub}</span></li>
            </ol>
          </Assistant>
        )}

        {result && (
          <div id="result" ref={resultRef}>
            <Assistant cls="result-head">
              <h2><span className="step">3</span> {t.resultTitle}</h2>
              <p className="note">{t.resultSub}</p>
              {result.mode === "demo" && <p id="demoNote" className="demo-note">{t.demoNote}</p>}
              {e.confirmation && <p className="state">{e.confirmation}</p>}
            </Assistant>

            {hearing && (
              <Assistant cls="hearing-turn">
                <div className="hearing-banner">
                  <div className="cal" aria-hidden="true">{t.dateLabel}</div>
                  <div><small>{t.hearing}</small><strong>{hearing.when}</strong>
                    {hearing.countdown && <span className="countdown">{hearing.countdown}</span>}
                  </div>
                </div>
              </Assistant>
            )}

            <div id="cards">
              <Assistant><h3>{t.card1}</h3><p>{e.whatHappened}</p></Assistant>
              <Assistant><h3>{t.card2}</h3><p>{e.whatItMeans}</p></Assistant>
              <Assistant cls="next"><h3>{t.card3}</h3><p>{e.nextStep}</p></Assistant>
              <Assistant>
                <h3>{t.card4}</h3>
                <ul className="checklist">
                  {(e.documents || []).map((d, i) => (
                    <li key={i}>
                      <label className={checked[i] ? "done" : ""}>
                        <input type="checkbox" className="doc-check" checked={!!checked[i]}
                          onChange={() => setChecked(checked.map((c, j) => (j === i ? !c : c)))} />
                        <span>{d}</span>
                      </label>
                    </li>
                  ))}
                </ul>
                <p className="doc-progress" id="docProgress" role="status">
                  {checked.length
                    ? (doneCount === checked.length ? t.docDone : t.docProgress)
                        .replace("{done}", doneCount).replace("{total}", checked.length)
                    : ""}
                </p>
              </Assistant>
            </div>

            <Assistant>
              <div className="result-tools">
                <button id="reminderBtn" className="secondary" onClick={onReminder}>{t.reminder}</button>
                <button id="shareBtn" className="secondary" onClick={onShare}>{t.share}</button>
                <button className="secondary" onClick={startOver}>{t.startOver}</button>
              </div>
              <p id="toolState" className="state" role="status" aria-live="polite">{toolState}</p>
              <h3 className="follow-title">{t.followTitle}</h3>
              <div className="chip-row" role="group" aria-label={t.followTitle}>
                <button className="qchip" data-q="when" onClick={() => onFollow("when")}>{t.qWhen}</button>
                <button className="qchip" data-q="bring" onClick={() => onFollow("bring")}>{t.qBring}</button>
                <button className="qchip" data-q="cannot" onClick={() => onFollow("cannot")}>{t.qCannot}</button>
                <button className="qchip" data-q="advice" onClick={() => onFollow("advice")}>{t.qAdvice}</button>
              </div>
              {followAnswer && <p id="followAnswer" className="follow-answer" role="status" aria-live="polite">{followAnswer}</p>}
              <p className="disclaimer result-disclaimer">{t.disclaimer} {t.adviceAnswer}</p>
            </Assistant>
          </div>
        )}

        <details className="more">
          <summary>{t.moreTitle}</summary>
          <section aria-labelledby="sarvamTitle">
            <h2 id="sarvamTitle">{t.sarvamTitle}</h2>
            <p className="note">{t.sarvamSub}</p>
            <div className="sarvam-grid">
              <div><b>Saaras</b><span>{t.jobSaaras}</span></div>
              <div><b>Sarvam 105B</b><span>{t.jobChat}</span></div>
              <div><b>Mayura</b><span>{t.jobMayura}</span></div>
              <div><b>Bulbul</b><span>{t.jobBulbul}</span></div>
            </div>
            <div className="trust-grid">
              <p><b>{t.trust1t}</b> {t.trust1}</p>
              <p><b>{t.trust2t}</b> {t.trust2}</p>
              <p><b>{t.trust3t}</b> {t.trust3}</p>
            </div>
            <h3 className="glossary-title">{t.glossTitle}</h3>
            <div className="chip-row" role="group" aria-label={t.glossTitle}>
              {[["gloss1", "gloss1d"], ["gloss2", "gloss2d"], ["gloss3", "gloss3d"], ["gloss4", "gloss4d"]]
                .map(([label, def]) => (
                  <button key={label} className="qchip gloss" onClick={() => setGlossAnswer(t[def])}>{t[label]}</button>
                ))}
            </div>
            {glossAnswer && <p id="glossAnswer" className="follow-answer" role="status" aria-live="polite">{glossAnswer}</p>}
          </section>
        </details>

        <footer>
          <p>{t.footer1}</p>
          <p>{t.footer2}</p>
          <p className="foot-note">{t.disclaimer}</p>
        </footer>
      </main>

      <div className="voice-dock">
        <Orb state={orbState} />
        <div className="dock-actions">
          <button id="micBtn" className={"primary big" + (recording ? " listening" : "")} onClick={onMic}>
            {recording ? t.stop : t.speak}
          </button>
          <button id="listenBtn" className="primary big listen" disabled={!result}
            aria-describedby="listenState" aria-pressed={String(speaking)} onClick={onListen}>
            {speaking ? t.stopListening : t.listen}
          </button>
          <p id="listenState" className="state dock-state" role="status" aria-live="polite">{listenState}</p>
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
