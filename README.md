# Propspeed · Performance runs deep

Landing de conceito para uma campanha **independente** da AERA para a Propspeed. Não é
uma comunicação oficial da Propspeed. A página tem `noindex`.

## A experiência

- A hero (iate meio dentro, meio fora d'água) fica presa na tela. Por cima dela entram
  quatro cenas: duas descendo, com a linha d'água amarela na borda, e duas pela lateral.
- Os vídeos são loops sem emenda (720p, sem áudio) e no retrato carregam versões 9:16
  nativas. Tocam no máximo dois por vez.
- Com `prefers-reduced-motion` ligado, as cenas aparecem empilhadas como imagem parada.
- O idioma alterna entre EN e PT-BR no próprio header.

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS v4, Lenis e Framer Motion. A fonte é a
Work Sans, servida localmente (licença OFL em `src/fonts/`).

## Comandos

```bash
npm ci
npm run dev    # http://localhost:3150
npm run build
```

## Arquivos

| Caminho | O que é |
| --- | --- |
| `src/components/campaign/Sequence.tsx` | A hero presa e as quatro entradas |
| `src/components/campaign/LoopVideo.tsx` | Vídeo em loop, com play/pause pelo pai |
| `src/lib/copy.ts` | Copy EN e PT-BR |
| `public/media/v/` | Loops e pôsteres |

## Status

Greybox de apresentação. Os cases, os packshots e a rota de aplicador ainda são
placeholders, à espera de material oficial e de validação.
