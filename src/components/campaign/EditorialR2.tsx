"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Lang } from "@/lib/copy";

// Editorial R2 · o trecho que define a régua: manifesto, the invisible cost, engineering, four dimensions.
// Menos interface, mais campanha: sem cards, sem réguas repetidas, paleta solta (off-white, cinza
// industrial, preto, cor da fotografia; azul e amarelo só onde contam).
// Motor de cenas: um rAF por scroll calcula o progresso de cada [data-scene] (seção alta com miolo
// sticky) e grava --t (0..1, com easing) em cada filho [data-a="de,até"]. Fora das cenas, [data-v]
// recebe --t pela passagem do próprio elemento na tela. O CSS faz o resto com calc(var(--t)).
const M = "/media/v03/r2", V = "/media/v";
const OFF = "#efeee9", GREY = "#dcdedb", INK = "#0b0c0e", BLACK = "#060708";

const T = {
  en: {
    cred: ["Since 1999", "60+ countries", "Auckland", "Florida", "Milan"],
    m: ["Everything", "starts", "below."],
    mBody: "Speed, range, silence, fuel. Every promise a boat makes is kept or broken under the waterline, where nobody is looking.",
    cTitle: ["The invisible", "cost."],
    cWords: ["Slime.", "Barnacles.", "Drag."],
    cFact: "A layer of slime as thin as 0.5 mm over half a hull can raise greenhouse gas emissions by 25 to 30%, depending on the ship, its speed and other conditions.",
    cSrc: "International Maritime Organization, 2022. Hull data, not a Propspeed result.",
    eTitle: "Precision beneath the surface.",
    eSteps: [
      ["Surface", "Bare metal, sanded to profile, cleaned and conditioned."],
      ["Etching primer", "Two coats. Yellow, matte, 8 µm. Where the colour comes from."],
      ["Clear coat", "One coat of silicone polymer. Clear, glossy, 75 µm."],
      ["In the water", "Prevents the attachment of marine growth by low critical surface tension. Biocide free."],
    ],
    eSrc: "Propspeed technical data sheets, 2024.",
    fIntro: ["Four dimensions", "of performance."],
    f: [
      ["Science", "The power beneath.", "Foul-release engineering for everything below the waterline."],
      ["Freedom", "Less growth. More ocean.", "Recreational boating, from tenders to superyachts."],
      ["Power", "Engineered to go further.", "Protection for vessels that never stop."],
      ["Protection", "Beyond the propeller.", "Metals, lights, sensors and surfaces."],
    ],
  },
  pt: {
    cred: ["Desde 1999", "60+ países", "Auckland", "Flórida", "Milão"],
    m: ["Tudo", "começa", "embaixo."],
    mBody: "Velocidade, alcance, silêncio, combustível. Toda promessa que um barco faz é cumprida ou quebrada abaixo da linha d'água, onde ninguém está olhando.",
    cTitle: ["O custo", "invisível."],
    cWords: ["Limo.", "Cracas.", "Arrasto."],
    cFact: "Uma camada de limo de apenas 0,5 mm em metade do casco pode elevar as emissões de gases de efeito estufa em 25 a 30%, conforme o navio, a velocidade e outras condições.",
    cSrc: "Organização Marítima Internacional, 2022. Dado de casco, não é resultado da Propspeed.",
    eTitle: "Precisão abaixo da superfície.",
    eSteps: [
      ["Superfície", "Metal nu, lixado a perfil, limpo e condicionado."],
      ["Etching primer", "Duas demãos. Amarelo, fosco, 8 µm. É de onde vem a cor."],
      ["Clear coat", "Uma demão de polímero de silicone. Transparente, brilhante, 75 µm."],
      ["Na água", "Impede a fixação de incrustação marinha por baixa tensão superficial crítica. Sem biocida."],
    ],
    eSrc: "Fichas técnicas Propspeed, 2024.",
    fIntro: ["Quatro dimensões", "de performance."],
    f: [
      ["Science", "O poder que vem de baixo.", "Engenharia foul-release para tudo abaixo da linha d'água."],
      ["Freedom", "Menos incrustação. Mais oceano.", "Náutica de recreio, do bote ao superiate."],
      ["Power", "Feito para ir mais longe.", "Proteção para quem não para."],
      ["Protection", "Além da hélice.", "Metais, luzes, sensores e superfícies."],
    ],
  },
} as const;

