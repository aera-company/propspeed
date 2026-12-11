"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, type ReactNode } from "react";
import { COPY, PRODUCTS, type Lang } from "@/lib/copy";
import { Calculator, Globe, Kits, Partners, Ph, Voices } from "./EditorialExtras";

// Seções depois da hero, na linguagem da referência editorial (production/v03/17_EDITORIAL_REFERENCE_MAP.md):
// régua de seção, corte diagonal, tipografia monumental com parte em cinza, pilha em paralaxe,
// lista numerada em fundo escuro, grade de números, índice com prévia, rodapé em diagonal.
// Todo número tem fonte em research/v03/OFFICIAL_FACTS_V03.md. Nada da referência entra como conteúdo.
const M = "/media/v03/ed";
const INK = "#04162c", ICE = "#f5f8fa";

const T = {
  en: {
    s1: "Coating", s2: "Fouling", s3: "Territories", s4: "Numbers", s5: "Range", s6: "Two worlds", s7: "Campaign",
    man1: "The deepest advantage is the one you cannot see.",
    man2: "Eight microns of yellow primer under seventy-five microns of clear silicone. Foul-release, not antifoul.",
    rows: [
      ["Primer", "Etching primer. Yellow base, matte finish, 8 µm dry film. It is where the colour comes from."],
      ["Topcoat", "Clear coat. Silicone polymer, glossy finish, 75 µm dry film, one coat."],
      ["Principle", "Prevents the attachment of marine growth by low critical surface tension. Biocide free."],
    ],
    rowsSrc: "Propspeed technical data sheets (2024) and product page, accessed 09 Dec 2026.",
    costT: "Growth is drag.",
    costB: "A layer of slime as thin as 0.5 mm covering up to 50% of a hull surface can raise greenhouse gas emissions in the range of 25 to 30%, depending on ship characteristics, speed and other conditions.",
    costSrc: "International Maritime Organization, 13 Dec 2022. Hull data, not a Propspeed result.",
    costTag: "Visualisation",
    terr: [
      ["Science", COPY.en.sciTitle, COPY.en.sciBody],
      ["Freedom", COPY.en.freTitle, "Recreational boating, from tenders to superyachts."],
      ["Power", COPY.en.pwrTitle, COPY.en.pwrBody],
      ["Protection", COPY.en.proTitle, COPY.en.proBody],
    ],
    nums: [
      [["", 20, 0, "%"], "Sector target for 2030", "International shipping aims to cut annual greenhouse gas emissions by at least 20% by 2030, compared with 2008. A sector target, not a product result.", "IMO 2023 GHG Strategy, MEPC.377(80)"],
      [["3 to ", 8, 0, "%"], "Propeller polishing", "Fuel saving range attributed to propeller polishing in the IMO GloFouling programme.", "GloFouling Partnerships, IMO"],
      [["", 1.8, 1, " p.p."], "M/V Fairmaster", "Average performance-retention benefit of 1.8 percentage points in relative main-engine fuel consumption, port propeller coated, starboard as reference.", "Propspeed release citing LR Advisory"],
      [["", 60, 0, "+"], "Countries", "Distribution in over 60 countries, with offices in Auckland, Florida and Milan. Since 1999.", "propspeed.com, about us"],
    ],
    rangeT: "Beyond the propeller.",
    rangeNote: "Official packshots pending.",
    twoA: "Two worlds.", twoB: "One technology.",
    twoL: "Recreational", twoR: "Commercial and offshore",
    gal: ["Below the waterline", "Freedom", "Running gear", "Power"],
    endA: "Performance", endB: "runs deep.",
    top: "Back to the surface",
  },
  pt: {
    s1: "Revestimento", s2: "Incrustação", s3: "Territórios", s4: "Números", s5: "Linha", s6: "Dois mundos", s7: "Campanha",
    man1: "A vantagem mais profunda é a que não se vê.",
    man2: "Oito mícrons de primer amarelo sob setenta e cinco mícrons de silicone transparente. Foul-release, não antifouling.",
    rows: [
      ["Primer", "Etching primer. Base amarela, acabamento fosco, 8 µm de película seca. É de onde vem a cor."],
      ["Verniz", "Clear coat. Polímero de silicone, acabamento brilhante, 75 µm de película seca, uma demão."],
      ["Princípio", "Impede a fixação de incrustação marinha por baixa tensão superficial crítica. Sem biocida."],
    ],
    rowsSrc: "Fichas técnicas Propspeed (2024) e página do produto, acesso em 09/12/2026.",
    costT: "Incrustação é arrasto.",
    costB: "Uma camada de limo de apenas 0,5 mm cobrindo até 50% do casco pode elevar as emissões de gases de efeito estufa na faixa de 25 a 30%, conforme o navio, a velocidade e outras condições.",
    costSrc: "Organização Marítima Internacional, 13/12/2022. Dado de casco, não é resultado da Propspeed.",
    costTag: "Visualização",
    terr: [
      ["Science", COPY.pt.sciTitle, COPY.pt.sciBody],
      ["Freedom", COPY.pt.freTitle, "Náutica de recreio, do bote ao superiate."],
      ["Power", COPY.pt.pwrTitle, COPY.pt.pwrBody],
      ["Protection", COPY.pt.proTitle, COPY.pt.proBody],
    ],
    nums: [
      [["", 20, 0, "%"], "Meta do setor para 2030", "A navegação internacional busca cortar ao menos 20% das emissões anuais de gases de efeito estufa até 2030, em relação a 2008. Meta setorial, não resultado do produto.", "Estratégia IMO 2023, MEPC.377(80)"],
      [["3 a ", 8, 0, "%"], "Polimento de hélice", "Faixa de economia de combustível atribuída ao polimento de hélice no programa GloFouling da IMO.", "GloFouling Partnerships, IMO"],
      [["", 1.8, 1, " p.p."], "M/V Fairmaster", "Benefício médio de retenção de desempenho de 1,8 ponto percentual no consumo relativo do motor principal, hélice de bombordo revestida e boreste como referência.", "Release Propspeed citando a LR Advisory"],
      [["", 60, 0, "+"], "Países", "Distribuição em mais de 60 países, com escritórios em Auckland, Flórida e Milão. Desde 1999.", "propspeed.com, about us"],
    ],
    rangeT: "Além da hélice.",
    rangeNote: "Packshots oficiais pendentes.",
    twoA: "Dois mundos.", twoB: "Uma tecnologia.",
    twoL: "Recreio", twoR: "Comercial e offshore",
    gal: ["Abaixo da linha d'água", "Freedom", "Conjunto propulsor", "Power"],
    endA: "Performance", endB: "runs deep.",
    top: "Voltar à superfície",
  },
} as const;

