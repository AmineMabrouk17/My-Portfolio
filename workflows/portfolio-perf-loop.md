# Workflow: portfolio performance loop

Reach and hold three numbers on the portfolio's production site, by making
measured changes and merging them, one at a time.

## Targets

| Metric | Target |
|---|---|
| LCP (mobile) | ≤ 2 500 ms |
| CLS | ≤ 0.10 |
| Initial JS transferred | ≤ 500 KB |

All three, on **three consecutive production runs**, median of each.

## Trigger

Manual, on request (`/perf` or "run the perf loop"). No schedule: this is not a
recurring chore, it is a project with a finish line. Re-arm it when a later
change is suspected of regressing LCP, CLS or bundle weight.

## Preconditions

- Repo `/root/My-Portfolio`, on `main`, clean tree.
- `node_modules` present (`pnpm install --frozen-lockfile` if not).
- Harness at `/tmp/opencode/perf.mjs` (see "Measurement" below). If missing,
  recreate it from this spec before measuring anything.

## Measurement

Run against a **production build**, never `next dev`:

```bash
# local production build
setsid nohup env NODE_OPTIONS=--max-old-space-size=1300 pnpm build \
  > /tmp/opencode/build.log 2>&1 < /dev/null &
# wait for .next/BUILD_ID, then
pnpm exec next start --port 3220 &
# then, 3 runs, median, Lighthouse-mobile emulation
node /tmp/opencode/perf.mjs http://127.0.0.1:3220 3 <label>
# production
node /tmp/opencode/perf.mjs https://my-portfolio-seven-chi-94.vercel.app 3 prod-<label>
```

The harness emulates Lighthouse mobile exactly: 412×823 @1.75, 4× CPU,
150 ms RTT / 204 800 B/s down / 84 375 B/s up, cache disabled, one warm-up load
then 3 measured runs. It reports LCP + element, CLS + shift sources, JS/CSS/
image/HTML transfer sizes, long tasks.

Rules:
- Never report a single run. Never compare runs taken at different host load.
- State the spread when it is wider than ±200 ms.
- Production is the source of truth after a merge; the local build is for
  fast iteration only.

## The loop

```
1  measure          production + local prod build, 3 runs each
2  diagnose         find the largest single contributor to the failing metric
3  implement        one change, smallest that can move that contributor
4  build            pnpm build (detached); confirm .next/BUILD_ID exists
5  verify local     lint, tsc, harness on the local prod build, plus a
                    screenshot at 1280 and 412 for visual sanity
6  decide           if the metric did not improve: revert and go to 2 with the
                    next contributor. Do not stack unverified changes.
7  ship             commit (Conventional Commits), push branch, open PR with a
                    brief, wait for the Vercel check, squash-merge
8  verify prod      3 production runs; if any target regressed vs the previous
                    accepted value, revert the merge immediately
9  repeat           until all three targets pass on three consecutive runs
```

## Guardrails (non-negotiable)

- **Preserve** the design: palette, type, spacing, hero composition, section
  order, EN/FR/AR, RTL, reduced-motion behaviour, keyboard access, all
  animations' *observable outcome*.
- **Allowed:** same-outcome rewrites — moving an initial state from JS into CSS,
  lazy-loading a library, image quality down to 60 — as long as the visible
  result is identical (decided 2026-12-02).
- **Do not** remove features, lazy-load content that must be in the first
  paint, or change `next.config` image quality below 60.
- **Do not** weaken the measurement: no cache warming beyond the single
  warm-up, no throttling changes, no `--preset=desktop`.
- **Do not** add a dependency unless it removes more bytes than it adds.
- One change per iteration. If a build is killed by the host, retry detached;
  do not conclude anything from a killed build.

## Checkpoint and brief

The loop merges on green **without waiting** — decided 2026-12-02. It squashes to
`main`, then verifies production within 3 minutes and reverts the merge if any
target regressed. The brief is written to the PR body and quoted in the final
message:

```
Perf iteration <n> — <one-line change>
local:   LCP <x> ms (was <y>), CLS <a>, JS <b> KB (was <c>)
prod:    <filled after merge>
diff:    <files, +/– lines>
risk:    <what could visually change>
link:    <PR url>
```

If two iterations in a row fail to move the failing metric, stop and report the
diagnosis instead of merging more.

## Merge

Squash-merge to `main` (repo convention; Vercel deploys `main` automatically),
delete the branch. A merge is a deploy: verify production within 3 minutes and
revert with `git revert <sha>` if a target regressed.

## Definition of done

- Production, median of 3 runs (5 when the spread exceeds 400 ms): LCP ≤
  2 500 ms, CLS ≤ 0.10, JS ≤ 500 KB.
- `pnpm build` green, `tsc` clean, `eslint` 0 errors.
- Visual check at 1280 and 412 shows the page unchanged in composition.
- `DECISIONS.md` carries an entry for each structural choice (dependency
  added/removed, rendering strategy, font loading).

## Endgame

If deferring GSAP and Lenis lands within 250 ms of the LCP target, attempt the
large lever — the seven below-the-fold sections as server components. Beyond
that gap, stop and report instead (decided 2026-12-02).

## Known state at time of writing

LCP 3.07 s · CLS 0.000 · JS 275 KB on production (`87d48f7`).
Next lever: defer GSAP + Lenis from the critical path (see `NOTES.md`).
