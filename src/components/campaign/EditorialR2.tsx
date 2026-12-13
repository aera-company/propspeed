"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Lang } from "@/lib/copy";
import { Economics } from "./Economics";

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
    eTech: ["Surface sanded to profile, cleaned and conditioned.", "Etching primer: two coats, yellow, matte, 8 µm dry film.", "Clear coat: one coat of silicone polymer, glossy, 75 µm dry film.", "Mechanism: low critical surface tension. No copper or tin compounds.", "Soft coating: care is required to prevent mechanical damage."],
    eMore: "Technical details",
    eSteps: [
      ["What it is", "A clear, glossy silicone coating over a yellow primer, applied to the metal that works under water."],
      ["How it works", "The surface is so slick that marine growth struggles to hold on. Foul-release, not antifoul. Biocide free."],
      ["Why it matters", "A cleaner propeller keeps doing its job: turning engine power into movement."],
    ],
    eSrc: "Propspeed technical data sheets, 2024, and product page.",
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
    eTech: ["Superfície lixada a perfil, limpa e condicionada.", "Etching primer: duas demãos, amarelo, fosco, 8 µm de película seca.", "Clear coat: uma demão de polímero de silicone, brilhante, 75 µm de película seca.", "Mecanismo: baixa tensão superficial crítica. Sem compostos de cobre ou estanho.", "Revestimento macio: exige cuidado para evitar dano mecânico."],
    eMore: "Detalhes técnicos",
    eSteps: [
      ["O que é", "Um revestimento de silicone transparente e brilhante sobre um primer amarelo, aplicado no metal que trabalha embaixo d'água."],
      ["Como funciona", "A superfície é tão lisa que a incrustação marinha tem dificuldade de se fixar. Foul-release, não antifouling. Sem biocida."],
      ["Por que importa", "Uma hélice mais limpa continua fazendo o seu trabalho: transformar potência do motor em movimento."],
    ],
    eSrc: "Fichas técnicas Propspeed, 2024, e página do produto.",
    fIntro: ["Quatro dimensões", "de performance."],
    f: [
      ["Science", "O poder que vem de baixo.", "Engenharia foul-release para tudo abaixo da linha d'água."],
      ["Freedom", "Menos incrustação. Mais oceano.", "Náutica de recreio, do bote ao superiate."],
      ["Power", "Feito para ir mais longe.", "Proteção para quem não para."],
      ["Protection", "Além da hélice.", "Metais, luzes, sensores e superfícies."],
    ],
  },
} as const;