function Rail({ n, name, dark }: { n: string; name: string; dark?: boolean }) {
  return (
    <div data-rv="rail" className={`ps-rail relative flex items-center justify-between pt-3 text-[11px] tracking-[0.04em] ${dark ? "text-white/70" : "text-[#04162c]/70"}`}>
      <span className={`ps-rail-line absolute inset-x-0 top-0 h-px origin-left ${dark ? "bg-white/25" : "bg-[#04162c]/25"}`} aria-hidden />
      <span className="flex items-center gap-2"><span className={`inline-block h-1.5 w-1.5 rounded-full ${dark ? "bg-white" : "bg-[#04162c]"}`} />{n}</span>
      <span>({name})</span>
      <span>© 2026</span>
    </div>
  );
}

// Corte diagonal: a seção sobe sobre a anterior com a borda de cima inclinada.
function Slab({ children, dark, dir = "up", className = "" }: { children: ReactNode; dark?: boolean; dir?: "up" | "down" | "flat"; className?: string }) {
  const clip = dir === "up" ? "polygon(0 5vw, 100% 0, 100% 100%, 0 100%)" : dir === "down" ? "polygon(0 0, 100% 5vw, 100% 100%, 0 100%)" : undefined;
  return (
    <section
      className={`relative px-[5vw] ${className}`}
      style={{ background: dark ? INK : ICE, color: dark ? ICE : INK, clipPath: clip, marginTop: clip ? "-5vw" : 0, paddingTop: clip ? "calc(5vw + 7vh)" : "7vh" }}
    >
      {children}
    </section>
  );
}

const big = "font-medium leading-[0.98] tracking-[-0.035em]";

