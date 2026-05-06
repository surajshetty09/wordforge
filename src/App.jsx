import { useState, useRef, useCallback, useEffect } from "react";
import LetterCanvas from "./LetterCanvas.jsx";
import { STYLES, MODES, TRANSFORMS, PRESETS } from "./config.js";
import "./App.css";

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Playfair+Display:wght@700;900&family=Space+Mono:wght@700&family=Cinzel:wght@700;900&family=Raleway:wght@200;700;900&family=Share+Tech+Mono&family=Bebas+Neue&display=swap";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [displayText, setDisplayText] = useState("WORDFORGE");
  const [styleIdx, setStyleIdx] = useState(0);
  const [modeIdx, setModeIdx] = useState(0);
  const [transformIdx, setTransformIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [panel, setPanel] = useState("style"); // style | mode | fx
  const [showPresets, setShowPresets] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const mousePos = useRef({ x: -9999, y: -9999 });
  const canvasRef = useRef(null);

  const style = STYLES[styleIdx];
  const mode = MODES[modeIdx];
  const transform = TRANSFORMS[transformIdx];

  // Apply transform to display text
  const finalText = transform.fn(displayText) || "WORDFORGE";

  const handleSubmit = useCallback(() => {
    const t = inputText.trim();
    if (t) { setDisplayText(t); setInputText(""); setCanvasReady(false); }
  }, [inputText]);

  const handleKey = useCallback((e) => {
    if (e.key === "Enter") handleSubmit();
  }, [handleSubmit]);

  const handleMouseMove = useCallback((e) => {
    mousePos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const loadPreset = (p) => {
    setDisplayText(p);
    setShowPresets(false);
    setCanvasReady(false);
  };

  const saveImage = () => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `wordforge-${displayText.slice(0,10).replace(/\s/g,"_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const randomize = () => {
    setStyleIdx(Math.floor(Math.random() * STYLES.length));
    setModeIdx(Math.floor(Math.random() * MODES.length));
    setCanvasReady(false);
  };

  return (
    <>
      <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      <div className="app" onMouseMove={handleMouseMove}>
        {/* Noise overlay */}
        <div className="noise-overlay" />

        {/* Header */}
        <header className="header">
          <div className="brand">
            <span className="brand-mark" style={{ color: style.glowColor, textShadow: `0 0 20px ${style.glowColor}` }}>✦</span>
            <div>
              <span className="brand-name">WORDFORGE</span>
              <span className="brand-tagline">Living Typography Engine</span>
            </div>
          </div>
          <div className="header-actions">
            <button className={`hbtn ${showSaved ? "saved" : ""}`} onClick={saveImage}>
              {showSaved ? "✓ Saved!" : "↓ Export PNG"}
            </button>
            <button className="hbtn accent" onClick={randomize}>⚄ Randomize</button>
          </div>
        </header>

        {/* Canvas stage */}
        <div className="stage" style={{ background: style.bg, borderColor: `${style.glowColor}18` }}>
          <div className="stage-corner tl" style={{ borderColor: style.glowColor }} />
          <div className="stage-corner tr" style={{ borderColor: style.glowColor }} />
          <div className="stage-corner bl" style={{ borderColor: style.glowColor }} />
          <div className="stage-corner br" style={{ borderColor: style.glowColor }} />
          <LetterCanvas
            text={finalText}
            style={style}
            mode={mode.id}
            playing={playing}
            mousePos={mousePos}
            onReady={() => setCanvasReady(true)}
          />
          {/* Mode badge */}
          <div className="mode-badge" style={{ borderColor: `${style.glowColor}40`, color: style.glowColor }}>
            <span>{mode.icon}</span> {mode.name}
          </div>
          {/* Style badge */}
          <div className="style-badge" style={{ color: style.glowColor }}>
            {style.name}
          </div>
        </div>

        {/* Input area */}
        <div className="input-section">
          <div className="input-wrap" style={{ "--glow": style.glowColor }}>
            <div className="input-prefix" style={{ color: style.glowColor }}>›</div>
            <input
              className="text-input"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type anything... press Enter to forge"
              maxLength={30}
              style={{ caretColor: style.glowColor }}
              spellCheck={false}
            />
            <span className="char-count" style={{ color: `${style.glowColor}60` }}>
              {inputText.length}/30
            </span>
            <button className="forge-btn" style={{ background: style.gradient }} onClick={handleSubmit}>
              FORGE →
            </button>
          </div>

          {/* Presets */}
          <div className="presets-row">
            {PRESETS.map(p => (
              <button key={p} className="preset-chip" style={{ "--c": style.glowColor }}
                onClick={() => loadPreset(p)}>{p}</button>
            ))}
          </div>
        </div>

        {/* Control Panel */}
        <div className="control-panel">
          {/* Panel tabs */}
          <div className="panel-tabs">
            {[["style","◈ Style"],["mode","⊕ Mode"],["fx","≋ Effects"]].map(([id,label]) => (
              <button key={id}
                className={`panel-tab ${panel === id ? "active" : ""}`}
                style={{ "--c": style.glowColor }}
                onClick={() => setPanel(id)}>{label}</button>
            ))}
            <button
              className={`panel-tab play-tab ${playing ? "active" : ""}`}
              style={{ "--c": style.accentColor }}
              onClick={() => setPlaying(p => !p)}>
              {playing ? "⏸ Pause" : "▶ Play"}
            </button>
          </div>

          {/* Style panel */}
          {panel === "style" && (
            <div className="panel-content">
              <div className="panel-label">VISUAL STYLE</div>
              <div className="style-grid">
                {STYLES.map((s, i) => (
                  <button key={s.id}
                    className={`style-card ${styleIdx === i ? "active" : ""}`}
                    style={{ "--c": s.glowColor, "--bg": s.bg }}
                    onClick={() => { setStyleIdx(i); setCanvasReady(false); }}>
                    <div className="style-preview" style={{ background: s.bg }}>
                      <span style={{ fontFamily: s.font, color: s.textColor, fontSize: 18, textShadow: `0 0 10px ${s.glowColor}` }}>Aa</span>
                    </div>
                    <span className="style-name">{s.name}</span>
                    <span className="style-desc">{s.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mode panel */}
          {panel === "mode" && (
            <div className="panel-content">
              <div className="panel-label">ANIMATION MODE</div>
              <div className="mode-grid">
                {MODES.map((m, i) => (
                  <button key={m.id}
                    className={`mode-card ${modeIdx === i ? "active" : ""}`}
                    style={{ "--c": style.glowColor }}
                    onClick={() => { setModeIdx(i); setCanvasReady(false); }}>
                    <span className="mode-icon">{m.icon}</span>
                    <span className="mode-name">{m.name}</span>
                    <span className="mode-desc">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* FX / transforms panel */}
          {panel === "fx" && (
            <div className="panel-content">
              <div className="panel-label">TEXT TRANSFORM</div>
              <div className="fx-grid">
                {TRANSFORMS.map((tr, i) => (
                  <button key={tr.id}
                    className={`fx-card ${transformIdx === i ? "active" : ""}`}
                    style={{ "--c": style.glowColor }}
                    onClick={() => setTransformIdx(i)}>
                    <span className="fx-name" style={{ fontFamily: style.font }}>{tr.name}</span>
                  </button>
                ))}
              </div>
              <div className="panel-label" style={{ marginTop: 16 }}>PREVIEW</div>
              <div className="fx-preview" style={{ fontFamily: style.font, color: style.textColor, textShadow: `0 0 12px ${style.glowColor}` }}>
                {transform.fn(displayText || "WORDFORGE")}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
