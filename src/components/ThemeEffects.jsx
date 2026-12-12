import { useEffect, useRef } from 'react';

// Animated overlay for the Snow / Water / Desert colour themes.
// Purely decorative: pointer-events are off and it is hidden from assistive tech.

const rand = (min, max) => min + Math.random() * (max - min);

// ---------- Snow: falling, swaying flakes + a soft snow bank ----------
function createSnow(w, h, dark) {
  const count = Math.min(160, Math.round((w * h) / 9000));
  const flakes = Array.from({ length: count }, () => ({
    x: rand(0, w), y: rand(0, h), r: rand(1.2, 4), speed: rand(0.4, 1.4),
    drift: rand(0.4, 1.2), phase: rand(0, Math.PI * 2),
  }));
  return {
    draw(ctx, t) {
      flakes.forEach((f) => {
        f.y += f.speed;
        f.x += Math.sin(t / 900 + f.phase) * f.drift * 0.5;
        if (f.y > h + 5) { f.y = -5; f.x = rand(0, w); }
        if (f.x > w + 5) f.x = -5;
        if (f.x < -5) f.x = w + 5;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fill();
        if (!dark) { ctx.strokeStyle = 'rgba(74,115,150,0.35)'; ctx.lineWidth = 1; ctx.stroke(); }
      });
      // snow bank along the bottom
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h - 14 - Math.sin(x / 90) * 6 - Math.sin(x / 33) * 3);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = dark ? 'rgba(230,241,250,0.9)' : 'rgba(255,255,255,0.97)';
      ctx.shadowColor = 'rgba(74,115,150,0.35)';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    },
  };
}

// ---------- Water: layered waves, rising bubbles, ripples ----------
function createWater(w, h, dark) {
  const bubbles = Array.from({ length: Math.min(40, Math.round(w / 40)) }, () => ({
    x: rand(0, w), y: rand(h * 0.4, h), r: rand(2, 7), speed: rand(0.3, 1), phase: rand(0, 6.28),
  }));
  const ripples = [];
  let nextRipple = 0;
  const layers = [
    { amp: 14, len: 220, speed: 0.0012, base: 46, color: dark ? 'rgba(43,188,214,0.28)' : 'rgba(14,116,144,0.22)' },
    { amp: 10, len: 150, speed: -0.0017, base: 34, color: dark ? 'rgba(111,220,236,0.28)' : 'rgba(34,184,207,0.28)' },
    { amp: 7, len: 100, speed: 0.0023, base: 22, color: dark ? 'rgba(165,243,252,0.3)' : 'rgba(124,227,242,0.4)' },
  ];
  return {
    draw(ctx, t) {
      // ripples that expand and fade
      if (t > nextRipple) {
        ripples.push({ x: rand(0, w), y: rand(h * 0.2, h * 0.8), r: 0, life: 1 });
        nextRipple = t + rand(900, 1800);
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const p = ripples[i];
        p.r += 0.9; p.life -= 0.008;
        if (p.life <= 0) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r, p.r * 0.35, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${dark ? '111,220,236' : '14,116,144'},${p.life * 0.45})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      // bubbles
      bubbles.forEach((b) => {
        b.y -= b.speed;
        b.x += Math.sin(t / 700 + b.phase) * 0.4;
        if (b.y < -10) { b.y = h + 10; b.x = rand(0, w); }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = dark ? 'rgba(165,243,252,0.7)' : 'rgba(14,116,144,0.55)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = dark ? 'rgba(165,243,252,0.12)' : 'rgba(255,255,255,0.45)';
        ctx.fill();
      });
      // waves
      layers.forEach((l) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) {
          ctx.lineTo(x, h - l.base - Math.sin(x / l.len * 6.28 + t * l.speed * 6.28) * l.amp);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = l.color;
        ctx.fill();
      });
    },
  };
}

// ---------- Desert: wind-blown sand + rolling dunes ----------
function createDesert(w, h, dark) {
  const count = Math.min(220, Math.round((w * h) / 7000));
  const grains = Array.from({ length: count }, () => ({
    x: rand(0, w), y: rand(0, h), r: rand(0.6, 2), speed: rand(1.2, 4), phase: rand(0, 6.28),
  }));
  const dunes = [
    { base: 40, amp: 16, len: 340, shift: 0, color: dark ? 'rgba(219,162,92,0.35)' : 'rgba(208,154,86,0.45)' },
    { base: 24, amp: 12, len: 240, shift: 90, color: dark ? 'rgba(236,192,136,0.4)' : 'rgba(168,100,31,0.35)' },
  ];
  return {
    draw(ctx, t) {
      // gust factor makes the wind surge and ease
      const gust = 1 + Math.sin(t / 2500) * 0.5;
      grains.forEach((g) => {
        g.x += g.speed * gust;
        g.y += Math.sin(t / 500 + g.phase) * 0.6 + 0.15;
        if (g.x > w + 5) { g.x = -5; g.y = rand(0, h); }
        if (g.y > h) g.y = 0;
        if (g.y < 0) g.y = h;
        ctx.fillStyle = dark ? 'rgba(236,192,136,0.75)' : 'rgba(168,100,31,0.6)';
        ctx.fillRect(g.x, g.y, g.r * 2.2 * gust, g.r);
      });
      dunes.forEach((d) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 12) {
          ctx.lineTo(x, h - d.base - Math.sin((x + d.shift) / d.len * 6.28) * d.amp - Math.sin(x / 90) * 3);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = d.color;
        ctx.fill();
      });
    },
  };
}

const SCENES = { snow: createSnow, water: createWater, desert: createDesert };

export default function ThemeEffects({ accent, dark, enabled }) {
  const canvasRef = useRef(null);
  const scene = SCENES[accent];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scene || !enabled) return undefined;
    const ctx = canvas.getContext('2d');
    let frame = 0;
    let effect;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      effect = scene(w, h, dark);
    };

    const loop = (t) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      effect.draw(ctx, t);
      frame = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [scene, dark, enabled]);

  if (!scene || !enabled) return null;
  return <canvas ref={canvasRef} className="theme-effects" aria-hidden="true" />;
}
