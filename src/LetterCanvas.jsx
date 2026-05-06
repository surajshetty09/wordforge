import { useEffect, useRef, useCallback } from "react";

// ── Letter particle ─────────────────────────────────────────────────────────
function Letter(char, targetX, targetY, index, total, style, mode, canvasW, canvasH) {
  this.char = char;
  this.targetX = targetX;
  this.targetY = targetY;
  this.index = index;
  this.total = total;

  // Spawn position based on mode
  if (mode === "scatter" || mode === "vortex") {
    const angle = Math.random() * Math.PI * 2;
    const radius = 200 + Math.random() * 300;
    this.x = canvasW / 2 + Math.cos(angle) * radius;
    this.y = canvasH / 2 + Math.sin(angle) * radius;
  } else if (mode === "rain") {
    this.x = targetX + (Math.random() - 0.5) * 40;
    this.y = -80 - Math.random() * 400;
  } else if (mode === "constellation") {
    this.x = Math.random() * canvasW;
    this.y = Math.random() * canvasH;
  } else {
    this.x = targetX;
    this.y = canvasH + 100 + index * 5;
  }

  this.vx = (Math.random() - 0.5) * 3;
  this.vy = (Math.random() - 0.5) * 3;
  this.alpha = 0;
  this.scale = 0.3 + Math.random() * 0.5;
  this.rotation = (Math.random() - 0.5) * Math.PI;
  this.delay = index * 0.04;
  this.age = -this.delay;
  this.fontSize = 0;
  this.targetFontSize = 40 + Math.random() * 20;
  this.hueShift = (index / total) * 360;
  this.orbitAngle = (index / total) * Math.PI * 2;
  this.orbitRadius = 80 + (index % 5) * 30;
  this.orbitSpeed = 0.3 + Math.random() * 0.4;
  this.wavePhase = (index / total) * Math.PI * 2;
  this.typewriterDone = false;
}

const EASE = 0.08;
const EASE_FAST = 0.14;

export default function LetterCanvas({ text, style, mode, playing, mousePos, onReady }) {
  const canvasRef = useRef(null);
  const lettersRef = useRef([]);
  const rafRef = useRef();
  const tRef = useRef(0);
  const starsRef = useRef([]);
  const readyRef = useRef(false);

  const buildLetters = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = canvas.width, H = canvas.height;

    const chars = text.split("");
    const fontSize = Math.max(28, Math.min(72, Math.floor(W / (chars.length * 0.65 + 1))));
    const totalW = chars.length * fontSize * 0.62;
    const startX = (W - totalW) / 2 + fontSize * 0.3;
    const centerY = H / 2;

    lettersRef.current = chars.map((c, i) => {
      const tx = startX + i * fontSize * 0.62;
      const ty = centerY;
      const l = new Letter(c, tx, ty, i, chars.length, style, mode, W, H);
      l.targetFontSize = fontSize;
      l.fontSize = mode === "typewriter" ? fontSize : fontSize * 0.3;
      return l;
    });

    // Stars for constellation / background
    starsRef.current = Array.from({ length: 120 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.5 + 0.2,
      alpha: Math.random() * 0.6 + 0.1,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.005 + Math.random() * 0.02,
    }));

    readyRef.current = false;
  }, [text, style, mode]);

  useEffect(() => { buildLetters(); }, [buildLetters]);

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W = canvas.width, H = canvas.height;

    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = Math.min(window.innerHeight - 320, 500);
      buildLetters();
    };
    window.addEventListener("resize", resize);

    const loop = (ts) => {
      tRef.current = ts * 0.001;
      const t = tRef.current;
      const dt = 0.016;

      // Background
      ctx.fillStyle = style.bg;
      ctx.fillRect(0, 0, W, H);

      // Ambient grid lines
      drawGrid(ctx, W, H, style, t);

      // Stars
      for (const s of starsRef.current) {
        s.twinkle += s.speed;
        const a = s.alpha * (0.6 + 0.4 * Math.sin(s.twinkle));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = style.textColor;
        ctx.shadowBlur = 3;
        ctx.shadowColor = style.glowColor;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Constellation lines
      if (mode === "constellation") {
        drawConstellationLines(ctx, lettersRef.current, style, t);
      }

      // Update and draw each letter
      let allReady = true;
      for (let i = 0; i < lettersRef.current.length; i++) {
        const l = lettersRef.current[i];
        l.age += dt;
        if (l.age < 0) { allReady = false; continue; }

        const mx = mousePos.current?.x ?? -9999;
        const my = mousePos.current?.y ?? -9999;

        updateLetter(l, t, mode, W, H, mx, my, playing);
        drawLetter(ctx, l, style, t, mode, i, lettersRef.current.length);
        if (l.alpha < 0.9) allReady = false;
      }

      if (allReady && !readyRef.current) {
        readyRef.current = true;
        onReady?.();
      }

      // Scan line overlay
      drawScanlines(ctx, W, H, style, t);

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [style, mode, playing, buildLetters, onReady, mousePos]);

  return (
    <canvas
      ref={canvasRef}
      width={window.innerWidth}
      height={Math.min(window.innerHeight - 320, 500)}
      style={{ display: "block", width: "100%", height: "100%" }}
    />
  );
}

