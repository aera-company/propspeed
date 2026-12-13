"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/copy";

// Performance economics: "How much is your fleet losing?"
// Cenário hipotético escolhido pelo visitante. Nada aqui é resultado prometido pelo produto.
// Alinhado com a calculadora comercial da Propspeed Brasil (prévia v0.4): mesmos fatores Cf e densidades.
const FUEL = {
  mgo: { n: "MGO", cf: 3.206, dens: 0.86 },
  vlsfo: { n: "VLSFO", cf: 3.114, dens: 0.94 },
  hfo: { n: "HFO", cf: 3.114, dens: 0.98 },
} as const;
type Fuel = keyof typeof FUEL;
const PRESETS = [1, 2, 3, 4.7];
const CUR = { BRL: "R$", USD: "US$", EUR: "€" } as const;
type Cur = keyof typeof CUR;

// número que desliza até o valor novo (tipografia viva, sem contar do zero a cada toque)
function Flow({ value, loc, dec = 0 }: { value: number; loc: string; dec?: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const cur = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fmt = (v: number) => v.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { cur.current = value; el.textContent = fmt(value); return; }
    let raf = 0;
    const from = cur.current, t0 = performance.now();
    const step = (now: number) => {
      const u = Math.min(1, (now - t0) / 450), e = 1 - Math.pow(1 - u, 3);
      cur.current = from + (value - from) * e;
      el.textContent = fmt(cur.current);
      if (u < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, loc, dec]);
  return <span ref={ref} className="tabular-nums">{value.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec })}</span>;
}

function Dial({ label, value, set, min, max, step, loc, unit }: { label: string; value: number; set: (v: number) => void; min: number; max: number; step: number; loc: string; unit?: string }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-[12px] opacity-65">{label}</span>
        <span className="text-[clamp(18px,1.7vw,28px)] font-bold tabular-nums tracking-[-0.02em]">{value.toLocaleString(loc)}{unit ? <span className="ml-1 text-[11px] font-normal opacity-60">{unit}</span> : null}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="ps-range ps-range-light mt-3 w-full" />
    </label>
  );
}

