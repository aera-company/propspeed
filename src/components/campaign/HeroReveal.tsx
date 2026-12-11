"use client";

import { useEffect, useRef, useState } from "react";
import { COPY, type Lang } from "@/lib/copy";
import { useMedia } from "@/lib/useMedia";

// Hero "Reveal the difference" · teste isolado (opção B, híbrido cinematográfico).
// Cena: vídeo da água em loop (plate sem hélice, câmera travada) + a hélice em camadas de foto
// alinhadas pixel a pixel (suja e protegida). O cursor pinta uma máscara persistente que revela a
// superfície protegida só no metal; a borda segue um ruído fixo, como a textura da incrustação,
// e entra com inércia. Cáusticas correm sobre o metal para a foto pertencer à água em movimento.
// Canvas 2D, sem WebGL. Um rAF enquanto a seção está na tela; React state só para o estado dos botões.
const DIR = "/frames/reveal";
const WATER = "/media/v03/r5-water.mp4";
const PLATE = "/frames/r5l/plate_fouled.webp";
const SRC_W = 1920, SRC_H = 1080;
const GW = 480, GH = 270; // grade da máscara
const BG = "#04162c";
const BRUSH = 0.042; // raio do pincel, fração da largura da foto
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const TXT = {
  en: {
    cue: "Reveal the difference",
    hintMouse: "Move the cursor over the propeller",
    hintTouch: "Touch and drag on the propeller",
    off: "Unprotected",
    on: "With Propspeed",
    note: "Visual comparison between an unprotected propeller and one coated with Propspeed.",
    ring: "Reveal",
    group: "Propeller surface",
    aria: "Underwater view of a propeller under a motor yacht, covered in marine growth. Moving over it reveals the same propeller coated with Propspeed.",
  },
  pt: {
    cue: "Revele a diferença",
    hintMouse: "Passe o cursor sobre a hélice",
    hintTouch: "Toque e arraste sobre a hélice",
    off: "Sem proteção",
    on: "Com Propspeed",
    note: "Comparação visual entre uma hélice sem proteção e uma revestida com Propspeed.",
    ring: "Revelar",
    group: "Superfície da hélice",
    aria: "Vista subaquática de uma hélice sob uma lancha, coberta de incrustação. Ao passar sobre ela, aparece a mesma hélice revestida com Propspeed.",
  },
} as const;

type Api = { revealAll: () => void; reset: () => void };