// ── Update letter physics ────────────────────────────────────────────────────
function updateLetter(l, t, mode, W, H, mx, my, playing) {
  const ease = EASE + (playing ? 0 : 0.02);

  if (mode === "wave") {
    l.targetX = l.targetX; // keep x
    l.targetY = H / 2 + Math.sin(t * 2 + l.wavePhase) * 60;
    l.x += (l.targetX - l.x) * EASE_FAST;
    l.y += (l.targetY - l.y) * EASE_FAST;
    l.rotation = Math.sin(t * 1.5 + l.wavePhase) * 0.15;
  } else if (mode === "orbit") {
    l.orbitAngle += l.orbitSpeed * 0.02;
    l.x = W / 2 + Math.cos(l.orbitAngle) * l.orbitRadius * (1 + Math.sin(l.wavePhase + t) * 0.3);
    l.y = H / 2 + Math.sin(l.orbitAngle) * l.orbitRadius * 0.4;
    l.rotation = l.orbitAngle + Math.PI / 2;
  } else if (mode === "constellation") {
    // Gentle drift
    l.x += Math.sin(t * 0.3 + l.wavePhase) * 0.4;
    l.y += Math.cos(t * 0.2 + l.wavePhase) * 0.3;
  } else if (mode === "vortex") {
    l.orbitAngle += l.orbitSpeed * 0.025;
    const r = l.orbitRadius + Math.sin(t + l.wavePhase) * 20;
    const tx = W / 2 + Math.cos(l.orbitAngle + t * 0.1) * r;
    const ty = H / 2 + Math.sin(l.orbitAngle + t * 0.1) * r * 0.5;
    l.x += (tx - l.x) * EASE;
    l.y += (ty - l.y) * EASE;
    l.rotation = l.orbitAngle + Math.PI * 0.5;
  } else if (mode === "rain") {
    l.vy += 0.15;
    l.x += l.vx;
    l.y += l.vy;
    l.rotation += 0.03;
    if (l.y > H + 80) {
      l.y = -80;
      l.x = l.targetX + (Math.random() - 0.5) * 60;
      l.vy = 2 + Math.random() * 3;
      l.vx = (Math.random() - 0.5) * 1.5;
    }
  } else if (mode === "typewriter") {
    if (!l.typewriterDone) {
      l.x = l.targetX;
      l.y = l.targetY;
      l.rotation = 0;
    }
  } else {
    // scatter, stack, default
    l.x += (l.targetX - l.x) * ease;
    l.y += (l.targetY - l.y) * ease;
    l.rotation += (0 - l.rotation) * EASE_FAST;
    if (mode === "stack") {
      l.y = l.targetY + Math.sin(t * 0.8 + l.wavePhase) * 8;
    }
  }

  // Mouse repulsion
  if (mode !== "rain" && mode !== "orbit" && mode !== "vortex") {
    const dx = l.x - mx, dy = l.y - my;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 100) {
      const force = (100 - dist) / 100;
      l.x += (dx / dist) * force * 25;
      l.y += (dy / dist) * force * 25;
    }
  }

  // Alpha & scale
  l.fontSize += (l.targetFontSize - l.fontSize) * EASE_FAST;
  l.alpha = Math.min(1, l.alpha + 0.05);
  l.scale = 0.5 + l.alpha * 0.5;
}

