"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMedia } from "@/lib/useMedia";
import { LoopVideo } from "./LoopVideo";
import { COPY, type Lang } from "@/lib/copy";

// Hero presa. A hero (FRE over-under) não sai do lugar: as próximas imagens entram por
// cima dela, alternando descida (a linha d'água amarela vem na borda de ataque) e
// entrada horizontal. Cada cena dura cerca de 1,3 tela (regra: cena presa curta).
// Tudo por transform/opacity via ref, 1 vez por frame (rAF + ticking). React state só
// quando muda o par de vídeos que deve tocar.
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

type Enter = "down" | "fromRight" | "fromLeft";

// Linha do tempo em "telas": pausa na hero, depois 4 entradas com respiro entre elas.
const HOLD0 = 0.5;
const MOVE = 1;
const GAP = 0.35;
const END = 0.4;
const ENTRIES = 4;
const SPAN = HOLD0 + ENTRIES * MOVE + (ENTRIES - 1) * GAP + END;
const start = (i: number) => HOLD0 + (i - 1) * (MOVE + GAP); // i = 1..4

function outer(enter: Enter, r: number) {
  // r = quanto falta (1 → fora da tela, 0 → assentada)
  if (enter === "down") return `translate3d(0, ${-r * 100}%, 0)`;
  if (enter === "fromRight") return `translate3d(${r * 100}%, 0, 0)`;
  return `translate3d(${-r * 100}%, 0, 0)`;
}
function inner(enter: Enter, r: number) {
  // contra-movimento de metade: a imagem "desliza" por baixo da borda (cortina)
  if (enter === "down") return `translate3d(0, ${r * 50}%, 0)`;
  if (enter === "fromRight") return `translate3d(${-r * 50}%, 0, 0)`;
  return `translate3d(${r * 50}%, 0, 0)`;
}

