"use client";

import { useState } from "react";
import Image from "next/image";
import { Sequence } from "./Sequence";
import { HeroR5 } from "./HeroR5";
import { COPY, PRODUCTS, type Lang } from "@/lib/copy";
import { AnimatedSection, AnimatedItem } from "@/components/ui/AnimatedSection";

// V03 · abertura R5 (HeroR5: hélice suja parada → gira com o scroll → limpa amarela + selo).
// Greybox V01 · Gate 03. Mapa: 01–05 sequência presa (hero fixa; SCI, Science, Freedom e
// Power entram por cima, descendo ou na horizontal)
// · 06 Proof (oculto) · 07 Protection (placeholder) · 08 CTA (demo) · 09 end card.
export function CampaignPage() {
  const [lang, setLang] = useState<Lang>("en");
  const c = COPY[lang];

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-gradient-to-b from-background/55 to-transparent px-[6vw] pb-10 pt-5">
        <Image
          src="/brand/propspeed-logo-white.png"
          alt="Propspeed"
          width={246}
          height={102}
          priority
          className="h-8 w-auto drop-shadow-[0_1px_6px_rgba(4,22,44,0.5)] md:h-10"
        />
        <div className="micro flex gap-1" role="group" aria-label="Language">
          {(["en", "pt"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`px-2 py-1 ${lang === l ? "text-gold" : "text-foreground/70 hover:text-foreground"}`}
            >
              {l === "en" ? "EN" : "PT-BR"}
            </button>
          ))}
        </div>
      </header>

      <main lang={lang === "en" ? "en" : "pt-BR"}>
        <HeroR5 lang={lang} />
        <Sequence lang={lang} introCopy={false} />

        {/* 06 · Proof: oculto no produto final até haver case oficial com fonte */}
        <section className="px-[6vw] py-[12vh]">
          <p className="micro mb-4 text-gold">{c.proofLabel}</p>
          <div className="ph flex h-40 items-center justify-center px-6 text-center text-sm">{c.proofPh}</div>
        </section>

        {/* 07 · Protection / Beyond the propeller */}
        <section className="px-[6vw] pb-[14vh]">
          <AnimatedSection>
            <AnimatedItem>
              <p className="micro mb-4 text-gold">{c.proLabel}</p>
            </AnimatedItem>
            <AnimatedItem>
              <h2 className="text-[clamp(36px,5vw,80px)] font-bold leading-[0.98] tracking-[-0.025em]">{c.proTitle}</h2>
              <p className="mt-4 text-[clamp(17px,1.5vw,21px)] text-foreground/90">{c.proBody}</p>
            </AnimatedItem>
            <AnimatedItem className="mt-10 grid gap-4 md:grid-cols-3">
              {PRODUCTS.map((p) => (
                <div key={p.name} className="border-t border-foreground/20 pt-4">
                  <div className="ph mb-4 flex aspect-[4/3] items-center justify-center text-xs">{c.proPh}</div>
                  <p className="font-bold">{p.name}</p>
                  <p className="text-sm text-muted">{p[lang]}</p>
                </div>
              ))}
            </AnimatedItem>
          </AnimatedSection>
        </section>

        {/* 08 · CTA (demonstração, sem coleta de dados) */}
        <section className="bg-electric px-[6vw] py-[12vh]">
          <h2 className="max-w-[18ch] text-[clamp(32px,4.4vw,68px)] font-bold leading-[1] tracking-[-0.02em]">{c.ctaTitle}</h2>
          <span className="micro mt-8 inline-block border border-foreground/70 px-5 py-3" aria-disabled>
            {c.ctaBtn}
          </span>
        </section>

        {/* 09 · End card */}
        <footer className="relative flex min-h-[80svh] flex-col justify-center px-[6vw]">
          <p className="seal text-[clamp(40px,7vw,112px)]">{c.seal}</p>
          <div className="mt-8 h-[2px] w-full bg-gold" aria-hidden />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
            <Image src="/brand/propspeed-logo-white.png" alt="Propspeed" width={246} height={102} className="h-12 w-auto" />
            <p className="max-w-[48ch] text-xs text-muted">{c.endCredit}</p>
          </div>
        </footer>
      </main>
    </>
  );
}
