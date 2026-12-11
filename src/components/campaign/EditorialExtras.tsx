"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/copy";

// Blocos que dependem de material ainda não autorizado ou não publicado. Cada um entra preenchido
// só com o que a Propspeed publica (propspeed.com.br e propspeed.com, lidos em 11/12/2026 e 09/12/2026)
// e traz a etiqueta "Placeholder" dizendo o que falta. Nada aqui é logo, preço ou endosso inventado.

export function Ph({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 border border-dashed px-2 py-1 text-[10px] uppercase tracking-[0.08em] ${dark ? "border-[#fddd2a]/70 text-[#fddd2a]" : "border-[#0233b0]/60 text-[#0233b0]"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dark ? "bg-[#fddd2a]" : "bg-[#0233b0]"}`} aria-hidden />
      Placeholder · {children}
    </span>
  );
}

// ---------------------------------------------------------------- faixa de nomes
const NAMES = ["AIRMAR", "Lumishore", "Bureau Veritas", "Azimut", "Princess", "Sessa", "Okean", "Lagoon", "Nova Onda", "Dock Brasil", "Propspecial", "Transocean Coatings", "Narval Marine"];
export function Partners({ lang }: { lang: Lang }) {
  const row = [...NAMES, ...NAMES];
  return (
    <div className="mt-[7vh]" data-rv>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-[#04162c]/55">
          {lang === "en" ? "Names published by Propspeed: certifications, cases and applicators." : "Nomes publicados pela Propspeed: certificações, casos e aplicadores."}
        </p>
        <Ph>{lang === "en" ? "logos only with authorisation" : "logos só com autorização"}</Ph>
      </div>
      <div className="overflow-hidden">
        <div className="ps-marquee flex w-max gap-3">
          {row.map((n, i) => (
            <span key={n + i} className="flex h-[92px] min-w-[190px] items-center justify-center bg-[#04162c]/[0.05] px-8 text-[15px] font-medium tracking-[-0.01em] text-[#04162c]/80">{n}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- depoimentos
const VOICES = [
  { pt: "Aplicamos Propspeed no final de 2016 para melhorar o rendimento do hélice e tem demonstrado bons resultados.", en: "We applied Propspeed at the end of 2016 to improve propeller performance and it has shown good results.", who: "Comandante Renato Cunha", role: { pt: "Campeão da regata Buenos Aires - Rio 2017", en: "Winner, Buenos Aires to Rio regatta 2017" } },
  { pt: "Sempre achamos o produto fácil e seguro de usar.", en: "We have always found the product easy and safe to use.", who: "Alan Steber", role: { pt: "Diretor administrativo, Steber International", en: "Managing director, Steber International" } },
];
export function Voices({ lang }: { lang: Lang }) {
  const [i, setI] = useState(0);
  const v = VOICES[i];
  return (
    <div className="mt-[8vh] grid gap-10 md:grid-cols-[14vw_1fr]">
      <div className="flex items-start gap-2 md:flex-col">
        <button type="button" aria-label="Previous" onClick={() => setI((i + VOICES.length - 1) % VOICES.length)} className="h-10 w-10 border border-[#04162c]/20 text-[#04162c] transition-colors hover:bg-[#04162c] hover:text-[#f5f8fa]">‹</button>
        <button type="button" aria-label="Next" onClick={() => setI((i + 1) % VOICES.length)} className="h-10 w-10 border border-[#04162c]/20 text-[#04162c] transition-colors hover:bg-[#04162c] hover:text-[#f5f8fa]">›</button>
      </div>
      <div>
        <blockquote key={i} className="ps-fade text-[clamp(26px,3.6vw,64px)] font-medium leading-[1.02] tracking-[-0.03em]">
          <span className="inline-block w-[8vw]" aria-hidden />“{v[lang]}”
        </blockquote>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-[#04162c]/15 pt-5">
          <div>
            <p className="text-[15px] font-medium">{v.who}</p>
            <p className="text-[12px] text-[#04162c]/60">{v.role[lang]}</p>
          </div>
          <div className="flex gap-[5vw]">
            <div>
              <p className="text-[clamp(28px,3vw,52px)] font-medium tracking-[-0.03em]">10%</p>
              <p className="max-w-[24ch] text-[11px] leading-snug text-[#04162c]/60">{lang === "en" ? "Average fuel saving over one year, as published by Propspeed Brasil. No method stated." : "Média de economia em combustível em um ano, como publica a Propspeed Brasil. Sem método informado."}</p>
            </div>
            <div>
              <p className="text-[clamp(28px,3vw,52px)] font-medium tracking-[-0.03em]">27</p>
              <p className="max-w-[24ch] text-[11px] leading-snug text-[#04162c]/60">{lang === "en" ? "Months in the water in the Princess Y85 case published by Propspeed Brasil." : "Meses na água no caso Princess Y85 publicado pela Propspeed Brasil."}</p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Ph>{lang === "en" ? "quotes to be cleared with the brand" : "citações a liberar com a marca"}</Ph>
          <span className="text-[11px] text-[#04162c]/50">{lang === "en" ? "Source: propspeed.com.br, testimonials. Translated from Portuguese." : "Fonte: propspeed.com.br, depoimentos."}</span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- kits (no lugar dos cartões de preço)
export function Kits({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const cards = [
    { k: "Propspeed®", d: en ? "Foul-release coating for underwater metals." : "Revestimento foul-release para metais subaquáticos.", l: en ? ["Etching primer, 2 coats", "Clear coat, 1 coat", "Applied by certified applicators"] : ["Etching primer, 2 demãos", "Clear coat, 1 demão", "Aplicado por aplicadores certificados"] },
    { k: "Foulfree™ · Lightspeed™", d: en ? "Foul-release coatings for transducers and underwater lights." : "Revestimentos foul-release para transdutores e luzes subaquáticas.", l: en ? ["Foulfree certified by AIRMAR", "Lightspeed endorsed by Lumishore", "Biocide free"] : ["Foulfree certificado pela AIRMAR", "Lightspeed endossado pela Lumishore", "Sem biocida"] },
    { k: "Commercial Kit", d: en ? "For commercial vessels. Listed on the global site, not on the Brazilian one." : "Para embarcações comerciais. Consta no site global, não no brasileiro.", l: en ? ["14.2 m² per kit", "Application within 24 hours", "Coverage Calculator™ on propspeed.com"] : ["14,2 m² por kit", "Aplicação em até 24 horas", "Coverage Calculator™ em propspeed.com"], dark: true },
  ];
  return (
    <div className="mt-[6vh]">
      <div className="grid gap-3 md:grid-cols-3">
        {cards.map((c, i) => (
          <article key={c.k} data-rv style={{ transitionDelay: `${i * 90}ms` }}
            className={`flex min-h-[380px] flex-col p-7 transition-transform duration-500 hover:-translate-y-1.5 ${c.dark ? "bg-[#04162c] text-[#f5f8fa]" : "bg-[#04162c]/[0.05]"}`}>
            <p className="text-[13px] font-medium">{c.k}</p>
            <p className={`mt-2 max-w-[30ch] text-[12px] leading-snug ${c.dark ? "text-white/60" : "text-[#04162c]/60"}`}>{c.d}</p>
            <p className="mt-8 text-[clamp(30px,3vw,48px)] font-medium tracking-[-0.03em]">{en ? "On request" : "Sob consulta"}</p>
            <div className="mt-2"><Ph dark={c.dark}>{en ? "price not published" : "preço não publicado"}</Ph></div>
            <ul className={`mt-auto border-t pt-5 text-[12px] leading-relaxed ${c.dark ? "border-white/20 text-white/75" : "border-[#04162c]/15 text-[#04162c]/70"}`}>
              {c.l.map((x) => <li key={x} className="flex gap-2"><span aria-hidden>·</span>{x}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- calculadora
function Slider({ label, unit, min, max, step, value, on, loc }: { loc: string; label: string; unit: string; min: number; max: number; step: number; value: number; on: (v: number) => void }) {
  return (
    <label className="block border-t border-[#04162c]/15 py-5">
      <span className="flex items-baseline justify-between">
        <span className="text-[12px] text-[#04162c]/60">({label})</span>
        <span className="text-[clamp(20px,2vw,32px)] font-medium tracking-[-0.02em]">{value.toLocaleString(loc)} <span className="text-[12px] font-normal text-[#04162c]/55">{unit}</span></span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => on(Number(e.target.value))} className="ps-range mt-4 w-full" />
    </label>
  );
}
export function Calculator({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const [h, setH] = useState(400), [l, setL] = useState(120), [p, setP] = useState(6.5);
  const cost = h * l * p;
  const fmt = (v: number) => Math.round(v).toLocaleString(en ? "en-US" : "pt-BR");
  return (
    <div className="mt-[7vh] grid gap-[6vw] md:grid-cols-2">
      <div data-rv>
        <h3 className="text-[clamp(30px,3.6vw,64px)] font-medium leading-[0.98] tracking-[-0.035em]">{en ? "What a clean propeller is worth." : "Quanto vale uma hélice limpa."}</h3>
        <div className="mt-8">
          <Slider loc={en ? "en-US" : "pt-BR"} label={en ? "Hours per year" : "Horas por ano"} unit="h" min={50} max={3000} step={50} value={h} on={setH} />
          <Slider loc={en ? "en-US" : "pt-BR"} label={en ? "Fuel burn" : "Consumo"} unit="L/h" min={10} max={600} step={10} value={l} on={setL} />
          <Slider loc={en ? "en-US" : "pt-BR"} label={en ? "Fuel price" : "Preço do combustível"} unit={en ? "per litre" : "por litro"} min={1} max={12} step={0.1} value={p} on={setP} />
        </div>
      </div>
      <div data-rv className="flex flex-col justify-between bg-[#04162c] p-8 text-[#f5f8fa]">
        <div>
          <p className="text-[12px] text-white/60">({en ? "Fuel bill per year" : "Gasto anual com combustível"})</p>
          <p className="mt-1 text-[clamp(26px,2.6vw,44px)] font-medium tracking-[-0.02em] text-white/70">{fmt(cost)}</p>
          <p className="mt-10 text-[12px] text-white/60">({en ? "Range attributed to propeller polishing, 3 to 8%" : "Faixa atribuída ao polimento de hélice, 3 a 8%"})</p>
          <p className="mt-1 text-[clamp(40px,5.4vw,96px)] font-medium leading-none tracking-[-0.04em] text-[#fddd2a]">{fmt(cost * 0.03)} <span className="text-white/40">{en ? "to" : "a"}</span> {fmt(cost * 0.08)}</p>
        </div>
        <p className="mt-10 max-w-[48ch] border-t border-white/20 pt-4 text-[11px] leading-snug text-white/55">
          {en ? "Estimate in the currency you entered. Range from the IMO GloFouling programme for propeller polishing. It is not a Propspeed result and not a guarantee." : "Estimativa na moeda que você informou. Faixa do programa GloFouling, da IMO, para polimento de hélice. Não é resultado da Propspeed nem garantia."}
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- globo
const PTS: { n: string; lat: number; lon: number; hq?: boolean; br?: boolean }[] = [
  { n: "Auckland", lat: -36.85, lon: 174.76, hq: true }, { n: "Florida", lat: 27.7, lon: -81.5, hq: true }, { n: "Milan", lat: 45.46, lon: 9.19, hq: true },
  { n: "Florianópolis", lat: -27.6, lon: -48.55, br: true },
  { n: "Uruguay", lat: -34.9, lon: -56.2 }, { n: "Argentina", lat: -34.6, lon: -58.4 }, { n: "Chile", lat: -33.45, lon: -70.67 },
  { n: "Colombia", lat: 4.7, lon: -74.07 }, { n: "Venezuela", lat: 10.5, lon: -66.9 }, { n: "Panama", lat: 8.98, lon: -79.52 },
  { n: "São Paulo", lat: -23.55, lon: -46.63 }, { n: "Rio de Janeiro", lat: -22.9, lon: -43.2 }, { n: "Ceará", lat: -3.73, lon: -38.52 }, { n: "Paraná", lat: -25.5, lon: -48.5 },
];
export function Globe({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, rot = 0.95, tilt = 0.28, drag: { x: number; y: number } | null = null, vis = true, last = performance.now();
    const size = () => { const d = Math.min(window.devicePixelRatio || 1, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; };
    const proj = (lat: number, lon: number, R: number, cx: number, cy: number) => {
      const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180 + rot;
      const x = Math.cos(la) * Math.sin(lo), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo);
      const y = y0 * Math.cos(tilt) - z0 * Math.sin(tilt), z = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
      return { x: cx + x * R, y: cy - y * R, z };
    };
    const draw = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!drag && !reduced) rot += dt * 0.06;
      const w = cv.width, h = cv.height, R = Math.min(w, h) * 0.44, cx = w / 2, cy = h / 2, d = w / cv.clientWidth;
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, "rgba(65,192,240,0.16)"); g.addColorStop(1, "rgba(65,192,240,0.02)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
      ctx.lineWidth = d;
      for (let lat = -75; lat <= 75; lat += 15) for (let lon = -180; lon < 180; lon += 6) {
        const p = proj(lat, lon, R, cx, cy);
        if (p.z < 0) continue;
        ctx.fillStyle = `rgba(245,248,250,${0.16 + p.z * 0.42})`;
        ctx.fillRect(p.x, p.y, 1.4 * d, 1.4 * d);
      }
      for (let lon = -180; lon < 180; lon += 30) for (let lat = -84; lat <= 84; lat += 4) {
        const p = proj(lat, lon, R, cx, cy);
        if (p.z < 0) continue;
        ctx.fillStyle = `rgba(245,248,250,${0.1 + p.z * 0.26})`;
        ctx.fillRect(p.x, p.y, 1.2 * d, 1.2 * d);
      }
      ctx.font = `${11 * d}px sans-serif`;
      for (const pt of PTS) {
        const p = proj(pt.lat, pt.lon, R, cx, cy);
        if (p.z < 0.05) continue;
        const pulse = reduced ? 0 : (Math.sin(now / 600 + pt.lon) + 1) / 2;
        ctx.fillStyle = pt.br ? "#fddd2a" : pt.hq ? "#41c0f0" : "rgba(245,248,250,0.9)";
        ctx.beginPath(); ctx.arc(p.x, p.y, (pt.br ? 5 : pt.hq ? 4 : 2.6) * d, 0, 6.2832); ctx.fill();
        if (pt.br || pt.hq) {
          ctx.strokeStyle = pt.br ? `rgba(253,221,42,${0.6 - pulse * 0.6})` : `rgba(65,192,240,${0.6 - pulse * 0.6})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, (6 + pulse * 12) * d, 0, 6.2832); ctx.stroke();
        }
        if (pt.br || pt.hq || p.z > 0.6) { ctx.fillStyle = `rgba(245,248,250,${0.45 + p.z * 0.5})`; ctx.fillText(pt.n, p.x + 9 * d, p.y + 4 * d); }
      }
      if (vis && !reduced) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!drag) return; rot += (e.clientX - drag.x) * 0.006; tilt = Math.max(-0.9, Math.min(0.9, tilt + (e.clientY - drag.y) * 0.004)); drag = { x: e.clientX, y: e.clientY }; kick(); };
    const up = () => { drag = null; };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) kick(); });
    io.observe(cv); size(); kick();
    const rs = () => { size(); kick(); };
    window.addEventListener("resize", rs);
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", rs); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); };
  }, []);
  const en = lang === "en";
  return (
    <div className="mt-[7vh] grid items-center gap-10 md:grid-cols-[1fr_44vw]">
      <div data-rv>
        <h3 className="text-[clamp(30px,3.6vw,64px)] font-medium leading-[0.98] tracking-[-0.035em]">{en ? "From Auckland to every waterline." : "De Auckland a toda linha d'água."}</h3>
        <p className="mt-6 max-w-[40ch] text-[clamp(14px,1.05vw,17px)] leading-snug text-white/65">
          {en ? "Offices in Auckland, Florida and Milan. Distribution in over 60 countries. In South America, Propspeed Brasil, in Florianópolis, with applicators in Brazil, Uruguay, Argentina, Chile, Colombia, Venezuela and Panama." : "Escritórios em Auckland, Flórida e Milão. Distribuição em mais de 60 países. Na América do Sul, a Propspeed Brasil, em Florianópolis, com aplicadores no Brasil, Uruguai, Argentina, Chile, Colômbia, Venezuela e Panamá."}
        </p>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-white/65">
          <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#41c0f0]" />{en ? "Propspeed offices" : "Escritórios Propspeed"}</li>
          <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#fddd2a]" />Propspeed Brasil</li>
          <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-white" />{en ? "Countries and states with applicators" : "Países e estados com aplicadores"}</li>
        </ul>
        <div className="mt-6"><Ph dark>{en ? "base map and exact applicator points" : "mapa-base e pontos exatos dos aplicadores"}</Ph></div>
        <p className="mt-3 text-[11px] text-white/45">{en ? "Sources: propspeed.com, about us; propspeed.com.br, where to find. Drag to rotate." : "Fontes: propspeed.com, about us; propspeed.com.br, onde encontrar. Arraste para girar."}</p>
      </div>
      <canvas ref={ref} className="aspect-square w-full cursor-grab touch-pan-y active:cursor-grabbing" role="img" aria-label={en ? "Globe with Propspeed offices and South American presence" : "Globo com os escritórios Propspeed e a presença na América do Sul"} />
    </div>
  );
}
