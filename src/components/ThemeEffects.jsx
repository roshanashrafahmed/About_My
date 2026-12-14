import { useEffect, useRef } from 'react';

// Animated overlay for every colour theme (Snow / Water / Desert are the detailed scenes;
// the rest are lighter ambient effects tinted with the theme's own colours).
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

// ---------- Ambient scenes for the plain colour themes ----------
// Colours come from the active theme's CSS variables so they follow the accent.
let paletteCache = { at: -1e9, c: null };
function palette(t) {
  if (t - paletteCache.at > 400) {
    const cs = getComputedStyle(document.documentElement);
    const rgb = (name, fallback) => {
      const m = /^#?([0-9a-f]{6})$/i.exec(cs.getPropertyValue(name).trim());
      if (!m) return fallback;
      const n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    paletteCache = { at: t, c: { a: rgb('--brand', [40, 111, 108]), b: rgb('--brand-2', [74, 156, 152]), c: rgb('--brand-3', [255, 182, 72]) } };
  }
  return paletteCache.c;
}
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// Default: soft fireflies drifting and pulsing
function createFireflies(w, h, dark) {
  const flies = Array.from({ length: Math.min(36, Math.round(w / 45)) }, () => ({
    x: rand(0, w), y: rand(0, h), r: rand(1.5, 3.5), phase: rand(0, 6.28), sp: rand(0.2, 0.6), dir: rand(0, 6.28),
  }));
  return {
    draw(ctx, t) {
      const p = palette(t);
      flies.forEach((f) => {
        f.dir += Math.sin(t / 1500 + f.phase) * 0.03;
        f.x += Math.cos(f.dir) * f.sp; f.y += Math.sin(f.dir) * f.sp;
        if (f.x < -10) f.x = w + 10; if (f.x > w + 10) f.x = -10;
        if (f.y < -10) f.y = h + 10; if (f.y > h + 10) f.y = -10;
        const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t / 700 + f.phase));
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 5);
        g.addColorStop(0, rgba(dark ? p.b : p.c, a));
        g.addColorStop(1, rgba(dark ? p.b : p.c, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 5, 0, 6.28); ctx.fill();
      });
    },
  };
}

// Ocean: twinkling four-point sparkles + an occasional shooting star
function createSparkles(w, h, dark) {
  const stars = Array.from({ length: Math.min(50, Math.round(w / 30)) }, () => ({
    x: rand(0, w), y: rand(0, h * 0.85), s: rand(2, 6), phase: rand(0, 6.28), sp: rand(0.8, 2),
  }));
  let shoot = null; let nextShoot = 2000;
  return {
    draw(ctx, t) {
      const p = palette(t);
      const col = dark ? [210, 228, 255] : p.a;
      stars.forEach((st) => {
        const k = Math.max(0, Math.sin(t / 600 * st.sp + st.phase));
        if (k < 0.05) return;
        const r = st.s * k;
        ctx.fillStyle = rgba(col, 0.15 + 0.6 * k);
        ctx.beginPath();
        ctx.moveTo(st.x, st.y - r); ctx.quadraticCurveTo(st.x, st.y, st.x + r, st.y);
        ctx.quadraticCurveTo(st.x, st.y, st.x, st.y + r); ctx.quadraticCurveTo(st.x, st.y, st.x - r, st.y);
        ctx.quadraticCurveTo(st.x, st.y, st.x, st.y - r); ctx.fill();
      });
      if (!shoot && t > nextShoot) { shoot = { x: rand(w * 0.3, w), y: rand(0, h * 0.3), life: 1 }; nextShoot = t + rand(5000, 9000); }
      if (shoot) {
        shoot.x -= 9; shoot.y += 4; shoot.life -= 0.02;
        if (shoot.life <= 0) shoot = null;
        else {
          const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x + 90, shoot.y - 40);
          g.addColorStop(0, rgba(col, shoot.life * 0.8)); g.addColorStop(1, rgba(col, 0));
          ctx.strokeStyle = g; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x + 90, shoot.y - 40); ctx.stroke();
        }
      }
    },
  };
}

// Violet: slow aurora ribbons along the top
function createAurora(w, h, dark) {
  return {
    draw(ctx, t) {
      const p = palette(t);
      [[p.a, 0, 0.0004, 70], [p.b, 1.7, 0.0006, 55], [p.c, 3.2, 0.0005, 40]].forEach(([c, ph, sp, amp], i) => {
        const top = h * (0.06 + i * 0.07);
        ctx.beginPath(); ctx.moveTo(0, 0);
        for (let x = 0; x <= w; x += 10) ctx.lineTo(x, top + Math.sin(x / 260 + t * sp + ph) * amp + Math.sin(x / 120 - t * sp * 1.7) * 14);
        ctx.lineTo(w, 0); ctx.closePath();
        const g = ctx.createLinearGradient(0, 0, 0, top + amp + 40);
        g.addColorStop(0, rgba(c, 0)); g.addColorStop(0.6, rgba(c, dark ? 0.16 : 0.09)); g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.fill();
      });
    },
  };
}

