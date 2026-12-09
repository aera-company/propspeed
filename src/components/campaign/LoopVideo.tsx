"use client";

import { useEffect, useRef } from "react";
import { useMedia } from "@/lib/useMedia";

// Loop sem emenda (fusão de 0,8 s fim→início feita no encode). Toca só quando aparece.
// Sem `playing`: decide pelo IntersectionObserver. Com `playing`: quem decide é o pai
// (camadas empilhadas na mesma tela sempre "intersectam", então o IO não serve).
// Mobile (retrato) carrega o 9:16 nativo. Reduced motion: só o pôster.
type Props = {
  name: string;
  label: string;
  priority?: boolean;
  position?: string;
  playing?: boolean;
  warm?: boolean;
};

export function LoopVideo({ name, label, priority, position = "50% 50%", playing, warm }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const variant = useMedia("(max-aspect-ratio: 3/4)") ? "v" : "w";
  const still = useMedia("(prefers-reduced-motion: reduce)");
  const controlled = playing !== undefined;

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    if (controlled) {
      if (!playing) {
        el.pause();
        return;
      }
      const go = () => el.play().catch(() => {});
      go();
      // volta da aba em segundo plano (Safari iOS às vezes deixa pausado)
      const onVis = () => document.visibilityState === "visible" && go();
      document.addEventListener("visibilitychange", onVis);
      return () => document.removeEventListener("visibilitychange", onVis);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin: "0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [still, variant, controlled, playing]);

  const base = `/media/v/${name}-${variant}`;
  return (
    <video
      key={variant}
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: position }}
      poster={`${base}.webp`}
      src={still ? undefined : `${base}.mp4`}
      muted
      loop
      playsInline
      preload={priority || warm ? "auto" : "metadata"}
      aria-label={label}
      disablePictureInPicture
    />
  );
}
