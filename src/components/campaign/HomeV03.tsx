"use client";

import { useState } from "react";
import Image from "next/image";
import { HeroReveal } from "@/components/campaign/HeroReveal";
import { Editorial } from "@/components/campaign/Editorial";
import type { Lang } from "@/lib/copy";

// Home V03: hero "Reveal the difference" + seções editoriais.
export function HomeV03() {
  const [lang, setLang] = useState<Lang>("en");
  return (
    <>
      <header className="pointer-events-none absolute inset-x-0 top-0 z-50 flex items-center justify-between px-[6vw] pt-5">
        <Image src="/brand/propspeed-logo-white.png" alt="Propspeed" width={246} height={102} priority className="h-8 w-auto md:h-10" />
        <div className="micro pointer-events-auto flex gap-1" role="group" aria-label="Language">
          {(["en", "pt"] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
              className={`px-2 py-1 ${lang === l ? "text-gold" : "text-foreground/70 hover:text-foreground"}`}>
              {l === "en" ? "EN" : "PT-BR"}
            </button>
          ))}
        </div>
      </header>
      <main id="top" lang={lang === "en" ? "en" : "pt-BR"}>
        <HeroReveal lang={lang} />
        {/* faixa para o corte diagonal da primeira seção não cobrir os controles da hero */}
        <div className="h-[5vw] bg-background" aria-hidden />
        <Editorial lang={lang} />
      </main>
    </>
  );
}
