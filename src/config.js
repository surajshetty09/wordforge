// ── Visual Styles ──────────────────────────────────────────────────────────
export const STYLES = [
  {
    id: "neon",
    name: "NEON CITY",
    font: "'Orbitron', sans-serif",
    bg: "#05050f",
    textColor: "#00f5ff",
    glowColor: "#00f5ff",
    accentColor: "#ff2d78",
    desc: "Cyberpunk glow",
    gradient: "linear-gradient(135deg, #00f5ff, #ff2d78)",
  },
  {
    id: "gold",
    name: "GILDED",
    font: "'Playfair Display', serif",
    bg: "#0c0a05",
    textColor: "#c8a84b",
    glowColor: "#f0c060",
    accentColor: "#8b6914",
    desc: "Luxury editorial",
    gradient: "linear-gradient(135deg, #f0c060, #8b6914)",
  },
  {
    id: "void",
    name: "THE VOID",
    font: "'Space Mono', monospace",
    bg: "#000005",
    textColor: "#e0d0ff",
    glowColor: "#9966ff",
    accentColor: "#ff44aa",
    desc: "Deep space",
    gradient: "linear-gradient(135deg, #9966ff, #ff44aa)",
  },
  {
    id: "ember",
    name: "EMBER",
    font: "'Cinzel', serif",
    bg: "#080400",
    textColor: "#ff8844",
    glowColor: "#ff4400",
    accentColor: "#ffcc00",
    desc: "Fire & forge",
    gradient: "linear-gradient(135deg, #ff4400, #ffcc00)",
  },
  {
    id: "ice",
    name: "ARCTIC",
    font: "'Raleway', sans-serif",
    bg: "#030810",
    textColor: "#a8d8ff",
    glowColor: "#60b8ff",
    accentColor: "#ffffff",
    desc: "Crystal cold",
    gradient: "linear-gradient(135deg, #60b8ff, #ffffff)",
  },
  {
    id: "toxic",
    name: "TOXIC",
    font: "'Share Tech Mono', monospace",
    bg: "#030800",
    textColor: "#88ff00",
    glowColor: "#44ff00",
    accentColor: "#ffff00",
    desc: "Bio-hazard",
    gradient: "linear-gradient(135deg, #44ff00, #ffff00)",
  },
];

// ── Animation Modes ─────────────────────────────────────────────────────────
export const MODES = [
  { id: "scatter",     name: "SCATTER",    icon: "✦", desc: "Letters explode outward" },
  { id: "wave",        name: "WAVE",       icon: "〰", desc: "Undulating sine wave" },
  { id: "constellation",name:"COSMOS",     icon: "⊹", desc: "Star constellation" },
  { id: "stack",       name: "STACKED",    icon: "≡", desc: "Layered depth effect" },
  { id: "orbit",       name: "ORBIT",      icon: "◎", desc: "Letters in orbit" },
  { id: "typewriter",  name: "TYPEWRITER", icon: "▌", desc: "Character reveal" },
  { id: "rain",        name: "RAIN",       icon: "⋮", desc: "Falling letters" },
  { id: "vortex",      name: "VORTEX",     icon: "⊕", desc: "Spinning spiral" },
];

// ── Text Transforms ─────────────────────────────────────────────────────────
export const TRANSFORMS = [
  { id: "normal",   name: "Normal",    fn: t => t },
  { id: "upper",    name: "UPPER",     fn: t => t.toUpperCase() },
  { id: "lower",    name: "lower",     fn: t => t.toLowerCase() },
  { id: "mirror",   name: "↔ Mirror",  fn: t => t.split("").reverse().join("") },
  { id: "space",    name: "S P A C E", fn: t => t.split("").join(" ") },
  { id: "leet",     name: "1337",      fn: t => t.replace(/a/gi,"4").replace(/e/gi,"3").replace(/i/gi,"1").replace(/o/gi,"0").replace(/s/gi,"5").replace(/t/gi,"7") },
  { id: "glitch",   name: "G̷l̸i̷t̸c̷h̸",  fn: t => t.split("").map(c => c + (Math.random()>0.6 ? ["̷","̸","͟","͢","̶"][Math.floor(Math.random()*5)] : "")).join("") },
];

export const PRESETS = [
  "MAKE IT BEAUTIFUL",
  "CARPE DIEM",
  "THE FUTURE IS NOW",
  "DREAM IN CODE",
  "NO LIMITS",
  "BORN TO CREATE",
  "RISE AND SHINE",
  "BE THE STORM",
];