// linha d'água: silhueta de onda que corre na horizontal (o SVG tem o dobro da largura e repete)
const WAVE = (() => { let d = "M0,0 L3200,0 L3200,20"; for (let x = 3200; x > 0; x -= 200) d += ` Q${x - 50},${(x / 200) % 2 ? 36 : 4} ${x - 100},20 T${x - 200},20`; return d + " Z"; })();
// engineering: duas imagens de aplicação geradas a partir das cenas reais do vídeo oficial, e duas fotos da campanha
const ENG = ["/media/v03/apply/prep.webp", "/media/v03/apply/clearcoat.webp", "/media/v03/ed/macro.webp", "/media/v03/r2/c-blade.webp"];
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const css = (s: Record<string, string | number>) => s as CSSProperties;
// palavra que sobe de dentro de uma máscara
function Rise({ children, a, className = "" }: { children: ReactNode; a?: string; className?: string }) {
  return (
    <span className={`-mb-[0.22em] block overflow-hidden pb-[0.22em] ${className}`} data-a={a}>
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
        for (const { i, a, b } of items) {
          const tt = ease((p - a) / (b - a));
          i.style.setProperty("--t", tt.toFixed(4));
          if (i.dataset.num) {
            const [to, dec] = i.dataset.num.split(",").map(Number);
            const txt = (to * tt).toLocaleString(i.dataset.loc, { minimumFractionDigits: dec, maximumFractionDigits: dec });
            if (i.textContent !== txt) i.textContent = txt;
          }
        }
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
  const en = lang === "en", loc = en ? "en-US" : "pt-BR";
  // índice de casos: prévia que segue o cursor
  const [hov, setHov] = useState(-1);
  const prev = useRef<HTMLDivElement | null>(null);
  const beats = [
    { n: "25,0", post: en ? " to 30%" : " a 30%", pre: "", k: en ? "What slime can cost" : "O que o limo pode custar", d: en ? "A layer of slime as thin as 0.5 mm over half a hull can raise greenhouse gas emissions in this range, depending on the ship, its speed and other conditions." : "Uma camada de limo de apenas 0,5 mm em metade do casco pode elevar as emissões de gases de efeito estufa nessa faixa, conforme o navio, a velocidade e outras condições.", s: en ? "International Maritime Organization, 2022. Hull data." : "Organização Marítima Internacional, 2022. Dado de casco.", bg: OFF, fg: INK },
    { n: "20,0", post: "%", pre: "", k: en ? "What shipping has to cut by 2030" : "O que a navegação precisa cortar até 2030", d: en ? "International shipping aims to reduce annual greenhouse gas emissions by at least 20% by 2030, compared with 2008. A sector target, not a product result." : "A navegação internacional busca reduzir ao menos 20% das emissões anuais de gases de efeito estufa até 2030, em relação a 2008. Meta do setor, não resultado de produto.", s: "IMO 2023 GHG Strategy, MEPC.377(80).", bg: GREY, fg: INK },
    { n: "1.8,1", post: " p.p.", pre: "", k: en ? "What one coated propeller retained" : "O que uma hélice revestida reteve", d: en ? "On M/V Fairmaster, the port propeller was coated and the starboard one left as reference. Average performance-retention benefit of 1.8 percentage points in relative main-engine fuel consumption." : "No M/V Fairmaster, a hélice de bombordo foi revestida e a de boreste ficou como referência. Benefício médio de retenção de desempenho de 1,8 ponto percentual no consumo relativo do motor principal.", s: en ? "Propspeed release citing an LR Advisory assessment. One vessel, about six months." : "Release da Propspeed citando avaliação da LR Advisory. Um navio, cerca de seis meses.", bg: INK, fg: OFF },
  ];
  const prods = [
    { n: "Propspeed®", d: en ? "Foul-release coating for underwater metals. Propellers, shafts, rudders, drives." : "Revestimento foul-release para metais subaquáticos. Hélices, eixos, lemes, rabetas.", bg: OFF, fg: INK },
    { n: "Foulfree™", d: en ? "Foul-release coating for transducers. Certified by AIRMAR." : "Revestimento foul-release para transdutores. Certificado pela AIRMAR.", bg: "#9ba1a4", fg: INK },
    { n: "Lightspeed™", d: en ? "Foul-release coating for underwater lights. Endorsed by Lumishore." : "Revestimento foul-release para luzes subaquáticas. Endossado pela Lumishore.", bg: INK, fg: OFF },
  ];
  const cases = [
    ["M/V Fairmaster", en ? "Heavy load carrier" : "Navio de carga pesada", "1.8 p.p.", en ? "Performance retention, LR Advisory assessment cited by Propspeed" : "Retenção de desempenho, avaliação da LR Advisory citada pela Propspeed"],
    ["Windroos", en ? "Fishing vessel" : "Pesqueiro", "4.7%", en ? "Fuel reduction at cruising speed against a clean propeller, third-party test" : "Redução de combustível em cruzeiro contra hélice limpa, teste de terceiros"],
    ["AF MIA", "Adria Ferries", "2 to 3%", en ? "Attributed by the fleet manager, customer-supplied analysis" : "Atribuído pelo gerente de frota, análise fornecida pelo cliente"],
    ["King David", "VREMAR", "13.5%", en ? "Before and after, onboard monitoring" : "Antes e depois, monitoramento de bordo"],
    ["Hélios", "Icard Maritime", "15%", en ? "Customer-supplied data, not validated by Propspeed" : "Dado fornecido pelo cliente, não validado pela Propspeed"],
    ["Princess Y85", en ? "Motor yacht, Brazil" : "Iate a motor, Brasil", en ? "27 months" : "27 meses", en ? "In the water, case published by Propspeed Brasil" : "Na água, caso publicado pela Propspeed Brasil"],
  ];
  const places = ["Auckland", "Florida", "Milan", "Florianópolis", "Uruguay", "Argentina", "Chile", "Colombia", "Venezuela", "Panama"];
  return (
    <div ref={root}>
      {/* a Propspeed em quatro números verificados */}
      <div style={{ background: OFF, color: INK }} className="grid grid-cols-2 gap-y-10 px-[4vw] pb-[9vh] pt-[11vh] md:grid-cols-4" data-v="0.7">
        {([["1999", en ? "Protecting what works under water since then." : "Protegendo o que trabalha embaixo d'água desde então."], ["60+", en ? "Countries where it is distributed." : "Países onde é distribuído."], ["75 µm", en ? "Of clear silicone over the yellow primer. That is the whole coating." : "De silicone transparente sobre o primer amarelo. O revestimento é só isso."], ["0", en ? "Biocides. Foul-release, not antifoul." : "Biocidas. Foul-release, não antifouling."]] as const).map(([n, d], i) => (
          <div key={n} className="border-t border-[#0b0c0e]/25 pr-[2vw] pt-4">
            <p className="whitespace-nowrap text-[clamp(44px,7vw,150px)] font-bold leading-[0.86] tracking-[-0.06em]"><Rise><span style={{ transitionDelay: `${i * 70}ms` }}>{n}</span></Rise></p>
            <p className="mt-4 max-w-[22ch] text-[clamp(13px,1.1vw,18px)] leading-snug opacity-70">{d}</p>
          </div>
        ))}
      </div>

      {/* 01 · manifesto: a linha d'água atravessa a composição e "below" fica embaixo dela */}
      <section data-scene style={{ background: OFF, color: INK, height: "260svh" }} className="relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <h2 className={`${mono} absolute inset-x-[3vw] top-[9vh] text-[clamp(64px,17.5vw,360px)]`}>
            <Rise a="0.02,0.2">{t.m[0]}</Rise>
            <Rise a="0.14,0.34" className="pl-[22vw] font-normal md:pl-[30vw]">{t.m[1]}</Rise>
          </h2>
          <img src={`${M}/f-hub.webp`} alt="" data-a="0.18,0.4" className="absolute right-[7vw] top-[12vh] w-[22vw] md:w-[11vw]" style={css({ clipPath: inset("bottom"), transform: "translate3d(0, calc((0.5 - var(--p, 0)) * 60px), 0)" })} />
          {/* abaixo da linha d'água: a hélice incrustada, em vídeo, com a onda em primeiro plano */}
          <div data-a="0.24,0.56" className="absolute inset-x-0 bottom-0 top-[56%] overflow-hidden" style={css({ clipPath: "inset(0 0 calc((1 - var(--t, 0)) * 100%) 0)" })}>
            <Loop src="/media/v03/r5-fouled.mp4" poster="/media/v03/r5-fouled.webp" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "66% 58%", transform: "scale(calc(1.5 - var(--p, 0) * 0.35))", transformOrigin: "66% 58%" }} />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0c0e]/10 to-[#0b0c0e]/45" aria-hidden />
            <svg viewBox="0 0 3200 40" preserveAspectRatio="none" className="ps-wave absolute left-0 top-[-1px] h-[2.6vw] min-h-[18px] w-[200%]" aria-hidden><path d={WAVE} fill={OFF} /></svg>
          </div>
          <p className={`${mono} absolute inset-x-[3vw] top-[62%] text-[clamp(64px,17.5vw,360px)]`} style={{ color: OFF }}>
            <Rise a="0.38,0.6">{t.m[2]}</Rise>
          </p>
          <img src={`${M}/f-blade.webp`} alt="" data-a="0.5,0.72" className="absolute bottom-[-7vh] right-[6vw] z-10 w-[30vw] md:right-[25vw] md:w-[15vw]" style={css({ clipPath: inset("top"), transform: "translate3d(0, calc((0.5 - var(--p, 0)) * 140px), 0)" })} />
          <img src={`${M}/f-algae.webp`} alt="" data-a="0.58,0.8" className="absolute bottom-[10vh] left-[44vw] hidden w-[8vw] md:block" style={css({ clipPath: inset("left"), transform: "translate3d(0, calc((0.5 - var(--p, 0)) * -80px), 0)" })} />
          <p data-a="0.62,0.86" className="absolute bottom-[7vh] left-[4vw] max-w-[26ch] text-[clamp(16px,1.5vw,24px)] leading-[1.18] tracking-[-0.01em] md:bottom-auto md:left-auto md:right-[4vw] md:top-[66%] md:max-w-[20ch]" style={{ color: OFF, opacity: "var(--t, 0)", transform: "translate3d(0, calc((1 - var(--t, 0)) * 24px), 0)" }}>
            {t.mBody}
          </p>
        </div>
      </section>

      {/* 02 · the invisible cost: macro em tela cheia e camadas que entram em escalas diferentes */}
      <section data-scene style={{ background: INK, color: OFF, height: "430svh" }} className="relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div data-a="0,0.14" className="absolute inset-0">
            <Loop src="/media/v03/r5-fouled.mp4" poster="/media/v03/r5-fouled.webp" className="h-full w-full object-cover" style={{ transformOrigin: "66% 57%", transform: "scale(calc(1.15 + var(--t, 0) * 1.7))" }} />
          </div>
          <img src={`${M}/f-hub.webp`} alt="Propeller hub covered in barnacles and slime" data-a="0.07,0.16" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: "var(--t, 0)", transform: "scale(calc(1.25 - var(--p, 0) * 0.25))", filter: "brightness(calc(0.95 - var(--p, 0) * 0.5))" }} />
          <h2 className={`${mono} absolute inset-x-[3vw] top-[12vh] text-[clamp(52px,13vw,270px)]`} data-a="0.0,0.12" style={{ transform: "translate3d(0, calc(var(--p, 0) * -40vh), 0)", opacity: "calc(1 - var(--p, 0) * 3)" }}>
            <span className="block">{t.cTitle[0]}</span>
            <span className="block pl-[18vw] font-normal">{t.cTitle[1]}</span>
          </h2>
          <img src={`${M}/f-wide.webp`} alt="" data-a="0.13,0.32" className="absolute right-[-3vw] top-[9vh] w-[78vw] md:w-[58vw]" style={css({ clipPath: inset("center") })} />
          <img src={`${M}/f-blade.webp`} alt="" data-a="0.29,0.46" className="absolute bottom-[14vh] left-[6vw] w-[36vw] md:left-[12vw] md:w-[21vw]" style={css({ clipPath: inset("top"), transform: "translate3d(0, calc((0.6 - var(--p, 0)) * 120px), 0)" })} />
          <img src={`${M}/f-algae.webp`} alt="" data-a="0.42,0.58" className="absolute right-[8vw] top-[46%] w-[24vw] md:right-[20vw] md:w-[12vw]" style={css({ clipPath: inset("left"), transform: "translate3d(0, calc((0.6 - var(--p, 0)) * -160px), 0)" })} />
          <p className={`${mono} absolute bottom-[4vh] left-[3vw] flex flex-wrap gap-x-[2.5vw] text-[clamp(34px,8.4vw,170px)]`}>
            <Rise a="0.16,0.29">{t.cWords[0]}</Rise>
            <Rise a="0.32,0.45" className="font-normal">{t.cWords[1]}</Rise>
            <Rise a="0.48,0.61">{t.cWords[2]}</Rise>
          </p>
          <div data-a="0.6,0.72" className="absolute left-[4vw] top-[10vh] max-w-[30ch]" style={{ opacity: "var(--t, 0)" }}>
            <p className="text-[clamp(15px,1.35vw,22px)] leading-[1.2]">{t.cFact}</p>
            <p className="mt-3 text-[11px] opacity-55">{t.cSrc}</p>
          </div>
          {/* a superfície sobe e cobre o macro: o problema de baixo vira operação em cima */}
          <div data-a="0.74,0.96" className="absolute inset-0" style={css({ clipPath: inset("top") })}>
            <Loop src={`${V}/frea-w.mp4`} poster={`${V}/frea-w.webp`} className="h-full w-full object-cover" style={{ transform: "scale(calc(1.18 - var(--t, 0) * 0.18))" }} />
            <div className="absolute inset-0 bg-black/30" />
            <p className="absolute inset-x-[4vw] bottom-[9vh] text-[clamp(34px,6.4vw,136px)] font-bold leading-[0.9] tracking-[-0.05em]">
              {en ? "Unseen below." : "Invisível embaixo."}<br /><span className="font-normal">{en ? "Paid for above." : "Pago em cima."}</span>
            </p>
            <p className="absolute right-[4vw] top-[10vh] max-w-[24ch] text-right text-[clamp(15px,1.35vw,22px)] leading-[1.2]">{en ? "More drag means more throttle for the same speed. More fuel. More emissions. Less range." : "Mais arrasto pede mais aceleração para a mesma velocidade. Mais combustível. Mais emissões. Menos alcance."}</p>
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
                <li key={k} data-a={`${0.04 + i * 0.3},${0.22 + i * 0.3}`} className="grid grid-cols-[3ch_1fr] gap-4 border-t border-[#0b0c0e]/20 py-[2.2vh] md:grid-cols-[4ch_12vw_1fr]" style={{ opacity: "calc(0.22 + var(--t, 0) * 0.78)" }}>
                  <span className="text-[13px] tabular-nums">0{i + 1}</span>
                  <span className="text-[clamp(15px,1.5vw,24px)] font-bold tracking-[-0.02em]">{k}</span>
                  <span className="col-start-2 max-w-[34ch] text-[clamp(13px,1.05vw,17px)] leading-snug md:col-start-3">{v}</span>
                </li>
              ))}
              <li className="border-t border-[#0b0c0e]/20 pt-3 text-[12px]">
                <details>
                  <summary className="cursor-pointer font-bold">{t.eMore}</summary>
                  <ul className="mt-2 grid gap-1 opacity-75">{t.eTech.map((x) => <li key={x}>{x}</li>)}</ul>
                  <p className="mt-2 text-[11px] opacity-60">{t.eSrc}</p>
                </details>
              </li>
            </ol>
          </div>
          <div className="relative hidden md:block">
            {ENG.map((src, i) => (
              <div key={src} data-a={`${i === 0 ? -1 : 0.04 + i * 0.22},${i === 0 ? 0 : 0.24 + i * 0.22}`} className="absolute inset-y-[9vh] overflow-hidden shadow-[0_40px_90px_rgba(11,12,14,0.28)]"
                style={{ left: `${i * 5}%`, right: `${(3 - i) * 5}%`, top: `${9 + i * 2.5}vh`, bottom: `${9 + (3 - i) * 2.5}vh`, transform: "translate3d(0, calc((1 - var(--t, 0)) * 112vh), 0)" }}>
                {src.endsWith(".mp4")
                  ? <Loop src={src} poster="/media/v03/apply/coat.webp" className="h-full w-full object-cover" style={{ transform: "scale(calc(1.18 - var(--t, 0) * 0.18))" }} />
                  : <img src={src} alt="" className="h-full w-full object-cover" style={{ transform: "scale(calc(1.18 - var(--t, 0) * 0.18))" }} />}
              </div>
            ))}
          </div>
          <div className="relative -mx-[4vw] overflow-hidden md:hidden">
            {ENG.map((src, i) => (
              <img key={src} src={src.endsWith(".mp4") ? "/media/v03/apply/coat.webp" : src} alt="" data-a={`${i === 0 ? -1 : 0.04 + i * 0.22},${i === 0 ? 0 : 0.24 + i * 0.22}`} className="absolute inset-0 h-full w-full object-cover" style={css({ clipPath: inset("top") })} />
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

      {/* 05 · impact: uma tela presa, três colunas que trabalham em tempos próprios */}
      <section data-scene style={{ background: BLACK, color: OFF, height: "320svh" }} className="relative">
        <div className="sticky top-0 grid h-[100svh] grid-rows-3 overflow-hidden md:grid-cols-3 md:grid-rows-1">
          {beats.map((b, i) => {
            const a = 0.04 + i * 0.3;
            return (
              <div key={b.k} data-a={`${i === 0 ? -1 : a - 0.04},${i === 0 ? 0 : a + 0.1}`} className="relative overflow-hidden border-white/15 md:border-l" style={css({ clipPath: i === 0 ? "none" : inset("top") })}>
                <img src={[`${M}/f-hub.webp`, "/media/v03/ed/pwr.webp", `${M}/c-hub.webp`][i]} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ filter: "brightness(0.42) saturate(0.85)", transform: "scale(calc(1.25 - var(--p, 0) * 0.2))" }} />
                <div className="relative flex h-full flex-col justify-between p-[3vw] md:py-[9vh]">
                  <p className="max-w-[14ch] text-[clamp(15px,1.7vw,30px)] font-bold leading-[1] tracking-[-0.03em]">{b.k}</p>
                  <div>
                    <p className={`${mono} whitespace-nowrap text-[clamp(44px,6.4vw,136px)]`}>
                      <span data-a={`${a},${a + 0.22}`} data-num={b.n} data-loc={loc}>0</span>
                      <span className="font-normal">{b.post}</span>
                    </p>
                    <div data-a={`${a + 0.08},${a + 0.26}`} className="mt-[2vh] hidden md:block" style={{ opacity: "var(--t, 0)" }}>
                      <p className="max-w-[34ch] text-[clamp(13px,1.05vw,17px)] leading-[1.25] opacity-90">{b.d}</p>
                      <p className="mt-3 text-[11px] opacity-60">{b.s}</p>
                    </div>
                    <p className="mt-1 max-w-[44ch] text-[11px] leading-snug opacity-75 md:hidden">{b.s}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Economics lang={lang} />

      {/* 06 · product ecosystem: três painéis que abrem em cortina, cada um com tom próprio */}
      <section data-scene style={{ height: "360svh" }} className="relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          {prods.map((pr, i) => (
            <div key={pr.n} data-a={`${i === 0 ? -1 : i / 3 - 0.02},${i === 0 ? 0 : i / 3 + 0.14}`} className="absolute inset-0 overflow-hidden" style={css({ background: pr.bg, color: pr.fg, clipPath: i === 0 ? "none" : inset("left") })}>
              <p className="absolute left-[4vw] top-[9vh] text-[13px] opacity-60">{en ? "Beyond the propeller." : "Além da hélice."} 0{i + 1} / 03</p>
              <h3 className={`${mono} absolute left-[3vw] top-[18vh] text-[clamp(56px,15vw,320px)]`}>{pr.n}</h3>
              <p className="absolute left-[4vw] top-[calc(22vh+15vw)] max-w-[24ch] text-[clamp(15px,1.5vw,24px)] leading-[1.18] md:top-auto md:bottom-[10vh]">{pr.d}</p>
              {/* imagem oficial (propspeed.com.br): o mesmo objeto sem e com o revestimento, lado a lado */}
              <figure className="absolute bottom-[16vh] right-[4vw] w-[78vw] md:bottom-[5vh] md:w-[31vw]" style={{ transform: "translate3d(0, calc((1 - var(--t, 0)) * 22vh), 0) scale(calc(0.92 + var(--t, 0) * 0.08))" }}>
                <img src={`/media/v03/products/${["propspeed", "foulfree", "lightspeed"][i]}.webp`} alt={en ? `${pr.n}: the same part without and with the coating` : `${pr.n}: a mesma peça sem e com o revestimento`} className="aspect-[680/566] w-full object-cover shadow-[0_40px_90px_rgba(11,12,14,0.3)]" />
                <figcaption className="mt-3 flex justify-between text-[11px] opacity-60"><span>{en ? "Without · With" : "Sem · Com"}</span><span>{en ? "Image: propspeed.com.br" : "Imagem: propspeed.com.br"}</span></figcaption>
              </figure>
            </div>
          ))}
        </div>
      </section>

      {/* 07 · proven performance: índice editorial; a prévia segue o cursor */}
      <section style={{ background: OFF, color: INK }} className="relative px-[4vw] pb-[16vh] pt-[14vh]"
        onMouseMove={(e) => { if (prev.current) prev.current.style.transform = `translate3d(${e.clientX + 28}px, ${e.clientY - 120}px, 0)`; }}>
        <h2 className="max-w-[12ch] text-[clamp(40px,7.5vw,160px)] font-bold leading-[0.86] tracking-[-0.055em]" data-v="0.7"><Rise>{en ? "Proven in real water." : "Provado em água de verdade."}</Rise></h2>
        <div className="mt-[9vh]" onMouseLeave={() => setHov(-1)}>
          {cases.map(([n, k, r, q], i) => (
            <div key={n} onMouseEnter={() => setHov(i)} className="grid cursor-default grid-cols-[1fr_auto] items-baseline gap-x-6 border-t border-[#0b0c0e]/20 py-[2.2vh] transition-[padding,opacity] duration-500 md:grid-cols-[1fr_22vw_20vw]"
              style={{ opacity: hov === -1 || hov === i ? 1 : 0.28, paddingLeft: hov === i ? "2vw" : 0 }}>
              <span className="text-[clamp(26px,4.2vw,84px)] font-bold leading-none tracking-[-0.045em]">{n}</span>
              <span className="hidden text-[clamp(13px,1.1vw,17px)] opacity-70 md:block">{k}</span>
              <span className="text-right text-[clamp(22px,3vw,60px)] font-normal leading-none tracking-[-0.04em]">{r}</span>
              <span className="col-span-2 mt-2 max-w-[60ch] text-[11px] opacity-55 md:col-span-3">{q}</span>
            </div>
          ))}
          <p className="border-t border-[#0b0c0e]/20 pt-4 text-[11px] opacity-55">{en ? "As published by Propspeed and Propspeed Brasil. Figures come from the company or its customers, not from independent studies." : "Como publicado pela Propspeed e pela Propspeed Brasil. Os números vêm da empresa ou de seus clientes, não de estudos independentes."}</p>
        </div>
        <div ref={prev} className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[240px] w-[190px] overflow-hidden transition-[opacity,clip-path] duration-500 md:block"
          style={{ opacity: hov >= 0 ? 1 : 0, clipPath: hov >= 0 ? "inset(0)" : "inset(50% 0 50% 0)", background: INK, color: OFF }}>
          <img src={`${V}/below-w.webp`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" style={{ objectPosition: `${(hov * 23) % 100}% 50%` }} />
          <span className="absolute left-3 top-3 text-[22px] font-bold tracking-[-0.03em]">{hov >= 0 ? cases[hov][2] : ""}</span>
          <span className="absolute inset-x-3 bottom-3 text-[9px] uppercase tracking-[0.08em]">Placeholder · {en ? "official case photo" : "foto oficial do caso"}</span>
        </div>
      </section>

      {/* 08 · presença: os lugares passam em duas faixas guiadas pelo scroll, sem mapa */}
      <section data-v="1.4" style={{ background: GREY, color: INK }} className="overflow-hidden py-[12vh]">
        <p className="px-[4vw] text-[clamp(16px,1.6vw,26px)]">{en ? "Three offices. Distribution in over 60 countries. In South America, Propspeed Brasil, from Florianópolis." : "Três escritórios. Distribuição em mais de 60 países. Na América do Sul, a Propspeed Brasil, de Florianópolis."}</p>
        <p className={`${mono} mt-[6vh] whitespace-nowrap text-[clamp(60px,13vw,280px)]`} style={{ transform: "translate3d(calc(8vw - var(--p, 0) * 90vw), 0, 0)" }}>{places.slice(0, 5).join(" · ")}</p>
        <p className={`${mono} mt-[2vh] whitespace-nowrap text-[clamp(60px,13vw,280px)] font-normal`} style={{ transform: "translate3d(calc(-110vw + var(--p, 0) * 90vw), 0, 0)" }}>{places.slice(5).join(" · ")} · {places.slice(5).join(" · ")}</p>
        <p className="mt-[5vh] px-[4vw] text-[11px] opacity-55">{en ? "Sources: propspeed.com and propspeed.com.br." : "Fontes: propspeed.com e propspeed.com.br."}</p>
      </section>

      {/* 09 · filme final e rodapé */}
      <section data-scene style={{ background: BLACK, color: OFF, height: "220svh" }} className="relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div data-a="0,0.6" className="absolute inset-0" style={css({ clipPath: "inset(calc((1 - var(--t, 0)) * 30%) calc((1 - var(--t, 0)) * 34%))" })}>
            <Loop src={`${V}/frea-w.mp4`} poster={`${V}/frea-w.webp`} className="h-full w-full object-cover" style={{ transform: "scale(calc(1.2 - var(--p, 0) * 0.2))" }} />
            <div className="absolute inset-0 bg-black/25" />
          </div>
          <p className={`${mono} absolute inset-x-[3vw] bottom-[8vh] text-[clamp(52px,14.5vw,300px)]`}>
            <Rise a="0.3,0.6">Performance</Rise>
            <Rise a="0.42,0.74" className="pl-[14vw] font-normal">runs deep.</Rise>
          </p>
        </div>
      </section>
      <footer style={{ background: BLACK, color: OFF }} className="px-[4vw] pb-[6vh] pt-[10vh]">
        <nav aria-label={en ? "Next steps" : "Próximos passos"} className="mb-[9vh]">
          {([[en ? "See the products" : "Conheça os produtos", "https://www.propspeed.com.br/produtos"], [en ? "Find an applicator" : "Encontre um aplicador", "https://www.propspeed.com.br/onde-encontrar"], [en ? "Talk to Propspeed Brasil" : "Fale com a Propspeed Brasil", "https://www.propspeed.com.br/contato"]] as const).map(([lb, href]) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="group flex items-baseline justify-between border-t border-white/20 py-[2.4vh] transition-[padding] duration-500 hover:pl-[2vw]">
              <span className="text-[clamp(28px,5.2vw,108px)] font-bold leading-none tracking-[-0.05em] transition-colors group-hover:text-[#fddd2a]">{lb}</span>
              <span className="text-[clamp(18px,2vw,36px)] transition-transform duration-500 group-hover:translate-x-2 group-hover:-translate-y-2" aria-hidden>↗</span>
            </a>
          ))}
          <p className="border-t border-white/20 pt-3 text-[11px] opacity-50">{en ? "Links go to the official Propspeed Brasil site." : "Os links levam ao site oficial da Propspeed Brasil."}</p>
        </nav>
        <div className="grid items-end gap-8 border-t border-white/20 pt-8 md:grid-cols-[1fr_auto]">
          <p className="max-w-[44ch] text-[13px] leading-snug opacity-60">{en ? "Independent campaign concept by AERA. Not an official Propspeed communication." : "Conceito de campanha independente da AERA. Não é comunicação oficial da Propspeed."}</p>
          <div className="flex items-center gap-8">
            <img src="/brand/propspeed-logo-white.png" alt="Propspeed" className="h-10 w-auto" />
            <a href="#top" className="border-b border-white/60 pb-1 text-[12px]">{en ? "Back to the surface" : "Voltar à superfície"} ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