// Rose: falling, tumbling petals
function createPetals(w, h, dark) {
  const petals = Array.from({ length: Math.min(28, Math.round(w / 55)) }, () => ({
    x: rand(0, w), y: rand(-h, h), s: rand(6, 12), sp: rand(0.5, 1.2), rot: rand(0, 6.28), vr: rand(-0.03, 0.03), phase: rand(0, 6.28),
  }));
  return {
    draw(ctx, t) {
      const p = palette(t);
      petals.forEach((q) => {
        q.y += q.sp; q.x += Math.sin(t / 1000 + q.phase) * 0.7; q.rot += q.vr;
        if (q.y > h + 20) { q.y = -20; q.x = rand(0, w); }
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
        ctx.scale(1, 0.6 + 0.4 * Math.abs(Math.sin(t / 900 + q.phase)));
        ctx.fillStyle = rgba(dark ? p.b : p.b, dark ? 0.6 : 0.5);
        ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.55, 0, 0, 6.28); ctx.fill();
        ctx.restore();
      });
    },
  };
}

// Sunset: big soft bokeh lights drifting upward + a warm glow at the bottom
function createBokeh(w, h, dark) {
  const orbs = Array.from({ length: Math.min(16, Math.round(w / 100)) }, () => ({
    x: rand(0, w), y: rand(0, h), r: rand(20, 70), sp: rand(0.15, 0.45), phase: rand(0, 6.28), k: Math.random(),
  }));
  return {
    draw(ctx, t) {
      const p = palette(t);
      const glow = ctx.createLinearGradient(0, h, 0, h * 0.55);
      glow.addColorStop(0, rgba(p.c, dark ? 0.16 : 0.18)); glow.addColorStop(1, rgba(p.c, 0));
      ctx.fillStyle = glow; ctx.fillRect(0, h * 0.55, w, h * 0.45);
      orbs.forEach((o) => {
        o.y -= o.sp; o.x += Math.sin(t / 2000 + o.phase) * 0.3;
        if (o.y < -o.r) { o.y = h + o.r; o.x = rand(0, w); }
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        const c = o.k > 0.5 ? p.b : p.c;
        g.addColorStop(0, rgba(c, 0.16 + 0.06 * Math.sin(t / 900 + o.phase))); g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 6.28); ctx.fill();
      });
    },
  };
}

// Forest: drifting leaves
function createLeaves(w, h, dark) {
  const leaves = Array.from({ length: Math.min(22, Math.round(w / 70)) }, () => ({
    x: rand(0, w), y: rand(-h, h), s: rand(7, 13), sp: rand(0.5, 1.1), rot: rand(0, 6.28), vr: rand(-0.025, 0.025), phase: rand(0, 6.28), k: Math.random(),
  }));
  return {
    draw(ctx, t) {
      const p = palette(t);
      leaves.forEach((l) => {
        l.y += l.sp; l.x += Math.sin(t / 1100 + l.phase) * 0.9; l.rot += l.vr;
        if (l.y > h + 20) { l.y = -20; l.x = rand(0, w); }
        ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot);
        ctx.fillStyle = rgba(l.k > 0.75 ? p.c : p.b, dark ? 0.55 : 0.45);
        ctx.beginPath(); ctx.moveTo(0, -l.s);
        ctx.quadraticCurveTo(l.s * 0.8, 0, 0, l.s); ctx.quadraticCurveTo(-l.s * 0.8, 0, 0, -l.s); ctx.fill();
        ctx.strokeStyle = rgba(p.a, 0.4); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -l.s); ctx.lineTo(0, l.s); ctx.stroke();
        ctx.restore();
      });
    },
  };
}

// Crimson: glowing embers rising and flickering out
function createEmbers(w, h, dark) {
  const embers = Array.from({ length: Math.min(50, Math.round(w / 30)) }, () => ({
    x: rand(0, w), y: rand(0, h), r: rand(1, 2.8), sp: rand(0.5, 1.6), phase: rand(0, 6.28),
  }));
  return {
    draw(ctx, t) {
      const p = palette(t);
      embers.forEach((e) => {
        e.y -= e.sp; e.x += Math.sin(t / 600 + e.phase) * 0.5;
        if (e.y < -10) { e.y = h + 10; e.x = rand(0, w); }
        const fade = Math.min(1, Math.max(0, e.y / h + 0.15));
        const a = fade * (0.35 + 0.4 * Math.abs(Math.sin(t / 250 + e.phase)));
        const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
        g.addColorStop(0, rgba(p.c, a)); g.addColorStop(0.4, rgba(p.b, a * 0.6)); g.addColorStop(1, rgba(p.a, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 4, 0, 6.28); ctx.fill();
      });
    },
  };
}

// Graphite: faint diagonal rain streaks
function createStreaks(w, h, dark) {
  const drops = Array.from({ length: Math.min(70, Math.round(w / 22)) }, () => ({
    x: rand(0, w), y: rand(0, h), len: rand(14, 38), sp: rand(5, 11),
  }));
  return {
    draw(ctx) {
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.22)' : 'rgba(51,65,85,0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      drops.forEach((d) => {
        d.y += d.sp; d.x -= d.sp * 0.25;
        if (d.y > h + 40 || d.x < -40) { d.y = -40; d.x = rand(0, w + 100); }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.len * 0.25, d.y - d.len);
      });
      ctx.stroke();
    },
  };
}

const SCENES = {
  snow: createSnow, water: createWater, desert: createDesert,
  custom: createAurora, ocean: createSparkles, violet: createAurora, rose: createPetals,
  sunset: createBokeh, forest: createLeaves, crimson: createEmbers, graphite: createStreaks,
};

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