const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const css = (s: Record<string, string | number>) => s as CSSProperties;
// palavra que sobe de dentro de uma máscara
function Rise({ children, a, className = "" }: { children: ReactNode; a?: string; className?: string }) {
  return (
    <span className={`block overflow-hidden ${className}`} data-a={a}>
      <span className="block will-change-transform" style={{ transform: "translate3d(0, calc((1 - var(--t, 0)) * 108%), 0)" }}>{children}</span>
    </span>
  );
}
const inset = (side: "top" | "bottom" | "left" | "right" | "center") => {
  const k = "calc((1 - var(--t, 0)) * 100%)";
  if (side === "center") return `inset(calc((1 - var(--t, 0)) * 50%) calc((1 - var(--t, 0)) * 50%))`;
  return `inset(${side === "bottom" ? k : 0} ${side === "left" ? k : 0} ${side === "top" ? k : 0} ${side === "right" ? k : 0})`;
};
function Loop({ src, poster, className = "", style }: { src: string; poster: string; className?: string; style?: CSSProperties }) {
  return <video data-loop className={className} style={style} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden />;
}

export function EditorialR2({ lang }: { lang: Lang }) {
  const t = T[lang];
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scenes = Array.from(el.querySelectorAll<HTMLElement>("[data-scene]")).map((s) => ({
      s, items: Array.from(s.querySelectorAll<HTMLElement>("[data-a]")).map((i) => { const [a, b] = i.dataset.a!.split(",").map(Number); return { i, a, b }; }),
    }));
    const views = Array.from(el.querySelectorAll<HTMLElement>("[data-v]"));
    let ticking = false;
    const run = () => {
      ticking = false;
      const vh = window.innerHeight;
      for (const { s, items } of scenes) {
        const r = s.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const p = reduced ? 1 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
        s.style.setProperty("--p", p.toFixed(4));
        for (const { i, a, b } of items) i.style.setProperty("--t", ease((p - a) / (b - a)).toFixed(4));
      }
      for (const v of views) {
        const r = v.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const span = Number(v.dataset.v) || 0.55; // fração da tela em que a entrada acontece
        v.style.setProperty("--t", reduced ? "1" : ease((vh - r.top) / (vh * span)).toFixed(4));
        v.style.setProperty("--p", (reduced ? 0.5 : Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))).toFixed(4));
      }
    };
    const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    run();
    // vídeos em loop só tocam na tela
    const io = new IntersectionObserver((es) => {
      for (const e of es) { const v = e.target as HTMLVideoElement; if (e.isIntersecting && !reduced) v.play().catch(() => {}); else v.pause(); }
    }, { rootMargin: "20% 0px" });
    el.querySelectorAll("video[data-loop]").forEach((v) => io.observe(v));
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); io.disconnect(); };
  }, [lang]);

  const mono = "font-bold leading-[0.8] tracking-[-0.065em]";
  return (
    <div ref={root}>
      {/* credenciais verificadas: uma linha */}
      <div style={{ background: OFF, color: INK }} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-[4vw] py-6 text-[clamp(13px,1.1vw,17px)]">
        {t.cred.map((c, i) => <span key={c} className={i < 2 ? "font-bold" : "opacity-60"}>{c}</span>)}
      </div>

      {/* 01 · manifesto: a linha d'água atravessa a composição e "below" fica embaixo dela */}
      <section data-scene style={{ background: OFF, color: INK, height: "260svh" }} className="relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 top-[58%] origin-top" data-a="0.3,0.62" style={{ background: GREY, transform: "scaleY(var(--t, 0))" }} aria-hidden />
          <h2 className={`${mono} absolute inset-x-[3vw] top-[9vh] text-[clamp(64px,17.5vw,360px)]`}>
            <Rise a="0.02,0.2">{t.m[0]}</Rise>
            <Rise a="0.14,0.34" className="pl-[22vw] font-normal md:pl-[30vw]">{t.m[1]}</Rise>
          </h2>
          <div className="absolute inset-x-0 top-[58%] h-px origin-left" data-a="0.26,0.5" style={{ background: INK, transform: "scaleX(var(--t, 0))" }} aria-hidden />
          <p className={`${mono} absolute inset-x-[3vw] top-[60%] text-[clamp(64px,17.5vw,360px)]`}>
            <Rise a="0.36,0.58">{t.m[2]}</Rise>
          </p>
          {/* fotografias técnicas pequenas, fora do eixo */}
          <img src={`${M}/f-algae.webp`} alt="" data-a="0.18,0.4" className="absolute right-[7vw] top-[12vh] w-[22vw] md:w-[11vw]" style={css({ clipPath: inset("bottom"), transform: "translate3d(0, calc((0.5 - var(--p, 0)) * 60px), 0)" })} />
          <img src="/media/v03/ed/macro.webp" alt="" data-a="0.3,0.52" className="absolute left-[5vw] top-[41%] w-[30vw] md:w-[15vw]" style={css({ clipPath: inset("right"), transform: "translate3d(0, calc((0.5 - var(--p, 0)) * -90px), 0)" })} />
          <img src={`${M}/c-hub.webp`} alt="" data-a="0.5,0.74" className="absolute bottom-[-6vh] right-[6vw] z-10 w-[34vw] md:right-[27vw] md:w-[17vw]" style={css({ clipPath: inset("top"), transform: "translate3d(0, calc((0.5 - var(--p, 0)) * 140px), 0)" })} />
          <p data-a="0.62,0.86" className="absolute bottom-[7vh] left-[4vw] max-w-[26ch] text-[clamp(16px,1.5vw,24px)] leading-[1.18] tracking-[-0.01em] md:bottom-auto md:left-auto md:right-[4vw] md:top-[63%] md:max-w-[20ch]" style={{ opacity: "var(--t, 0)", transform: "translate3d(0, calc((1 - var(--t, 0)) * 24px), 0)" }}>
            {t.mBody}
          </p>
        </div>
      </section>

      {/* 02 · the invisible cost: macro em tela cheia e camadas que entram em escalas diferentes */}
      <section data-scene style={{ background: INK, color: OFF, height: "340svh" }} className="relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <img src={`${M}/f-hub.webp`} alt="Propeller hub covered in barnacles and slime" className="absolute inset-0 h-full w-full object-cover" style={{ transform: "scale(calc(1.25 - var(--p, 0) * 0.25))", filter: "brightness(calc(0.95 - var(--p, 0) * 0.5))" }} />
          <h2 className={`${mono} absolute inset-x-[3vw] top-[12vh] text-[clamp(52px,13vw,270px)]`} data-a="0.0,0.12" style={{ transform: "translate3d(0, calc(var(--p, 0) * -40vh), 0)", opacity: "calc(1 - var(--p, 0) * 3)" }}>
            <span className="block">{t.cTitle[0]}</span>
            <span className="block pl-[18vw] font-normal">{t.cTitle[1]}</span>
          </h2>
          <img src={`${M}/f-wide.webp`} alt="" data-a="0.16,0.4" className="absolute right-[-3vw] top-[9vh] w-[78vw] md:w-[58vw]" style={css({ clipPath: inset("center") })} />
          <img src={`${M}/f-blade.webp`} alt="" data-a="0.36,0.58" className="absolute bottom-[14vh] left-[6vw] w-[36vw] md:left-[12vw] md:w-[21vw]" style={css({ clipPath: inset("top"), transform: "translate3d(0, calc((0.6 - var(--p, 0)) * 120px), 0)" })} />
          <img src={`${M}/f-algae.webp`} alt="" data-a="0.52,0.72" className="absolute right-[8vw] top-[46%] w-[24vw] md:right-[20vw] md:w-[12vw]" style={css({ clipPath: inset("left"), transform: "translate3d(0, calc((0.6 - var(--p, 0)) * -160px), 0)" })} />
          <p className={`${mono} absolute bottom-[4vh] left-[3vw] flex flex-wrap gap-x-[2.5vw] text-[clamp(34px,8.4vw,170px)]`}>
            <Rise a="0.2,0.36">{t.cWords[0]}</Rise>
            <Rise a="0.4,0.56" className="font-normal">{t.cWords[1]}</Rise>
            <Rise a="0.6,0.76">{t.cWords[2]}</Rise>
          </p>
          <div data-a="0.78,0.94" className="absolute left-[4vw] top-[10vh] max-w-[30ch]" style={{ opacity: "var(--t, 0)" }}>
            <p className="text-[clamp(15px,1.35vw,22px)] leading-[1.2]">{t.cFact}</p>
            <p className="mt-3 text-[11px] opacity-55">{t.cSrc}</p>
          </div>
        </div>
      </section>

      {/* 03 · engineering in motion: quadros que sobem uns sobre os outros, texto técnico que acende */}
      <section data-scene style={{ background: GREY, color: INK, height: "420svh" }} className="relative">
        <div className="sticky top-0 grid h-[100svh] grid-rows-[auto_1fr] overflow-hidden px-[4vw] md:grid-cols-[1fr_46vw] md:grid-rows-1 md:gap-[4vw]">
          <div className="flex flex-col justify-between py-[9vh]">
            <h2 className="max-w-[9ch] text-[clamp(34px,5.2vw,104px)] font-bold leading-[0.9] tracking-[-0.045em]">{t.eTitle}</h2>
            <ol className="mt-6">
              {t.eSteps.map(([k, v], i) => (
                <li key={k} data-a={`${0.04 + i * 0.22},${0.2 + i * 0.22}`} className="grid grid-cols-[3ch_1fr] gap-4 border-t border-[#0b0c0e]/20 py-[1.6vh] md:grid-cols-[4ch_12vw_1fr]" style={{ opacity: "calc(0.22 + var(--t, 0) * 0.78)" }}>
                  <span className="text-[13px] tabular-nums">0{i + 1}</span>
                  <span className="text-[clamp(15px,1.5vw,24px)] font-bold tracking-[-0.02em]">{k}</span>
                  <span className="col-start-2 max-w-[34ch] text-[clamp(13px,1.05vw,17px)] leading-snug md:col-start-3">{v}</span>
                </li>
              ))}
              <li className="border-t border-[#0b0c0e]/20 pt-3 text-[11px] opacity-55">{t.eSrc}</li>
            </ol>
          </div>
          <div className="relative hidden md:block">
            {[`${M}/bronze.webp`, `${M}/coat-detail-cgi.webp`, "/media/v03/ed/macro.webp", `${M}/c-blade.webp`].map((src, i) => (
              <div key={src} data-a={`${i === 0 ? -1 : 0.04 + i * 0.22},${i === 0 ? 0 : 0.24 + i * 0.22}`} className="absolute inset-y-[9vh] overflow-hidden shadow-[0_40px_90px_rgba(11,12,14,0.28)]"
                style={{ left: `${i * 5}%`, right: `${(3 - i) * 5}%`, top: `${9 + i * 2.5}vh`, bottom: `${9 + (3 - i) * 2.5}vh`, transform: "translate3d(0, calc((1 - var(--t, 0)) * 112vh), 0)" }}>
                <img src={src} alt="" className="h-full w-full object-cover" style={{ transform: "scale(calc(1.18 - var(--t, 0) * 0.18))" }} />
              </div>
            ))}
          </div>
          <div className="relative -mx-[4vw] overflow-hidden md:hidden">
            {[`${M}/bronze.webp`, `${M}/coat-detail-cgi.webp`, "/media/v03/ed/macro.webp", `${M}/c-blade.webp`].map((src, i) => (
              <img key={src} src={src} alt="" data-a={`${i === 0 ? -1 : 0.04 + i * 0.22},${i === 0 ? 0 : 0.24 + i * 0.22}`} className="absolute inset-0 h-full w-full object-cover" style={css({ clipPath: inset("top") })} />
            ))}
          </div>
        </div>
      </section>

      {/* 04 · four dimensions: fundo preto, quatro composições diferentes */}
      <section style={{ background: BLACK, color: OFF }} className="relative overflow-hidden">
        <div data-v="0.7" className="px-[4vw] pb-[10vh] pt-[18vh]">
          <h2 className="text-[clamp(44px,9.5vw,200px)] font-bold leading-[0.84] tracking-[-0.06em]">
            <Rise>{t.fIntro[0]}</Rise>
            <Rise className="pl-[12vw] font-normal opacity-60">{t.fIntro[1]}</Rise>
          </h2>
        </div>

        {/* 01 Science: número à esquerda, take que abre de uma fresta */}
        <div data-v="0.75" className="relative grid items-end gap-6 px-[4vw] py-[12vh] md:grid-cols-[30vw_1fr]">
          <div>
            <p className={`${mono} text-[clamp(110px,26vw,520px)]`} style={{ transform: "translate3d(calc((1 - var(--t, 0)) * -12vw), 0, 0)" }}>01</p>
            <p className="mt-6 text-[13px] opacity-60">{t.f[0][0]}</p>
            <h3 className="mt-2 max-w-[12ch] text-[clamp(26px,3vw,56px)] font-bold leading-[0.95] tracking-[-0.035em]">{t.f[0][1]}</h3>
            <p className="mt-4 max-w-[30ch] text-[clamp(14px,1.1vw,18px)] leading-snug opacity-70">{t.f[0][2]}</p>
          </div>
          <Loop src={`${V}/sci-w.mp4`} poster={`${V}/sci-w.webp`} className="aspect-video w-full object-cover" style={css({ clipPath: "inset(0 calc((1 - var(--t, 0)) * 92%) 0 0)" })} />
        </div>

        {/* 02 Freedom: take em tela cheia que cresce; o número atravessa a borda */}
        <div data-v="0.9" className="relative py-[10vh]">
          <p className={`${mono} pointer-events-none absolute right-[-2vw] top-0 z-10 text-[clamp(110px,26vw,520px)] mix-blend-difference`} style={{ transform: "translate3d(0, calc((0.5 - var(--p, 0)) * 26vh), 0)" }}>02</p>
          <Loop src={`${V}/fre-w.mp4`} poster={`${V}/fre-w.webp`} className="h-[72svh] w-full object-cover" style={css({ clipPath: "inset(calc((1 - var(--t, 0)) * 16%) calc((1 - var(--t, 0)) * 22%))" })} />
          <div className="relative z-10 -mt-[14vh] px-[4vw] md:ml-[8vw] md:max-w-[40vw]">
            <p className="text-[13px] opacity-70">{t.f[1][0]}</p>
            <h3 className="mt-2 text-[clamp(30px,4.6vw,88px)] font-bold leading-[0.92] tracking-[-0.04em]">{t.f[1][1]}</h3>
            <p className="mt-4 max-w-[30ch] text-[clamp(14px,1.1vw,18px)] leading-snug opacity-75">{t.f[1][2]}</p>
          </div>
        </div>

        {/* 03 Power: palavra gigante que desliza por trás de um take vertical */}
        <div data-v="0.9" className="relative flex min-h-[110svh] items-center overflow-hidden py-[10vh]">
          <p aria-hidden className="pointer-events-none absolute left-0 top-1/2 whitespace-nowrap text-[clamp(160px,38vw,760px)] font-bold leading-none tracking-[-0.07em] opacity-[0.16]" style={{ transform: "translate3d(calc(20vw - var(--p, 0) * 70vw), -50%, 0)" }}>{t.f[2][0]} {t.f[2][0]}</p>
          <div className="relative z-10 grid w-full items-center gap-8 px-[4vw] md:grid-cols-[1fr_26vw_1fr]">
            <div className="md:text-right">
              <p className={`${mono} text-[clamp(70px,11vw,220px)]`}>03</p>
            </div>
            <Loop src={`${V}/pwr-v.mp4`} poster={`${V}/pwr-v.webp`} className="mx-auto aspect-[9/16] w-[60vw] object-cover md:w-full" style={css({ clipPath: inset("top") })} />
            <div>
              <p className="text-[13px] opacity-60">{t.f[2][0]}</p>
              <h3 className="mt-2 max-w-[10ch] text-[clamp(26px,3vw,56px)] font-bold leading-[0.95] tracking-[-0.035em]">{t.f[2][1]}</h3>
              <p className="mt-4 max-w-[26ch] text-[clamp(14px,1.1vw,18px)] leading-snug opacity-70">{t.f[2][2]}</p>
            </div>
          </div>
        </div>

        {/* 04 Protection: foto pequena fora do eixo, título enorme, e o único amarelo da seção */}
        <div data-v="0.8" className="relative px-[4vw] pb-[20vh] pt-[8vh]">
          <div className="grid items-start gap-8 md:grid-cols-[22vw_1fr]">
            <img src={`${M}/c-hub.webp`} alt="" className="w-[52vw] md:mt-[10vh] md:w-full" style={css({ clipPath: inset("right"), transform: "translate3d(0, calc((0.5 - var(--p, 0)) * 90px), 0)" })} />
            <div>
              <p className="text-[13px] opacity-60">04 · {t.f[3][0]}</p>
              <h3 className="mt-3 text-[clamp(44px,9vw,190px)] font-bold leading-[0.84] tracking-[-0.06em]"><Rise>{t.f[3][1]}</Rise></h3>
              <div className="mt-8 h-[3px] w-full origin-left bg-[#fddd2a]" style={{ transform: "scaleX(var(--t, 0))" }} aria-hidden />
              <p className="mt-6 max-w-[30ch] text-[clamp(15px,1.3vw,22px)] leading-snug opacity-75">{t.f[3][2]}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