// introCopy=false: a abertura R5 já disse o selo; a primeira camada entra só como imagem.
export function Sequence({ lang, introCopy = true }: { lang: Lang; introCopy?: boolean }) {
  const c = COPY[lang];
  const reduced = useMedia("(prefers-reduced-motion: reduce)");

  const layers: {
    name: string;
    label: string;
    enter?: Enter;
    scrim: string;
    position?: string;
    copy: ReactNode;
  }[] = [
    {
      name: "fre",
      label: "Over-under view of a yacht stern with yellow coated running gear",
      scrim: "scrim-t",
      copy: !introCopy ? null : (
        <div className="absolute left-[6vw] top-[14vh] w-[88vw] md:left-auto md:right-[6vw] md:top-[16vh] md:w-[46vw] md:text-right">
          <p className="micro mb-5 text-foreground/80">{c.tag}</p>
          <h1 className="seal text-[clamp(40px,5.4vw,96px)]">{c.seal}</h1>
          <p className="mt-6 max-w-[30ch] text-[clamp(17px,1.6vw,22px)] leading-snug text-foreground/90 md:ml-auto">
            {c.sub}
          </p>
        </div>
      ),
    },
    {
      name: "sci",
      label: "Yellow coated propeller, shaft and rudder under a yacht",
      enter: "down",
      scrim: "scrim-b",
      copy: (
        <div className="absolute bottom-[12vh] left-[6vw]">
          <h2 className="max-w-[14ch] text-[clamp(36px,5.6vw,88px)] font-bold leading-[0.98] tracking-[-0.025em]">
            {c.sciTitle}
          </h2>
        </div>
      ),
    },
    {
      name: "below",
      label: "Yacht hull seen from below with yellow running gear against the light",
      enter: "fromRight",
      scrim: "scrim-b",
      copy: (
        <div className="absolute inset-x-[6vw] bottom-[12vh] flex flex-col gap-5">
          <p className="micro text-gold">Science</p>
          <p className="max-w-[24ch] text-[clamp(24px,2.6vw,40px)] font-bold leading-tight">{c.sciBody}</p>
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-[clamp(16px,1.3vw,19px)]">
            {c.sciFacts.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
          <p className="text-xs text-muted">{c.sciSource}</p>
        </div>
      ),
    },
    {
      name: "frea",
      label: "Aerial view of a sports yacht drawing a long white wake in turquoise water",
      enter: "down",
      scrim: "scrim-t",
      position: "40% 60%",
      copy: (
        <div className="absolute left-[6vw] top-[16vh] flex flex-col gap-4">
          <p className="micro text-gold">{c.freLabel}</p>
          <h2 className="max-w-[12ch] text-[clamp(40px,6vw,96px)] font-bold leading-[0.98] tracking-[-0.025em]">
            {c.freTitle}
          </h2>
          <p className="text-xs text-foreground/75">{c.freNote}</p>
        </div>
      ),
    },
    {
      name: "pwr",
      label: "Over-under view of a supply vessel stern with yellow coated nozzle and rudder",
      enter: "fromLeft",
      scrim: "scrim-b",
      copy: (
        <div className="absolute inset-x-[6vw] bottom-[12vh] flex flex-col gap-4 md:items-end md:text-right">
          <p className="micro text-gold">{c.pwrLabel}</p>
          <h2 className="max-w-[13ch] text-[clamp(40px,6vw,96px)] font-bold leading-[0.98] tracking-[-0.025em]">
            {c.pwrTitle}
          </h2>
          <p className="text-[clamp(17px,1.5vw,21px)] text-foreground/90">{c.pwrBody}</p>
        </div>
      ),
    },
  ];

  const sectionRef = useRef<HTMLElement>(null);
  const outerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hintRef = useRef<HTMLDivElement>(null);
  // "k:e:v" → camada assentada, se a próxima está entrando, se a seção está na tela
  const [live, setLive] = useState("0:0:1");
  const liveRef = useRef(live);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;
    let top = 0;
    let height = 1;
    let span = 1;
    const measure = () => {
      top = section.offsetTop;
      height = section.offsetHeight;
      span = Math.max(1, height - window.innerHeight);
    };
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const u = clamp((y - top) / span) * SPAN;
      const t = [1, 0, 0, 0, 0];
      for (let i = 1; i <= ENTRIES; i++) t[i] = ease(clamp((u - start(i)) / MOVE));

      for (let i = 1; i <= ENTRIES; i++) {
        const enter = layers[i].enter!;
        const r = 1 - t[i];
        const o = outerRefs.current[i];
        const n = innerRefs.current[i];
        if (o) {
          o.style.transform = outer(enter, r);
          o.style.visibility = r >= 1 ? "hidden" : "visible";
        }
        if (n) n.style.transform = inner(enter, r);
        const line = lineRefs.current[i];
        if (line) line.style.opacity = String(clamp(r * 10));
        const d = dimRefs.current[i - 1];
        if (d) d.style.opacity = String(t[i] * 0.6);
        const cp = copyRefs.current[i];
        if (cp) {
          const a = clamp((t[i] - 0.55) / 0.45);
          cp.style.opacity = String(a);
          cp.style.transform = `translate3d(0, ${(1 - a) * 24}px, 0)`;
        }
      }
      const hero = copyRefs.current[0];
      if (hero) hero.style.opacity = String(clamp(1 - t[1] * 2.5));
      if (hintRef.current) hintRef.current.style.opacity = String(clamp(1 - u * 4));

      let k = 0;
      while (k < ENTRIES && t[k + 1] >= 1) k++;
      const entering = k < ENTRIES && t[k + 1] > 0 ? 1 : 0;
      const inView = y + window.innerHeight > top && y < top + height ? 1 : 0;
      const next = `${k}:${entering}:${inView}`;
      if (next !== liveRef.current) {
        liveRef.current = next;
        setLive(next);
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
    // layers é derivado de lang; a geometria não depende dele
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  if (reduced) {
    return (
      <section aria-label="Hero">
        {layers.map((l, i) => (
          <div key={l.name} className={`relative h-[100svh] overflow-hidden ${i === 1 ? "border-t-2 border-gold" : ""}`}>
            <LoopVideo name={l.name} label={l.label} position={l.position} priority={i === 0} />
            <div className={`absolute inset-0 ${l.scrim}`} />
            {l.copy}
          </div>
        ))}
      </section>
    );
  }

  const [k, e, v] = live.split(":").map(Number);
  const playing = (i: number) => v === 1 && (i === k || (e === 1 && i === k + 1));

  return (
    <section ref={sectionRef} aria-label="Hero" style={{ height: `${(SPAN + 1) * 100}svh` }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {layers.map((l, i) => (
          <div
            key={l.name}
            ref={(el) => {
              outerRefs.current[i] = el;
            }}
            className="absolute inset-0 overflow-hidden will-change-transform"
            style={i === 0 ? undefined : { transform: outer(l.enter!, 1), visibility: "hidden" }}
          >
            <div
              ref={(el) => {
                innerRefs.current[i] = el;
              }}
              className="absolute inset-0 will-change-transform"
            >
              <LoopVideo
                name={l.name}
                label={l.label}
                position={l.position}
                priority={i === 0}
                playing={playing(i)}
                warm={i === k + 1}
              />
              <div className={`absolute inset-0 ${l.scrim}`} />
            </div>
            <div
              ref={(el) => {
                copyRefs.current[i] = el;
              }}
              className="absolute inset-0"
              style={i === 0 ? undefined : { opacity: 0 }}
            >
              {l.copy}
            </div>
            {/* A camada de baixo escurece enquanto a próxima entra por cima. */}
            <div
              ref={(el) => {
                dimRefs.current[i] = el;
              }}
              className="pointer-events-none absolute inset-0 bg-background opacity-0"
              aria-hidden
            />
            {/* A linha d'água amarela vem na borda de ataque das entradas que descem. */}
            {l.enter === "down" && (
              <div
                ref={(el) => {
                  lineRefs.current[i] = el;
                }}
                className="absolute inset-x-0 bottom-0 h-[2px] bg-gold"
                aria-hidden
              />
            )}
          </div>
        ))}
        <div ref={hintRef} className="micro absolute bottom-6 left-1/2 -translate-x-1/2 text-foreground/80">
          {c.scroll}
        </div>
      </div>
    </section>
  );
}
