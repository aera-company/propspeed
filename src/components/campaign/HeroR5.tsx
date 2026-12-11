"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { COPY, type Lang } from "@/lib/copy";
import { useMedia } from "@/lib/useMedia";

// Abertura V03 · R5. Foto real da popa navegando, vista por baixo d'água, em camadas:
//   1. fundo (plate sem hélice): vive no tempo, com o balanço do mar (still agora; vídeo da água depois)
//   2. camada RGBA da hélice: guiada pelo scroll. Parada → acelera suja → espiral limpa → amarela.
//      Quadros de cgi/propeller/comp/hero_r5_layer.py; cada um depende só da posição do scroll.
//   3. bolhas: saem das pontas das pás conforme a velocidade, mais algumas soltas na água.
// Um único rAF desenha tudo enquanto a seção está na tela (IntersectionObserver); nada de React
// state no loop. Título e logo em HTML, por ref.
const DIR = "/frames/r5l";
// vídeo da água (Kling 2.5, quadro inicial = final = plate sujo, loop sem emenda). Enquanto não
// tem quadro, o fundo é o plate still.
const WATER = "/media/v03/r5-water.mp4";
const FRAME_COUNT = 144;
const SRC_W = 1920, SRC_H = 1080; // espaço das medidas da foto
const BG = "#04162c";
const SPAN_VH = 280;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (u: number, a: number, b: number) => ease(clamp((u - a) / (b - a)));

type Step = { speed: number; theta: number; wipe: number; plate: number };
type Meta = {
  disc: { cx: number; cy: number; rx: number; ratio: number; phi: number };
  timeline: Step[];
};
type Bubble = { x: number; y: number; vx: number; vy: number; r: number; gr: number; life: number; age: number; wob: number; bokeh: boolean };