// ── Draw a single letter ─────────────────────────────────────────────────────
function drawLetter(ctx, l, style, t, mode, index, total) {
  if (mode === "typewriter" && !l.typewriterDone) {
    // Only show if enough time has passed
    if (l.age < l.index * 0.12) return;
    l.typewriterDone = true;
  }

  ctx.save();
  ctx.translate(l.x, l.y);
  ctx.rotate(l.rotation);
  ctx.scale(l.scale, l.scale);

  const hue = (l.hueShift + t * 20) % 360;
  const glowIntensity = 0.8 + 0.2 * Math.sin(t * 2 + l.wavePhase);

  // Outer glow
  ctx.globalAlpha = l.alpha * 0.3;
  ctx.fillStyle = style.glowColor;
  ctx.shadowBlur = 40;
  ctx.shadowColor = style.glowColor;
  ctx.font = `bold ${l.fontSize * 1.2}px ${style.font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(l.char, 0, 0);

  // Main letter
  ctx.globalAlpha = l.alpha * glowIntensity;
  ctx.shadowBlur = 20;
  ctx.shadowColor = style.glowColor;
  ctx.font = `bold ${l.fontSize}px ${style.font}`;

  // Color shimmer — cycle through hue slightly
  if (style.id === "neon" || style.id === "void" || style.id === "toxic") {
    const grad = ctx.createLinearGradient(0, -l.fontSize / 2, 0, l.fontSize / 2);
    grad.addColorStop(0, style.textColor);
    grad.addColorStop(0.5, style.glowColor);
    grad.addColorStop(1, style.accentColor);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = style.textColor;
  }

  ctx.fillText(l.char, 0, 0);

  // Highlight stroke
  ctx.globalAlpha = l.alpha * 0.15;
  ctx.strokeStyle = style.accentColor;
  ctx.lineWidth = 1;
  ctx.strokeText(l.char, 0, 0);

  ctx.restore();
}

// ── Constellation connector lines ────────────────────────────────────────────
function drawConstellationLines(ctx, letters, style, t) {
  const MAX_DIST = 180;
  for (let i = 0; i < letters.length; i++) {
    for (let j = i + 1; j < letters.length; j++) {
      const a = letters[i], b = letters[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > MAX_DIST) continue;
      const alpha = (1 - dist / MAX_DIST) * 0.25 * Math.min(a.alpha, b.alpha);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = style.glowColor;
      ctx.lineWidth = 0.5;
      ctx.shadowBlur = 4;
      ctx.shadowColor = style.glowColor;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ── Background grid ──────────────────────────────────────────────────────────
function drawGrid(ctx, W, H, style, t) {
  ctx.save();
  ctx.globalAlpha = 0.04;
  ctx.strokeStyle = style.glowColor;
  ctx.lineWidth = 0.5;
  const spacing = 50;
  for (let x = 0; x < W; x += spacing) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += spacing) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Horizon glow
  const horizY = H * 0.5 + Math.sin(t * 0.3) * 20;
  const grad = ctx.createLinearGradient(0, horizY - 60, 0, horizY + 60);
  grad.addColorStop(0, "transparent");
  grad.addColorStop(0.5, style.glowColor);
  grad.addColorStop(1, "transparent");
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = grad;
  ctx.fillRect(0, horizY - 60, W, 120);
  ctx.restore();
}

// ── CRT scan lines ───────────────────────────────────────────────────────────
function drawScanlines(ctx, W, H, style, t) {
  ctx.save();
  ctx.globalAlpha = 0.03;
  for (let y = 0; y < H; y += 3) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, y, W, 1);
  }
  // Moving scan line
  const scanY = (t * 120) % H;
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = style.glowColor;
  ctx.fillRect(0, scanY, W, 2);
  ctx.restore();
}