// skipIntro: o trecho inicial (manifesto, incrustação, territórios) foi refeito em EditorialR2.
export function Editorial({ lang, skipIntro }: { lang: Lang; skipIntro?: boolean }) {
  const t = T[lang];
  const root = useRef<HTMLDivElement | null>(null);

  // paralaxe: um rAF por scroll, só transform, em elementos marcados com data-par
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-par]"));
    let ticking = false;
    const run = () => {
      ticking = false;
      const vh = window.innerHeight;
      for (const it of items) {
        const r = it.parentElement!.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 em torno do centro
        it.style.transform = `translate3d(0, ${(p * Number(it.dataset.par) * 100).toFixed(1)}px, 0)`;
      }
    };
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-words]"));
    const drift = Array.from(el.querySelectorAll<HTMLElement>("[data-parx]"));
    const runAll = () => {
      run();
      const vh = window.innerHeight;
      for (const wEl of words) {
        const r = wEl.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        const sp = wEl.children, n = sp.length;
        for (let i = 0; i < n; i++) (sp[i] as HTMLElement).style.opacity = String(0.22 + 0.78 * Math.min(1, Math.max(0, p * (n + 6) - i) / 6));
      }
      for (const d of drift) {
        const r = d.parentElement!.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        d.style.transform = `translate3d(${(((r.top + r.height / 2 - vh / 2) / vh) * Number(d.dataset.parx) * 100).toFixed(1)}px, 0, 0)`;
      }
    };
    const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(runAll); } };
    window.addEventListener("scroll", on, { passive: true });
    runAll();
    return () => window.removeEventListener("scroll", on);
  }, [lang]);

  // entradas: reveal escalonado e contagem dos números, uma vez, quando entram na tela
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = (sp: HTMLElement) => {
      const to = Number(sp.dataset.count), dec = Number(sp.dataset.dec), loc = sp.dataset.loc;
      const t0 = performance.now();
      const step = (now: number) => {
        const u = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - u, 3);
        sp.textContent = (to * e).toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec });
        if (u < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) {
        e.target.classList.add("in");
        if (!reduced) e.target.querySelectorAll<HTMLElement>("[data-count]").forEach(count);
        io.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -12% 0px" });
    el.querySelectorAll("[data-rv]").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [lang]);

  const terrImg = [`${M}/sci.webp`, `${M}/fre.webp`, `${M}/pwr.webp`, `${M}/coated-detail.webp`];
  const galImg = [`${M}/sci.webp`, `${M}/fre.webp`, `${M}/coated.webp`, `${M}/pwr.webp`];

  return (
    <div ref={root}>
      {!skipIntro && (<>
      {/* 01 · manifesto */}
      <Slab dir="up" className="pb-[14vh]">
        <Rail n="01" name={t.s1} />
        <h2 className={`${big} mt-[9vh] text-[clamp(34px,5.4vw,104px)]`}>
          <span className="inline-block w-[12vw]" aria-hidden />
          <span data-words>
            {`${t.man1} ${t.man2}`.split(" ").map((w, i) => (
              <span key={i} className="ps-word">{w} </span>
            ))}
          </span>
        </h2>
        <div className="mt-[9vh] grid gap-10 md:grid-cols-[22vw_1fr]">
          <div className="overflow-hidden">
            <img src={`${M}/macro.webp`} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" data-par="0.12" />
          </div>
          <div className="md:pl-[10vw]">
            {t.rows.map(([k, v]) => (
              <div key={k} data-rv className="grid grid-cols-[110px_1fr] gap-4 border-t border-[#04162c]/15 py-6 md:grid-cols-[14vw_1fr]">
                <span className="text-[12px] text-[#04162c]/60">({k})</span>
                <p className="max-w-[46ch] text-[clamp(15px,1.15vw,18px)] leading-snug">{v}</p>
              </div>
            ))}
            <p className="border-t border-[#04162c]/15 pt-4 text-[11px] text-[#04162c]/50">{t.rowsSrc}</p>
          </div>
        </div>
      </Slab>

      {/* 02 · incrustação: pilha em paralaxe */}
      <Slab dir="flat" className="pb-[16vh]">
        <Rail n="02" name={t.s2} />
        <div className="mt-[8vh] grid items-center gap-10 md:grid-cols-[26vw_1fr_18vw]">
          <div>
            <h3 data-rv className={`${big} text-[clamp(30px,3.6vw,64px)]`}>{t.costT}</h3>
            <p className="mt-6 max-w-[34ch] text-[clamp(14px,1.05vw,17px)] leading-snug text-[#04162c]/75">{t.costB}</p>
            <p className="mt-4 max-w-[34ch] text-[11px] leading-snug text-[#04162c]/50">{t.costSrc}</p>
          </div>
          <div className="relative mx-auto h-[62vw] w-full max-w-[720px] md:h-[38vw]">
            <div className="absolute inset-x-[4%] top-0 h-[58%] overflow-hidden"><img src={`${M}/fouled.webp`} alt="" loading="lazy" className="h-[120%] w-full object-cover" data-par="-0.25" /></div>
            <div className="absolute inset-x-[16%] top-[22%] h-[46%] overflow-hidden shadow-[0_30px_60px_rgba(4,22,44,0.25)]"><img src={`${M}/fouled-detail.webp`} alt="Propeller covered in marine growth" loading="lazy" className="h-[125%] w-full object-cover" data-par="-0.5" /></div>
            <div className="absolute inset-x-0 bottom-0 h-[42%] overflow-hidden"><img src={`${M}/coated.webp`} alt="" loading="lazy" className="h-[120%] w-full object-cover object-bottom" data-par="0.2" /></div>
            <div className="absolute inset-x-[22%] bottom-[6%] h-[30%] overflow-hidden shadow-[0_30px_60px_rgba(4,22,44,0.25)]"><img src={`${M}/coated-detail.webp`} alt="The same propeller coated" loading="lazy" className="h-[130%] w-full object-cover" data-par="0.45" /></div>
          </div>
          <p className="text-[11px] text-[#04162c]/60 md:text-right">({t.costTag})</p>
        </div>
        <Partners lang={lang} />
      </Slab>

      {/* 03 · territórios, fundo escuro */}
      <Slab dark dir="up" className="pb-[14vh]">
        <Rail n="03" name={t.s3} dark />
        <div className="mt-[8vh]">
          {t.terr.map(([k, title, body], i) => (
            <div key={k} data-rv className="group grid grid-cols-[64px_1fr] items-center gap-5 border-t border-white/12 py-7 md:grid-cols-[22vw_16vw_1fr] md:gap-[4vw]">
              <span className={`${big} text-[clamp(44px,8vw,150px)] text-white/90`}>0{i + 1}</span>
              <div className="hidden overflow-hidden md:block">
                <img src={terrImg[i]} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
              </div>
              <div>
                <p className="text-[12px] text-white/55">({k})</p>
                <h3 className="mt-2 text-[clamp(22px,2.3vw,40px)] font-medium tracking-[-0.02em]">{title}</h3>
                <p className="mt-3 max-w-[44ch] text-[clamp(13px,1vw,16px)] leading-snug text-white/60">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </Slab>

      </>)}

      {/* 04 · números */}
      <Slab dir="down" className="pb-[12vh]">
        <Rail n="04" name={t.s4} />
        <div className="mt-[7vh] grid gap-x-[6vw] md:grid-cols-2">
          {t.nums.map(([n, k, body, src]) => (
            <div key={k} data-rv className="border-t border-[#04162c]/15 py-8">
              <p className={`${big} text-[clamp(52px,7vw,128px)]`}>
                {n[0]}<span data-count={n[1]} data-dec={n[2]} data-loc={lang === "en" ? "en-US" : "pt-BR"}>{Number(n[1]).toLocaleString(lang === "en" ? "en-US" : "pt-BR", { minimumFractionDigits: n[2], maximumFractionDigits: n[2] })}</span>{n[3]}
              </p>
              <p className="mt-4 text-[clamp(15px,1.2vw,19px)] font-medium">{k}</p>
              <p className="mt-2 max-w-[44ch] text-[13px] leading-snug text-[#04162c]/65">{body}</p>
              <p className="mt-3 text-[11px] text-[#04162c]/45">{src}</p>
            </div>
          ))}
        </div>
      </Slab>

      {/* calculadora */}
      <Slab dir="flat" className="pb-[14vh]">
        <Rail n="05" name={lang === "en" ? "Estimate" : "Estimativa"} />
        <Calculator lang={lang} />
      </Slab>

      {/* 05 · linha de produtos: índice (packshots oficiais pendentes) */}
      <Slab dir="flat" className="pb-[14vh]">
        <Rail n="06" name={t.s5} />
        <h3 className={`${big} mt-[7vh] text-[clamp(30px,3.6vw,64px)]`}>{t.rangeT}</h3>
        <div className="mt-[5vh]">
          {PRODUCTS.map((p, i) => (
            <div key={p.name} className="group relative grid grid-cols-[40px_1fr] items-baseline gap-4 border-t border-[#04162c]/15 py-5 transition-colors hover:bg-[#04162c]/[0.04] md:grid-cols-[14vw_1fr_30vw]">
              <div className="pointer-events-none absolute right-[32vw] top-1/2 z-10 hidden h-[15vw] w-[12vw] -translate-y-1/2 rotate-[-4deg] scale-90 flex-col items-center justify-center gap-3 border border-dashed border-[#0233b0]/50 bg-[#f5f8fa] opacity-0 shadow-[0_24px_50px_rgba(4,22,44,0.18)] transition-all duration-500 group-hover:rotate-0 group-hover:scale-100 group-hover:opacity-100 md:flex">
                <span className="text-[13px] font-medium">{p.name}</span>
                <span className="px-3 text-center text-[10px] uppercase tracking-[0.08em] text-[#0233b0]">Placeholder · {lang === "en" ? "official packshot" : "packshot oficial"}</span>
              </div>
              <span className="text-[11px] text-[#04162c]/50">0{i + 1}</span>
              <span className="text-[clamp(22px,2.6vw,44px)] font-medium tracking-[-0.02em] transition-transform duration-500 group-hover:translate-x-3">{p.name}</span>
              <span className="col-start-2 text-[13px] text-[#04162c]/60 md:col-start-3 md:text-right">{p[lang]}</span>
            </div>
          ))}
          <div className="border-t border-[#04162c]/15 pt-4"><Ph>{t.rangeNote}</Ph></div>
        </div>
        <Kits lang={lang} />
      </Slab>

      {/* depoimentos */}
      <Slab dir="flat" className="pb-[14vh]">
        <Rail n="07" name={lang === "en" ? "Voices" : "Depoimentos"} />
        <Voices lang={lang} />
      </Slab>

      {/* 06 · dois mundos: imagem cheia, texto grande passando atrás de um cartão */}
      <section className="relative flex h-[92svh] items-center justify-center overflow-hidden bg-[#04162c] text-[#f5f8fa]">
        <img src={`${M}/pwr.webp`} alt="" loading="lazy" className="absolute inset-0 h-[115%] w-full object-cover opacity-55" data-par="-0.18" />
        <div className="absolute inset-0 bg-[#04162c]/35" aria-hidden />
        <p data-parx="-0.6" className={`${big} relative whitespace-nowrap text-[clamp(22px,5.2vw,100px)]`}>
          {t.twoA} <span className="inline-block w-[30vw] md:w-[17vw]" aria-hidden /> {t.twoB}
        </p>
        <div className="absolute left-1/2 top-1/2 w-[34vw] -translate-x-1/2 -translate-y-1/2 overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.45)] md:w-[15vw]">
          <img src={`${M}/fre.webp`} alt="" loading="lazy" className="aspect-[3/4] w-full object-cover" />
        </div>
        <span className="absolute bottom-8 left-[5vw] text-[11px] text-white/70">({t.twoL})</span>
        <span className="absolute bottom-8 right-[5vw] text-[11px] text-white/70">({t.twoR})</span>
        {["left-[22%] top-[30%]", "right-[22%] top-[30%]", "left-[22%] bottom-[30%]", "right-[22%] bottom-[30%]"].map((p) => (
          <span key={p} className={`absolute ${p} text-white/60`} aria-hidden>+</span>
        ))}
      </section>

      {/* globo */}
      <Slab dark dir="flat" className="pb-[12vh]">
        <Rail n="08" name={lang === "en" ? "Reach" : "Presença"} dark />
        <Globe lang={lang} />
      </Slab>

      {/* galeria */}
      <Slab dir="flat" className="pb-[16vh]">
        <Rail n="09" name={t.s7} />
        <div className="mt-[7vh] grid grid-cols-2 items-start gap-3 md:grid-cols-4">
          {galImg.map((src, i) => (
            <figure key={src + i} data-rv style={{ transitionDelay: `${i * 80}ms` }} className={i % 2 ? "md:mt-[5vw]" : ""}>
              <div className="overflow-hidden"><img src={src} alt="" loading="lazy" className={`w-full object-cover transition-transform duration-700 hover:scale-[1.05] ${i % 2 ? "aspect-[4/5]" : "aspect-[3/4]"}`} /></div>
              <figcaption className="mt-2 flex justify-between text-[11px] text-[#04162c]/60"><span>00{i + 1}</span><span>{t.gal[i]}</span><span>© 2026</span></figcaption>
            </figure>
          ))}
        </div>
      </Slab>

      {/* fecho: rodapé escuro em diagonal */}
      <Slab dark dir="up" className="pb-[8vh]">
        <div className="flex min-h-[56vh] flex-col justify-end">
          <div className="grid items-end gap-10 border-t border-white/15 pt-10 md:grid-cols-[1fr_30vw]">
            <p className={`${big} text-[clamp(40px,6vw,112px)]`}>
              <span className="text-white/45">{t.endA}</span><br />{t.endB}
            </p>
            <div>
              <img src="/brand/propspeed-logo-white.png" alt="Propspeed" className="h-12 w-auto" />
              <p className="mt-5 max-w-[40ch] text-[12px] leading-snug text-white/55">{COPY[lang].endCredit}</p>
              <a href="#top" className="mt-6 inline-block border-b border-white/60 pb-1 text-[12px]">{t.top} ↗</a>
            </div>
          </div>
        </div>
      </Slab>
    </div>
  );
}