function makeSprite(size: number, bokeh: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = size / 2;
  if (bokeh) {
    const grd = g.createRadialGradient(r, r, r * 0.2, r, r, r);
    grd.addColorStop(0, "rgba(220,240,255,0.10)");
    grd.addColorStop(0.75, "rgba(220,240,255,0.18)");
    grd.addColorStop(0.92, "rgba(235,248,255,0.35)");
    grd.addColorStop(1, "rgba(235,248,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, size, size);
    return c;
  }
  // bolha de ar na água: miolo transparente, borda clara, um brilho no alto
  const grd = g.createRadialGradient(r, r, r * 0.45, r, r, r);
  grd.addColorStop(0, "rgba(255,255,255,0)");
  grd.addColorStop(0.7, "rgba(210,236,255,0.18)");
  grd.addColorStop(0.9, "rgba(240,250,255,0.85)");
  grd.addColorStop(1, "rgba(240,250,255,0)");
  g.fillStyle = grd;
  g.beginPath();
  g.arc(r, r, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.beginPath();
  g.arc(r * 0.68, r * 0.62, r * 0.16, 0, Math.PI * 2);
  g.fill();
  return c;
}

export function HeroR5({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let meta: Meta | null = null;
    let alive = true;
    let inView = true;
    let raf = 0;
    let last = performance.now();
    const bubbles: Bubble[] = [];
    let emitAcc = 0;
    const spriteB = makeSprite(64, false);
    const spriteK = makeSprite(128, true);

    const load = (src: string) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      return img;
    };
    const plateF = load(`${DIR}/plate_fouled.webp`);
    const water = document.createElement("video");
    water.src = WATER;
    water.muted = true;
    water.loop = true;
    water.playsInline = true;
    water.preload = "auto";
    water.setAttribute("muted", "");
    water.setAttribute("playsinline", "");
    const waterOk = () => !reduced && water.readyState >= 2 && water.videoWidth > 0;
    if (!reduced) water.play().catch(() => {});
    const plateC = load(`${DIR}/plate_coated.webp`);
    const layers: HTMLImageElement[] = [];
    let done = 0;
    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = load(`${DIR}/l_${String(i).padStart(4, "0")}.webp`);
      const tick = () => {
        done++;
        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${done / FRAME_COUNT})`;
          if (done === FRAME_COUNT) barRef.current.style.opacity = "0";
        }
      };
      img.addEventListener("load", tick);
      img.addEventListener("error", tick);
      layers.push(img);
    }
    fetch(`${DIR}/timeline.json`).then((r) => r.json()).then((m: Meta) => { meta = m; });

    const ok = (im?: HTMLImageElement) => !!im && im.complete && im.naturalWidth > 0;
    const nearestLayer = (i: number) => {
      for (let d = 0; d < FRAME_COUNT; d++) {
        if (ok(layers[i - d])) return layers[i - d];
        if (ok(layers[i + d])) return layers[i + d];
      }
      return undefined;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (!reduced) { if (inView) water.play().catch(() => {}); else water.pause(); }
      if (inView && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    io.observe(section);

    function placement(cw: number, ch: number, focusX: number, focusY: number) {
      const ir = SRC_W / SRC_H;
      if (cw / ch < 0.9) {
        // retrato: a foto ocupa ~2 larguras, disco um pouco abaixo do meio, degradê acima e abaixo
        const dw = cw * 2.0, dh = dw / ir;
        return { dx: cw / 2 - dw * focusX, dy: ch * 0.58 - dh * focusY, dw, dh, portrait: true };
      }
      let dw = cw, dh = cw / ir;
      if (cw / ch < ir) { dh = ch; dw = ch * ir; }
      // 4% de folga para o balanço não mostrar borda
      dw *= 1.04; dh *= 1.04;
      const dx = Math.min(0, Math.max(cw - dw, cw / 2 - dw * focusX));
      return { dx, dy: (ch - dh) / 2, dw, dh, portrait: false };
    }

    function frame(now: number) {
      raf = 0;
      if (!alive || !ctx || !canvas) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const r = section!.getBoundingClientRect();
      const total = section!.offsetHeight - window.innerHeight;
      const u = reduced ? 1 : clamp(-r.top / Math.max(1, total));
      const idx = Math.round(u * (FRAME_COUNT - 1));
      const step = meta?.timeline[idx];
      const disc = meta?.disc ?? { cx: 1227.8 / SRC_W, cy: 615.3 / SRC_H, rx: 330 / SRC_W, ratio: 0.893, phi: -1.494 };

      const cw = canvas.width, ch = canvas.height;
      const p = placement(cw, ch, disc.cx, disc.cy);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, cw, ch);

      // balanço do mar: câmera presa ao casco, que sobe e desce devagar na ondulação
      const sw = reduced ? 0 : 1;
      const ox = sw * (Math.sin(t * 0.41) * 0.006 + Math.sin(t * 0.97 + 1.3) * 0.002) * cw;
      const oy = sw * (Math.sin(t * 0.33 + 0.6) * 0.008 + Math.sin(t * 1.21) * 0.0025) * ch;
      const rot = sw * (Math.sin(t * 0.27 + 2.1) * 0.006);
      ctx.translate(cw / 2 + ox, ch / 2 + oy);
      ctx.rotate(rot);
      ctx.translate(-cw / 2, -ch / 2);

      const live = waterOk();
      if (live) ctx.drawImage(water, p.dx, p.dy, p.dw, p.dh);
      else if (ok(plateF)) ctx.drawImage(plateF, p.dx, p.dy, p.dw, p.dh);
      // com a água em vídeo, o eixo e o pé de galinha limpos já vêm na camada; sem vídeo, o plate
      // revestido entra no fim para trazer também o reflexo amarelo na superfície
      const k = live ? 0 : step?.plate ?? (u > 0.95 ? 1 : 0);
      if (k > 0 && ok(plateC)) {
        ctx.globalAlpha = k;
        ctx.drawImage(plateC, p.dx, p.dy, p.dw, p.dh);
        ctx.globalAlpha = 1;
      }
      // luz da superfície respirando (os raios de sol variam com a ondulação)
      if (!reduced) {
        const lx = p.dx + p.dw * 0.86, ly = p.dy + p.dh * 0.33;
        const pulse = 0.05 + 0.04 * Math.sin(t * 1.7) + 0.03 * Math.sin(t * 2.9 + 1);
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, p.dw * 0.32);
        g.addColorStop(0, `rgba(235,248,255,${pulse})`);
        g.addColorStop(1, "rgba(235,248,255,0)");
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = g;
        ctx.fillRect(p.dx, p.dy, p.dw, p.dh);
        ctx.globalCompositeOperation = "source-over";
      }
      const layer = nearestLayer(idx);
      if (layer) ctx.drawImage(layer, p.dx, p.dy, p.dw, p.dh);

      // bolhas: nascem nas pontas das pás (elipse do disco) e correm para cima e para a popa
      if (!reduced) {
        const speed = step?.speed ?? 0; // graus por quadro de scroll (0 a 34)
        const sx = p.dw / SRC_W, sy = p.dh / SRC_H;
        const cx = p.dx + disc.cx * p.dw, cy = p.dy + disc.cy * p.dh;
        const R = disc.rx * p.dw;
        const rate = 3 + speed * 2.2; // bolhas por segundo
        emitAcc += rate * dt;
        const theta = step?.theta ?? 0;
        while (emitAcc > 1 && bubbles.length < 260) {
          emitAcc -= 1;
          const a = Math.random() * Math.PI * 2 + theta;
          const ex = Math.cos(a) * R * (0.92 + Math.random() * 0.1);
          const ey = Math.sin(a) * R * (0.92 + Math.random() * 0.1) * disc.ratio;
          const cs = Math.cos(disc.phi), sn = Math.sin(disc.phi);
          bubbles.push({
            x: cx + ex * cs - ey * sn, y: cy + ex * sn + ey * cs,
            vx: (Math.random() - 0.3) * 18 * sx, vy: -(40 + Math.random() * 70 + speed * 4) * sy,
            r: (1.5 + Math.random() * 4.5) * sx, gr: 1.6 + Math.random(), life: 1.6 + Math.random() * 2.2,
            age: 0, wob: Math.random() * 6, bokeh: false,
          });
        }
        // de vez em quando, uma bolha grande e desfocada sobe na frente da lente
        if (Math.random() < dt * 0.35 && bubbles.length < 260) {
          bubbles.push({
            x: p.dx + p.dw * (0.15 + Math.random() * 0.55), y: p.dy + p.dh * 1.02,
            vx: (Math.random() - 0.5) * 10 * sx, vy: -(55 + Math.random() * 40) * sy,
            r: (22 + Math.random() * 30) * sx, gr: 1.1, life: 7, age: 0, wob: Math.random() * 6, bokeh: true,
          });
        }
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          b.age += dt;
          if (b.age > b.life) { bubbles.splice(i, 1); continue; }
          b.x += (b.vx + Math.sin(b.age * 5 + b.wob) * 14 * sx) * dt;
          b.y += b.vy * dt;
          const life = b.age / b.life;
          const rr = b.r * (1 + life * (b.gr - 1));
          const a = Math.min(1, b.age * 5) * (1 - life * life);
          ctx.globalAlpha = a * (b.bokeh ? 0.8 : 0.9);
          const s = b.bokeh ? spriteK : spriteB;
          ctx.drawImage(s, b.x - rr, b.y - rr, rr * 2, rr * 2);
        }
        ctx.globalAlpha = 1;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (p.portrait) {
        const f = p.dh * 0.22;
        const top = ctx.createLinearGradient(0, p.dy, 0, p.dy + f);
        top.addColorStop(0, BG);
        top.addColorStop(1, "rgba(4,22,44,0)");
        ctx.fillStyle = top;
        ctx.fillRect(0, 0, cw, p.dy + f);
        const bot = ctx.createLinearGradient(0, p.dy + p.dh - f, 0, p.dy + p.dh);
        bot.addColorStop(0, "rgba(4,22,44,0)");
        bot.addColorStop(1, BG);
        ctx.fillStyle = bot;
        ctx.fillRect(0, p.dy + p.dh - f, cw, ch);
      }

      if (cueRef.current) cueRef.current.style.opacity = String(1 - ramp(u, 0.02, 0.08));
      const tt = ramp(u, 0.8, 0.9);
      if (titleRef.current) {
        titleRef.current.style.opacity = String(tt);
        titleRef.current.style.transform = `translate3d(0, ${(1 - tt) * 22}px, 0)`;
      }
      if (logoRef.current) logoRef.current.style.opacity = String(ramp(u, 0.9, 0.97));

      if (inView && !reduced) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    // em reduced-motion não há loop: redesenha quando algo carrega ou a tela muda
    const redraw = () => { if (!raf) raf = requestAnimationFrame(frame); };
    plateF.addEventListener("load", redraw);
    layers[FRAME_COUNT - 1].addEventListener("load", redraw);
    window.addEventListener("resize", redraw);

    return () => {
      alive = false;
      water.pause();
      water.removeAttribute("src");
      water.load();
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", redraw);
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} className="relative" style={{ height: reduced ? "100svh" : `${SPAN_VH}svh` }}>
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-background">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="Underwater view of a motor yacht stern: a fouled propeller starts to spin and turns clean in Propspeed yellow"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/55 via-background/10 to-transparent md:from-background/45" aria-hidden />

        <div
          ref={barRef}
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gold transition-opacity duration-700"
          style={{ transform: "scaleX(0)" }}
          aria-hidden
        />

        <div ref={cueRef} className="absolute inset-x-0 bottom-[7vh] flex flex-col items-center gap-3 text-foreground/85">
          <p className="micro">{lang === "en" ? "Scroll to start the propeller" : "Role para dar a partida"}</p>
          <span className="block h-10 w-px animate-pulse bg-foreground/70" aria-hidden />
        </div>

        <div
          ref={titleRef}
          className="absolute left-[6vw] top-[16vh] w-[88vw] md:top-[34vh] md:w-[44vw]"
          style={{ opacity: reduced ? 1 : 0 }}
        >
          <h1 className="text-[clamp(44px,6.2vw,108px)] font-bold leading-[0.98] tracking-[-0.025em]">{c.seal}</h1>
          <p className="mt-5 max-w-[32ch] text-[clamp(17px,1.6vw,24px)] leading-snug text-foreground/90">{c.sub}</p>
          <div ref={logoRef} className="mt-8" style={{ opacity: reduced ? 1 : 0 }}>
            <Image src="/brand/propspeed-logo-white.png" alt="Propspeed" width={246} height={102} className="h-12 w-auto md:h-14" />
          </div>
        </div>
      </div>
    </section>
  );
}