export function Economics({ lang }: { lang: Lang }) {
  const en = lang === "en", loc = en ? "en-US" : "pt-BR";
  const [fleet, setFleet] = useState(true);
  const [n, setN] = useState(12), [hours, setHours] = useState(1800), [burn, setBurn] = useState(220), [price, setPrice] = useState(6.5);
  const [cur, setCur] = useState<Cur>("BRL");
  const [pct, setPct] = useState(4.7), [cost, setCost] = useState(0);
  const [fuel, setFuel] = useState<Fuel>("mgo");
  const vessels = fleet ? n : 1;
  const litresYear = vessels * hours * burn;
  const savedL = litresYear * (pct / 100);
  const gross = savedL * price;
  const net = gross - cost * vessels;
  const co2 = ((savedL * FUEL[fuel].dens) / 1000) * FUEL[fuel].cf; // t de combustível × Cf
  const payback = cost > 0 && gross > 0 ? ((cost * vessels) / gross) * 12 : 0;
  const shown = Math.min(vessels, 60);
  // hélice em traço: cada mudança nos controles dá um empurrão de giro
  const [spin, setSpin] = useState(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSpin((v) => v + 48);
  }, [n, hours, burn, price, pct, cost, fleet]);
  const tab = (on: boolean) => `border-b-2 pb-1 text-[clamp(15px,1.3vw,20px)] font-bold transition-colors ${on ? "border-[#fddd2a] text-[#efeee9]" : "border-transparent text-[#efeee9]/45 hover:text-[#efeee9]/80"}`;

  return (
    <section style={{ background: "#0b0c0e", color: "#efeee9" }} className="relative overflow-hidden px-[4vw] pb-[14vh] pt-[14vh]" data-v="0.8">
      <svg viewBox="0 0 200 200" className="pointer-events-none absolute right-[-6vw] top-[6vh] w-[52vw] opacity-40 md:right-[5vw] md:top-[9vh] md:w-[27vw] md:opacity-90" style={{ transform: `rotate(${spin}deg)`, transition: "transform 1.4s cubic-bezier(0.16, 0.8, 0.2, 1)" }} aria-hidden>
        <g fill="none" stroke="#efeee9" strokeWidth="0.7" vectorEffect="non-scaling-stroke">
          {[0, 72, 144, 216, 288].map((r) => (
            <path key={r} transform={`rotate(${r} 100 100)`} d="M100 88 C 72 78, 52 44, 86 10 C 122 6, 134 48, 110 90" />
          ))}
          <circle cx="100" cy="100" r="13" /><circle cx="100" cy="100" r="4" />
        </g>
      </svg>
      <h2 className="relative max-w-[11ch] text-[clamp(44px,9.5vw,200px)] font-bold leading-[0.84] tracking-[-0.06em]">
        {fleet ? (en ? "How much is your fleet losing?" : "Quanto a sua frota está perdendo?") : (en ? "How much is your boat losing?" : "Quanto o seu barco está perdendo?")}
      </h2>

      <div className="mt-[7vh] grid gap-[6vw] md:grid-cols-[30vw_1fr]">
        {/* controles */}
        <div>
          <div role="group" aria-label={en ? "Scope" : "Escopo"} className="flex gap-6">
            <button type="button" aria-pressed={!fleet} onClick={() => setFleet(false)} className={tab(!fleet)}>{en ? "One vessel" : "Uma embarcação"}</button>
            <button type="button" aria-pressed={fleet} onClick={() => setFleet(true)} className={tab(fleet)}>{en ? "Fleet" : "Frota"}</button>
          </div>
          <div className="mt-8 grid gap-6">
            {fleet && <Dial label={en ? "Vessels" : "Embarcações"} value={n} set={setN} min={2} max={200} step={1} loc={loc} />}
            <Dial label={en ? "Operating hours a year, each" : "Horas de operação por ano, cada"} value={hours} set={setHours} min={50} max={6000} step={50} loc={loc} unit="h" />
            <Dial label={en ? "Average fuel burn" : "Consumo médio"} value={burn} set={setBurn} min={10} max={2000} step={10} loc={loc} unit="L/h" />
            <label className="block">
              <span className="flex items-baseline justify-between gap-4">
                <span className="text-[12px] opacity-65">{en ? "Price per litre" : "Preço por litro"}</span>
                <span className="flex items-baseline gap-3">
                  {(Object.keys(CUR) as Cur[]).map((c) => (
                    <button key={c} type="button" aria-pressed={cur === c} onClick={() => setCur(c)} className={`text-[11px] ${cur === c ? "text-[#fddd2a]" : "opacity-45 hover:opacity-90"}`}>{c}</button>
                  ))}
                  <span className="text-[clamp(18px,1.7vw,28px)] font-bold tabular-nums tracking-[-0.02em]">{price.toLocaleString(loc, { minimumFractionDigits: 2 })}</span>
                </span>
              </span>
              <input type="range" min={0.5} max={15} step={0.05} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="ps-range ps-range-light mt-3 w-full" />
            </label>
            <div className="border-t border-white/20 pt-6">
              <Dial label={en ? "Hypothetical reduction in fuel burn" : "Redução hipotética do consumo"} value={pct} set={setPct} min={0.5} max={10} step={0.1} loc={loc} unit="%" />
              <div className="mt-3 flex flex-wrap items-center gap-4 text-[12px]">
                {PRESETS.map((v) => (
                  <button key={v} type="button" aria-pressed={pct === v} onClick={() => setPct(v)} className={pct === v ? "border-b border-[#fddd2a] text-[#fddd2a]" : "opacity-55 hover:opacity-100"}>{v.toLocaleString(loc)}%</button>
                ))}
              </div>
              {pct === 4.7 && <p className="mt-2 max-w-[40ch] text-[11px] leading-snug opacity-60">{en ? "4.7% is the fuel reduction at cruising speed measured in a third-party test on the fishing vessel Windroos, against a clean propeller. One vessel, not a promise." : "4,7% é a redução de combustível em cruzeiro medida em teste de terceiros no pesqueiro Windroos, contra hélice limpa. Um barco, não uma promessa."}</p>}
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[12px] opacity-65">{en ? "Fuel" : "Combustível"}</span>
              <span className="flex gap-4 text-[12px]">
                {(Object.keys(FUEL) as Fuel[]).map((f) => (
                  <button key={f} type="button" aria-pressed={fuel === f} onClick={() => setFuel(f)} className={fuel === f ? "border-b border-[#fddd2a] text-[#fddd2a]" : "opacity-55 hover:opacity-100"}>{FUEL[f].n}</button>
                ))}
              </span>
            </div>
            <Dial label={en ? "Application and upkeep a year, per vessel (optional)" : "Aplicação e manutenção por ano, por embarcação (opcional)"} value={cost} set={setCost} min={0} max={100000} step={500} loc={loc} unit={CUR[cur]} />
          </div>
        </div>

        {/* resultado */}
        <div className="flex flex-col justify-between">
          <div>
            <p className="text-[13px] opacity-65">{en ? `In this scenario, ${pct.toLocaleString(loc)}% less fuel would mean, per year` : `Neste cenário, ${pct.toLocaleString(loc)}% a menos de combustível significaria, por ano`}</p>
            <p className="mt-2 whitespace-nowrap text-[clamp(46px,10.5vw,220px)] font-bold leading-[0.86] tracking-[-0.06em] text-[#fddd2a]">
              <span className="mr-[0.12em] align-top text-[0.26em] font-normal tracking-normal text-[#efeee9]/70">{CUR[cur]}</span>
              <Flow value={cost > 0 ? net : gross} loc={loc} />
            </p>
            {cost > 0 && (
              <p className="mt-3 text-[13px] opacity-70">
                {en ? "Net of application and upkeep. Gross: " : "Líquido de aplicação e manutenção. Bruto: "}{CUR[cur]} <Flow value={gross} loc={loc} />{payback > 0 ? <>{en ? " · Payback: " : " · Retorno: "}<Flow value={payback} loc={loc} dec={1} />{en ? " months" : " meses"}</> : null}
              </p>
            )}
          </div>

          {/* a frota: cada casco é uma embarcação; a faixa amarela é a parte do combustível em jogo */}
          <div className="my-[5vh]" aria-hidden>
            <div className="flex flex-wrap gap-x-[6px] gap-y-[8px]">
              {Array.from({ length: shown }, (_, i) => (
                <svg key={i} viewBox="0 0 40 12" className="h-[10px] w-[34px]">
                  <path d="M1 2h30l8 4-8 4H1z" fill="#efeee9" />
                </svg>
              ))}
              {vessels > shown && <span className="self-center text-[11px] opacity-60">+{(vessels - shown).toLocaleString(loc)}</span>}
            </div>
            <div className="mt-5 h-[6px] w-full bg-[#efeee9]/25">
              <div className="h-full bg-[#fddd2a] transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-[2vw] border-t border-white/20 pt-6">
            {[
              [en ? "Per month" : "Por mês", <><span key="c" className="mr-1 text-[0.5em] font-normal opacity-70">{CUR[cur]}</span><Flow key="v" value={(cost > 0 ? net : gross) / 12} loc={loc} /></>],
              [en ? "Litres of fuel" : "Litros de combustível", <Flow key="l" value={savedL} loc={loc} />],
              [en ? "Tonnes of CO2" : "Toneladas de CO2", <Flow key="e" value={co2} loc={loc} dec={co2 < 100 ? 1 : 0} />],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-[12px] opacity-65">{k}</dt>
                <dd className="mt-1 text-[clamp(20px,2.8vw,56px)] font-bold leading-none tracking-[-0.04em]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <details className="mt-[7vh] max-w-[80ch] border-t border-white/20 pt-4 text-[12px] leading-relaxed">
        <summary className="cursor-pointer text-[13px] font-bold">{en ? "Assumptions, limits and method" : "Premissas, limites e método"}</summary>
        <ul className="mt-3 grid gap-2 opacity-75">
          <li>{en ? "This is a hypothetical scenario you define. It is not a result promised or guaranteed by Propspeed, and real figures depend on the vessel, its use and its maintenance." : "Este é um cenário hipotético que você define. Não é resultado prometido nem garantido pela Propspeed, e os números reais dependem da embarcação, do uso e da manutenção."}</li>
          <li>{en ? "Fuel in play = vessels × hours a year × litres per hour × reduction. Gross value = litres × price. Net value = gross minus the yearly application and upkeep you enter." : "Combustível em jogo = embarcações × horas por ano × litros por hora × redução. Valor bruto = litros × preço. Valor líquido = bruto menos a aplicação e a manutenção anuais que você informar."}</li>
          <li>{en ? "Emissions = tonnes of fuel × the IMO carbon factor Cf (MEPC.364(79)): 3.206 for MGO and 3.114 for VLSFO and HFO. Litres become tonnes with assumed densities of 0.86, 0.94 and 0.98 t per m³. Same factors as the Propspeed Brasil commercial calculator." : "Emissões = toneladas de combustível × o fator de carbono Cf da IMO (MEPC.364(79)): 3,206 para MGO e 3,114 para VLSFO e HFO. Litros viram toneladas com densidades assumidas de 0,86, 0,94 e 0,98 t por m³. São os mesmos fatores da calculadora comercial da Propspeed Brasil."}</li>
          <li>{en ? "Monthly value is the yearly value divided by twelve. Currency is only a label; no conversion is made." : "O valor mensal é o anual dividido por doze. A moeda é só um rótulo; não há conversão."}</li>
        </ul>
      </details>
    </section>
  );
}