export function HeroReveal({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const t = TXT[lang];
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const coarse = useMedia("(pointer: coarse)");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<Api | null>(null);
  const [stage, setStage] = useState<0 | 1 | 2>(0); // 0 suja · 1 parcial · 2 protegida

  useEffect(() => {
    const canvas = canvasRef.current, stageEl = stageRef.current, hit = hitRef.current, ring = ringRef.current;
    if (!canvas || !stageEl || !hit || !ring) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let alive = true, inView = true, raf = 0, last = performance.now();

    const img = (src: string) => { const i = new window.Image(); i.decoding = "async"; i.src = src; return i; };
    const ok = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
    const core = img(`${DIR}/core.webp`), fringe = img(`${DIR}/fringe.webp`), coated = img(`${DIR}/coated.webp`);
    const caustic = img(`${DIR}/caustic.webp`), plate = img(PLATE), haze = img(`${DIR}/haze.webp`);
    const water = document.createElement("video");
    Object.assign(water, { src: WATER, muted: true, loop: true, playsInline: true, preload: "auto" });
    water.setAttribute("muted", "");
    water.setAttribute("playsinline", "");
    const live = () => !reduced && water.readyState >= 2 && water.videoWidth > 0;
    if (!reduced) water.play().catch(() => {});

    const off = (w: number, h: number) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };
    const maskC = off(GW, GH), fringeC = off(SRC_W, SRC_H), coatedC = off(SRC_W, SRC_H), caustC = off(SRC_W / 2, SRC_H / 2);
    const mctx = maskC.getContext("2d")!, fctx = fringeC.getContext("2d")!, cctx = coatedC.getContext("2d")!, kctx = caustC.getContext("2d")!;
    const hazeMaskC = off(GW, GH), hazeC = off(SRC_W / 2, SRC_H / 2);
    const hmctx = hazeMaskC.getContext("2d")!, hctx = hazeC.getContext("2d")!;
    const hazeData = hmctx.createImageData(GW, GH);
    for (let i = 0; i < GW * GH; i++) { hazeData.data[i * 4] = hazeData.data[i * 4 + 1] = hazeData.data[i * 4 + 2] = 255; }
    // bolha de ar: miolo transparente, borda clara, um brilho no alto
    const bubbleSprite = off(48, 48);
    {
      const g = bubbleSprite.getContext("2d")!, r = 24;
      const grd = g.createRadialGradient(r, r, r * 0.45, r, r, r);
      grd.addColorStop(0, "rgba(255,255,255,0)");
      grd.addColorStop(0.7, "rgba(210,236,255,0.18)");
      grd.addColorStop(0.9, "rgba(240,250,255,0.85)");
      grd.addColorStop(1, "rgba(240,250,255,0)");
      g.fillStyle = grd; g.beginPath(); g.arc(r, r, r, 0, 6.2832); g.fill();
      g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(r * 0.68, r * 0.62, r * 0.16, 0, 6.2832); g.fill();
    }
    type Bub = { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number; w: number };
    const bubs: Bub[] = [];
    const emit = (gx: number, gy: number, n: number) => {
      if (reduced) return;
      for (let k = 0; k < n && bubs.length < 220; k++) {
        bubs.push({
          x: (gx + (Math.random() - 0.5) * 10) / GW, y: (gy + (Math.random() - 0.5) * 10) / GH,
          vx: (Math.random() - 0.4) * 0.012, vy: -(0.035 + Math.random() * 0.07),
          r: 0.0012 + Math.random() ** 2 * 0.0042, age: 0, life: 1.4 + Math.random() * 2.2, w: Math.random() * 6.28,
        });
      }
    };
    const maskData = mctx.createImageData(GW, GH);
    for (let i = 0; i < GW * GH; i++) { maskData.data[i * 4] = maskData.data[i * 4 + 1] = maskData.data[i * 4 + 2] = 255; }

    // ruído de valor fixo no espaço: dá à borda da revelação a irregularidade da incrustação
    const N = GW * GH;
    const nz = new Float32Array(N);
    {
      const rnd = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
      const layer = (cell: number, s: number, amp: number) => {
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
          const fx = x / cell, fy = y / cell, x0 = Math.floor(fx), y0 = Math.floor(fy);
          const ux = fx - x0, uy = fy - y0, sx = ux * ux * (3 - 2 * ux), sy = uy * uy * (3 - 2 * uy);
          const a = rnd(x0, y0, s), b = rnd(x0 + 1, y0, s), cc = rnd(x0, y0 + 1, s), d = rnd(x0 + 1, y0 + 1, s);
          nz[y * GW + x] += (a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy - 0.5) * 2 * amp;
        }
      };
      layer(26, 1, 0.55); layer(11, 2, 0.3); layer(5, 3, 0.15);
    }
    // cur = campo rápido (a água turva chega primeiro); slow = campo lento (a superfície nítida assenta depois)
    const target = new Float32Array(N), cur = new Float32Array(N), slow = new Float32Array(N), weight = new Float32Array(N);
    let wsum = 0, dirty = false, needComposite = true, frac = 0, lastStage = -1;
    let wave = -1; // raio da onda de "revelar tudo", em células; -1 = parada
    let back = -1; // raio da onda de volta (das pontas para o cubo); -1 = parada
    const hubG = { x: (1285 / SRC_W) * GW, y: (610 / SRC_H) * GH };

    const readWeight = () => {
      const tmp = off(GW, GH), tc = tmp.getContext("2d")!;
      tc.drawImage(coated, 0, 0, GW, GH);
      const d = tc.getImageData(0, 0, GW, GH).data;
      wsum = 0;
      for (let i = 0; i < N; i++) { weight[i] = d[i * 4 + 3] / 255; wsum += weight[i]; }
      needComposite = true;
      dirty = true; // recalcula a fração revelada agora que o peso do metal existe
    };
    coated.addEventListener("load", readWeight);
    fringe.addEventListener("load", () => { needComposite = true; });

    const stamp = (gx: number, gy: number) => {
      const R = BRUSH * GW * 1.25;
      const x0 = Math.max(0, Math.floor(gx - R * 1.5)), x1 = Math.min(GW - 1, Math.ceil(gx + R * 1.5));
      const y0 = Math.max(0, Math.floor(gy - R * 1.5)), y1 = Math.min(GH - 1, Math.ceil(gy + R * 1.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * GW + x;
        const d = Math.hypot(x - gx, y - gy) * (1 + 0.45 * nz[i]);
        const v = sstep(1, 0.25, d / R);
        if (v > target[i]) target[i] = v;
      }
      const ci = Math.round(clamp(gy, 0, GH - 1)) * GW + Math.round(clamp(gx, 0, GW - 1));
      if (weight[ci] > 0.3 && slow[ci] < 0.9 && Math.random() < 0.6) emit(gx, gy, 1 + ((Math.random() * 2) | 0));
      dirty = true;
    };
    let lastG: { x: number; y: number } | null = null;
    const stroke = (gx: number, gy: number) => {
      if (lastG) {
        const dx = gx - lastG.x, dy = gy - lastG.y, n = Math.min(40, Math.ceil(Math.hypot(dx, dy) / (BRUSH * GW * 0.4)));
        for (let k = 1; k <= n; k++) stamp(lastG.x + (dx * k) / n, lastG.y + (dy * k) / n);
      } else stamp(gx, gy);
      lastG = { x: gx, y: gy };
    };

    apiRef.current = {
      revealAll: () => { back = -1; wave = 0; dirty = true; kick(); },
      reset: () => { wave = -1; back = 190; lastG = null; dirty = true; kick(); },
    };
    // ?still=0.5 abre com parte da hélice já revelada (para styleframes)
    const still = parseFloat(new URLSearchParams(window.location.search).get("still") ?? "");
    if (still > 0) {
      const R = still * 95;
      for (let i = 0; i < N; i++) {
        const d = Math.hypot((i % GW) - hubG.x, Math.floor(i / GW) - hubG.y) * (1 + 0.3 * nz[i]);
        target[i] = cur[i] = slow[i] = sstep(R + 6, R - 6, d);
      }
      dirty = true;
    }

    // placement e balanço (guardados para converter o ponteiro em coordenada da foto)
    const pl = { dx: 0, dy: 0, dw: 1, dh: 1, portrait: false, ox: 0, oy: 0, dpr: 1 };
    const place = (cw: number, ch: number) => {
      const ir = SRC_W / SRC_H, fx = 1227.8 / SRC_W, fy = 615.3 / SRC_H;
      if (cw / ch < 0.9) {
        const dw = cw * 2.0, dh = dw / ir;
        Object.assign(pl, { dx: cw / 2 - dw * fx, dy: ch * 0.56 - dh * fy, dw, dh, portrait: true });
      } else {
        let dw = cw, dh = cw / ir;
        if (cw / ch < ir) { dh = ch; dw = ch * ir; }
        dw *= 1.04; dh *= 1.04;
        Object.assign(pl, { dx: Math.min(0, Math.max(cw - dw, cw / 2 - dw * fx)), dy: (ch - dh) / 2, dw, dh, portrait: false });
      }
      // área de toque: caixa do disco da hélice
      const r = (330 / SRC_W) * pl.dw * 1.08, cx = pl.dx + fx * pl.dw, cy = pl.dy + fy * pl.dh;
      hit.style.left = `${(cx - r) / pl.dpr}px`;
      hit.style.top = `${(cy - r) / pl.dpr}px`;
      hit.style.width = hit.style.height = `${(2 * r) / pl.dpr}px`;
    };
    const resize = () => {
      pl.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * pl.dpr);
      canvas.height = Math.round(canvas.clientHeight * pl.dpr);
      place(canvas.width, canvas.height);
      kick();
    };

    const toGrid = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * pl.dpr - pl.ox, y = (e.clientY - r.top) * pl.dpr - pl.oy;
      return { x: ((x - pl.dx) / pl.dw) * GW, y: ((y - pl.dy) / pl.dh) * GH };
    };
    let touching = false;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.pointerType === "pen") {
        const g = toGrid(e);
        stroke(g.x, g.y);
        const r = stageEl.getBoundingClientRect();
        ring.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0)`;
      } else if (touching) {
        const g = toGrid(e);
        stroke(g.x, g.y);
      }
      kick();
    };
    const onLeave = () => { lastG = null; };
    const onHitDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        touching = true; lastG = null;
        try { hit.setPointerCapture(e.pointerId); } catch { /* ponteiro sintético em teste */ }
        const g = toGrid(e); stroke(g.x, g.y); kick();
      }
    };
    const onHitUp = () => { touching = false; lastG = null; };
    const ringOn = (e: PointerEvent) => { if (e.pointerType !== "touch") ring.style.opacity = "1"; };
    const ringOff = () => { ring.style.opacity = "0"; };
    stageEl.addEventListener("pointermove", onMove);
    stageEl.addEventListener("pointerleave", onLeave);
    hit.addEventListener("pointerdown", onHitDown);
    hit.addEventListener("pointerup", onHitUp);
    hit.addEventListener("pointercancel", onHitUp);
    hit.addEventListener("pointerenter", ringOn);
    hit.addEventListener("pointerleave", ringOff);

    // partículas em suspensão
    const parts = Array.from({ length: 42 }, () => ({
      x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 1.6, a: 0.08 + Math.random() * 0.22,
      vx: -(0.004 + Math.random() * 0.01), vy: -(0.002 + Math.random() * 0.006), p: Math.random() * 6.28,
    }));

    const updateMask = (dt: number) => {
      if (wave >= 0) {
        wave += dt * 150;
        for (let i = 0; i < N; i++) {
          if (weight[i] <= 0) continue;
          const d = Math.hypot((i % GW) - hubG.x, Math.floor(i / GW) - hubG.y) * (1 + 0.3 * nz[i]);
          const v = sstep(wave, wave - 14, d);
          if (v > target[i]) target[i] = v;
        }
        if (wave > 190) { wave = -1; for (let i = 0; i < N; i++) if (weight[i] > 0) target[i] = 1; }
      }
      if (back >= 0) {
        back -= dt * 130;
        for (let i = 0; i < N; i++) {
          if (target[i] <= 0) continue;
          const d = Math.hypot((i % GW) - hubG.x, Math.floor(i / GW) - hubG.y) * (1 + 0.3 * nz[i]);
          const v = sstep(back + 14, back, d);
          if (v < target[i]) target[i] = v;
        }
        if (back < -16) { back = -1; target.fill(0); }
      }
      // bolhas ao longo da frente das ondas
      const front = wave >= 0 ? wave : back >= 0 ? back : -1;
      if (front > 4) for (let q = 0; q < 5; q++) {
        const an = Math.random() * 6.2832, gx = hubG.x + Math.cos(an) * front, gy = hubG.y + Math.sin(an) * front;
        if (gx > 0 && gx < GW && gy > 0 && gy < GH && weight[Math.round(gy) * GW + Math.round(gx)] > 0.3) emit(gx, gy, 1);
      }
      const k = reduced ? 1 : 1 - Math.exp(-dt * 6), k2 = reduced ? 1 : 1 - Math.exp(-dt * 1.7);
      let moving = false, acc = 0;
      const d = maskData.data, hd = hazeData.data;
      const edge = (v: number, i: number) => (v <= 0 ? 0 : v >= 1 ? 1 : sstep(0.3, 0.7, v + nz[i] * 0.9 * v * (1 - v)));
      for (let i = 0; i < N; i++) {
        let v = cur[i], u = slow[i];
        const tg = target[i];
        if (v !== tg) {
          v += (tg - v) * k;
          if (Math.abs(tg - v) < 0.004) v = tg; else moving = true;
          cur[i] = v;
        }
        if (u !== v) {
          u += (v - u) * k2;
          if (Math.abs(v - u) < 0.004) u = v; else moving = true;
          slow[i] = u;
        }
        const a = edge(u, i);
        d[i * 4 + 3] = a * 255;
        hd[i * 4 + 3] = Math.min(1, Math.abs(edge(v, i) - a) * 1.25) * 255; // névoa onde o rápido já chegou e o nítido ainda não
        acc += a * weight[i];
      }
      mctx.putImageData(maskData, 0, 0);
      hmctx.putImageData(hazeData, 0, 0);
      frac = wsum > 0 ? acc / wsum : 0;
      needComposite = true;
      dirty = moving || wave >= 0 || back >= 0;
      const st = frac < 0.015 ? 0 : frac > 0.97 ? 2 : 1;
      if (st !== lastStage) { lastStage = st; setStage(st as 0 | 1 | 2); }
    };
    const composite = () => {
      needComposite = false;
      if (ok(fringe)) {
        fctx.globalCompositeOperation = "source-over";
        fctx.clearRect(0, 0, SRC_W, SRC_H);
        fctx.drawImage(fringe, 0, 0, SRC_W, SRC_H);
        fctx.globalCompositeOperation = "destination-out";
        fctx.drawImage(maskC, 0, 0, SRC_W, SRC_H);
      }
      if (ok(coated)) {
        cctx.globalCompositeOperation = "source-over";
        cctx.clearRect(0, 0, SRC_W, SRC_H);
        cctx.drawImage(coated, 0, 0, SRC_W, SRC_H);
        cctx.globalCompositeOperation = "destination-in";
        cctx.drawImage(maskC, 0, 0, SRC_W, SRC_H);
      }
      if (ok(haze)) {
        hctx.globalCompositeOperation = "source-over";
        hctx.clearRect(0, 0, hazeC.width, hazeC.height);
        hctx.drawImage(haze, 0, 0, hazeC.width, hazeC.height);
        hctx.globalCompositeOperation = "destination-in";
        hctx.drawImage(hazeMaskC, 0, 0, hazeC.width, hazeC.height);
      }
    };
    let pattern: CanvasPattern | null = null;
    const caustics = (time: number) => {
      if (!ok(caustic) || !ok(coated)) return false;
      pattern ??= kctx.createPattern(caustic, "repeat");
      if (!pattern) return false;
      const w = caustC.width, h = caustC.height;
      kctx.globalCompositeOperation = "source-over";
      kctx.globalAlpha = 1;
      kctx.fillStyle = pattern;
      for (const [sc, vx, vy, al] of [[1.25, 9, 5, 1], [0.8, -6, 8, 0.5]] as const) {
        kctx.setTransform(sc, 0, 0, sc, ((time * vx) % 512) * sc, ((time * vy) % 512) * sc);
        kctx.globalAlpha = al;
        kctx.fillRect(-512, -512, w / sc + 1024, h / sc + 1024);
      }
      kctx.setTransform(1, 0, 0, 1, 0, 0);
      kctx.globalAlpha = 1;
      kctx.globalCompositeOperation = "destination-in";
      kctx.drawImage(coated, 0, 0, w, h);
      return true;
    };

    function frame(now: number) {
      raf = 0;
      if (!alive || !ctx || !canvas) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const time = now / 1000;
      if (dirty) updateMask(dt);
      if (needComposite) composite();

      const cw = canvas.width, ch = canvas.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, cw, ch);
      // movimento de câmera sutil: a câmera presa ao casco acompanha a ondulação
      const sw = reduced ? 0 : 1;
      pl.ox = sw * (Math.sin(time * 0.41) * 0.005 + Math.sin(time * 0.97 + 1.3) * 0.0015) * cw;
      pl.oy = sw * (Math.sin(time * 0.33 + 0.6) * 0.007 + Math.sin(time * 1.21) * 0.002) * ch;
      ctx.translate(pl.ox, pl.oy);
      const { dx, dy, dw, dh } = pl;
      if (live()) ctx.drawImage(water, dx, dy, dw, dh);
      else if (ok(plate)) ctx.drawImage(plate, dx, dy, dw, dh);
      if (ok(core)) ctx.drawImage(core, dx, dy, dw, dh);
      ctx.drawImage(fringeC, dx, dy, dw, dh);
      ctx.drawImage(coatedC, dx, dy, dw, dh);
      ctx.drawImage(hazeC, dx, dy, dw, dh);
      if (!reduced && caustics(time)) {
        ctx.globalCompositeOperation = "soft-light";
        ctx.globalAlpha = 0.3;
        ctx.drawImage(caustC, dx, dy, dw, dh);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      }
      if (!reduced) {
        ctx.fillStyle = "#dff1ff";
        for (const p of parts) {
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < -0.02) p.x = 1.02;
          if (p.y < -0.02) p.y = 1.02;
          ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(time * 1.3 + p.p));
          ctx.beginPath();
          ctx.arc(dx + p.x * dw, dy + p.y * dh, p.s * pl.dpr, 0, 6.2832);
          ctx.fill();
        }
        // bolhas soltas pelo traço e pelas ondas
        for (let i = bubs.length - 1; i >= 0; i--) {
          const b = bubs[i];
          b.age += dt;
          if (b.age > b.life) { bubs.splice(i, 1); continue; }
          b.x += (b.vx + Math.sin(b.age * 5 + b.w) * 0.006) * dt;
          b.y += b.vy * dt;
          const lf = b.age / b.life, rr = b.r * (1 + lf * 0.9) * dw;
          ctx.globalAlpha = Math.min(1, b.age * 6) * (1 - lf * lf) * 0.9;
          ctx.drawImage(bubbleSprite, dx + b.x * dw - rr, dy + b.y * dh - rr, rr * 2, rr * 2);
        }
        ctx.globalAlpha = 1;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (pl.portrait) {
        const f = dh * 0.24;
        const top = ctx.createLinearGradient(0, dy, 0, dy + f);
        top.addColorStop(0, BG); top.addColorStop(1, "rgba(4,22,44,0)");
        ctx.fillStyle = top; ctx.fillRect(0, 0, cw, dy + f);
        const bot = ctx.createLinearGradient(0, dy + dh - f, 0, dy + dh);
        bot.addColorStop(0, "rgba(4,22,44,0)"); bot.addColorStop(1, BG);
        ctx.fillStyle = bot; ctx.fillRect(0, dy + dh - f, cw, ch);
      }
      if (inView && (!reduced || dirty || needComposite)) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && alive) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (!reduced) { if (inView) water.play().catch(() => {}); else water.pause(); }
      if (inView) kick();
    });
    io.observe(stageEl);
    resize();
    window.addEventListener("resize", resize);
    for (const i of [core, fringe, coated, plate]) i.addEventListener("load", () => { needComposite = true; kick(); });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      stageEl.removeEventListener("pointermove", onMove);
      stageEl.removeEventListener("pointerleave", onLeave);
      hit.removeEventListener("pointerdown", onHitDown);
      hit.removeEventListener("pointerup", onHitUp);
      hit.removeEventListener("pointercancel", onHitUp);
      hit.removeEventListener("pointerenter", ringOn);
      hit.removeEventListener("pointerleave", ringOff);
      water.pause();
      water.removeAttribute("src");
      water.load();
      apiRef.current = null;
    };
  }, [reduced]);

  const btn = "micro px-3 py-2 transition-colors";
  return (
    <section ref={stageRef} className="relative h-[100svh] w-full overflow-hidden bg-background">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label={t.aria} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/50 via-background/5 to-transparent" aria-hidden />
      <div ref={hitRef} className="absolute rounded-full" style={{ touchAction: "none", cursor: "none" }} aria-hidden />
      <div
        ref={ringRef}
        className="pointer-events-none absolute left-0 top-0 opacity-0 transition-opacity duration-300"
        aria-hidden
      >
        <span className="absolute -left-7 -top-7 block h-14 w-14 rounded-full border border-foreground/80" />
        <span className="micro absolute left-9 top-[-6px] whitespace-nowrap text-foreground/90">{t.ring}</span>
      </div>

      <div className="pointer-events-none absolute left-[6vw] top-[13vh] w-[88vw] md:top-auto md:bottom-[15vh] md:w-[46vw]">
        <p className="micro mb-4 text-foreground/75">{c.tag}</p>
        <h1 className="text-[clamp(42px,6.4vw,116px)] font-bold leading-[0.95] tracking-[-0.03em]">{c.seal}</h1>
        <p className="mt-4 max-w-[30ch] text-[clamp(16px,1.5vw,23px)] leading-snug text-foreground/90 md:mt-6">{c.sub}</p>
      </div>

      <div className="absolute inset-x-[6vw] bottom-[4.5vh] flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="pointer-events-none">
          <p className="flex items-center gap-3 text-[clamp(15px,1.25vw,19px)] font-bold text-gold">
            <span className="inline-block h-3 w-3 rounded-full border border-gold" aria-hidden />
            {t.cue}
          </p>
          <p className="micro mt-2 text-foreground/75">{coarse ? t.hintTouch : t.hintMouse}</p>
        </div>
        <div className="flex flex-col gap-2 md:items-end">
          <div role="group" aria-label={t.group} className="flex w-fit border border-foreground/30">
            <button type="button" aria-pressed={stage === 0} onClick={() => apiRef.current?.reset()}
              className={`${btn} ${stage === 0 ? "bg-foreground text-background" : "text-foreground/80 hover:text-foreground"}`}>
              {t.off}
            </button>
            <button type="button" aria-pressed={stage === 2} onClick={() => apiRef.current?.revealAll()}
              className={`${btn} ${stage === 2 ? "bg-gold text-background" : "text-foreground/80 hover:text-foreground"}`}>
              {t.on}
            </button>
          </div>
          <p className="max-w-[46ch] text-[11px] leading-snug text-foreground/60 md:text-right">{t.note}</p>
        </div>
      </div>
    </section>
  );
}
