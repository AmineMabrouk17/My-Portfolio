# Notes — the portfolio performance loop

## The thing

`/root/My-Portfolio` — Amine Mabrouk's portfolio. Next.js 16 App Router,
React 19, Tailwind v4, GSAP + Lenis for scroll motion, sharp for images,
deployed by Vercel from `main` (`my-portfolio-seven-chi-94.vercel.app`).

One route matters: `/` — hero, about, skills, experience, projects, education,
contact. EN / FR / AR with RTL. Dark only, by design.

## The three numbers

| Name | Definition | Target |
|---|---|---|
| **LCP** | Largest Contentful Paint, mobile | ≤ 2 500 ms |
| **CLS** | Cumulative Layout Shift | ≤ 0.10 |
| **Initial JS** | script bytes *transferred* on first load | ≤ 500 KB |

The brief that started this quoted "987 KB JavaScript". That was uncompressed
script body bytes; transferred weight was 306 KB. Always report **transferred**
bytes, and say so, or the target looks impossible when it is already met.

## How we measure

A Lighthouse-mobile emulation driven through Chrome DevTools Protocol, because
`lighthouse` is not installed here and `npx` cannot finish on this box:

- viewport 412×823, DPR 1.75, mobile + touch
- CPU throttle 4×
- network: 150 ms RTT, 204 800 B/s down, 84 375 B/s up (Lighthouse "Slow 4G")
- cache disabled per context
- one warm-up load (image encoder cold), then **3 runs, median**
- counters: `largest-contentful-paint` element + time, `layout-shift` sum and
  sources, resource `transferSize` split by initiator type

Harness: `/tmp/opencode/perf.mjs <base> <runs> <label>` → `/tmp/opencode/perf-<label>.json`.

## The host we measure on

1 vCPU, 1.9 GB RAM, 5.9 GB swap, 38 GB disk at ~99 %. **Load average 6.0.**
Builds and browser sessions are killed when the harness restarts. A 3-run
median swings ±1 s. Any claim needs the spread stated; a single run means
nothing.

Consequences that shape the workflow:
- Never trust one run; never compare runs taken under different load.
- Treat Vercel production as the source of truth once a change is merged.
- A build can take 2–4 minutes and may be killed: run it detached
  (`setsid nohup ... &`) and check for `BUILD_ID` before serving.

## Where it stands

| Milestone | LCP | CLS | JS |
|---|---|---|---|
| Baseline (before PR #102) | 4.32 s | 0.108 worst | 306 KB |
| After #102 (live) | **3.07 s** | **0.000** | **275 KB** |

`CLS` and `JS` targets are met. `LCP` is 0.57 s short.

### What is already fixed (do not redo)

- Hero is served as **AVIF**, 640w ≈ 46–73 KB (was 277 KB PNG). `sharp` is a
  dependency; `next.config.ts` declares `formats: ["image/avif","image/webp"]`.
- Arabic face is not preloaded (`preload: false`); one font preload remains
  (Instrument Sans).
- `motion` / framer-motion is gone; the scroll bar is a scroll listener + rAF.

### The remaining lever, in order

1. **GSAP (144 KB chunk) + Lenis (148 KB chunk) on the critical path.** Both
   only drive scroll behaviour. Deferring them is ~60 KB gzip of the initial
   load. The blocker: `AnimatedText` hides its words in a `useLayoutEffect`
   that runs `gsap.fromTo(... yPercent 115 → 0)`. Move that initial mask to
   CSS (`translateY(115%)` + a `data-ready` attribute), so the words are hidden
   before paint without GSAP, then animate when it arrives.
2. Hero AVIF at `quality={60}`: ~73 → ~55 KB.
3. Convert the seven below-the-fold sections to server components — the real
   fix, and a large one. Only if 1 and 2 fall short.

## Vocabulary

- **brief** — the checkpoint artefact: before/after numbers, the diff, the
  production measurement, and a link to the PR. Not a wall of logs.
- **production run** — three measurements against
  `https://my-portfolio-seven-chi-94.vercel.app` after a Vercel deploy, median.
- **regression** — any target metric worse than the previous accepted value, or
  any visual/behavioural change not sanctioned by the "preserve" list.
