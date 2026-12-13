# Decisions

## 2026-12-13 — RakT3adiBot leaves the portfolio; BudgetIQ gains its cost outcome

**Decision:** Delete the RakT3adiBot card from `src/content/site.ts` and its `proj.rakt3adi` copy from all three locales, then scrub every remaining mention: hero headline and project count (7 → 6), About sub/bio/marquee, skills evidence, hero strip, `PRODUCT.md`, `motion-lab/`, and the now-unused screenshot. The About bio opens on Cast n Cue and BudgetIQ; BudgetIQ copy now says fallback routing cuts API costs by 40% and transactions are categorized in real time.

**Why:** With the card gone, a bio and marquee that still led with the bot sold a project a visitor could not open, and the hero count was wrong. The BudgetIQ clause replaces a stack note with a business outcome.

**Alternative considered:** Keeping the prose and deleting only the card — the portfolio would keep advertising a product it no longer shows. Past entries above stay as written; they record what was true when they were made.

## 2026-11-23 — Lumina card replaced by GameStore TN

**Decision:** Drop the Lumina project card and put GameStore TN in its slot.

**Why:** Lumina's production demo (`ecommerce-website-puce-beta.vercel.app`) returns HTTP 500 on every dynamic route, so the card advertised work a visitor cannot open. GameStore TN is live, source-public, and keeps an ecommerce-style project on the site while showing the Arabic/RTL work.

**Alternative considered:** Waiting for a redeploy of Lumina, or promoting MustacharAI instead. MustacharAI's demo opens with no AI provider connected and an empty chat pane, so it reads worse as a card than a populated marketplace.

## 2026-11-23 — Hero portrait becomes a head-only 3D-style cutout

**Decision:** The wordmark hero shows a head-and-neck floating cutout (820×1150, transparent PNG, cropped from Amine's photo to the alpha bounding box) instead of the shoulders-and-suit photo, and the portrait box is sized around the head rather than the old 691×569 frame.

**Why:** The suit cutout read as a LinkedIn headshot and fought the oversized "AMINE" wordmark it sits on. Removing the shoulders and letting the CSS bottom fade eat the neck makes the head emerge from the dark background, and cutting to the head means the head itself gets bigger at the same box height.

**Alternative considered:** Keeping the shoulders and just cropping tighter — the blazer still cuts across the letters, and the bottom fade masks a chest instead of a neck.

## 2026-11-23 — Motion moves to state changes, not more entrances

**Decision:** New motion on the site targets state changes (press, disclosures, appearing panels) and each recipe animates the `scale`/`translate` properties or `transform` deliberately chosen per element, with `--ease-out` centralized in `:root` and mirrored from `src/lib/ease.ts`.

**Why:** Three entrance systems already run (GSAP ScrollReveal, AnimatedText word masks, CSS view-timelines), so adding more entrances would over-animate the page. The gaps were all single-frame teleports. Press feedback is declared on `:active` only so it cannot overwrite the hover transitions each element already has, and `scale`/`translate` are used where a utility class already owns `transform`, so the two never fight.

**Alternative considered:** A global `transition: transform` on every `a`/`button` — it would have replaced `transition-colors` utilities and killed every hover colour ease on the site.

## 2026-11-23 — Bridge the remaining teleports with `@starting-style`

**Decision:** Text swaps and returning panels get their entrance from `@starting-style` plus a keyed remount (`SwapLabel`), and lazy screenshots fade in over their existing scrim once decoded, gated on the prepaint `html.js` class.

**Why:** `@starting-style` needs no presence state or timers for a mount-only entrance, and a `key` on the label span is enough to make React throw the old text away and animate the new one. The screenshots are `loading="lazy"`, so the decode can land before React attaches `onLoad`; a mount check on `img.complete` covers the cached case and keeps six images from popping inside already-revealed cards.

**Alternative considered:** Switching the cards to `next/image` with a blur placeholder — the right long-term fix and it clears the `no-img-element` warning, but it changes image sizing and LCP behaviour, so it stays a separate change.

## 2026-11-23 — RakT3adiBot card leads with the AI and vision work

**Decision:** The RakT3adiBot card now describes the natural-language layer (allowlisted actions, confirmation gate, Gemini with NVIDIA fallback) and photo/PDF reading, and every mention of its test count moved from 85 to 130 (hero bio, marquee, project strip, card result, `PRODUCT.md`). The card's tags gain Gemini API and PyMuPDF, and the skills AI row lists RakT3adiBot.

**Why:** The bot repo shipped `feat/ai-natural-language` and the vision work after the copy was written, so the card advertised the 2/3 counter and left its two strongest features invisible. `pytest` in that repo collects and passes 130 tests, which makes the number safe to quote.

**Alternative considered:** Bumping only the test count — cheap, but keeps the card describing a bot that no longer matches the repo.

## 2026-11-26 — Technical toolkit rebuilt around what the repos prove

**Decision:** The skills section moves from five cards to six (grid `lg:grid-cols-3`), gains a Rust/axum backend row, renames "AI / Other" to "AI engineering", moves Cloudflare Workers/D1 out of DevOps (D1 now lives only under Data), adds Platform, AI, and Testing cards, and replaces every evidence line with an artifact instead of a tag echo. `Stripe` is removed because no repo in `~/` contains Stripe code, and `JavaScript`/`Flask`/`Git` are dropped as redundant or Internship-only.

**Why:** The repos carry signals the section never showed — `crypto-stocks` is a nine-crate Rust workspace gated on `cargo clippy -D warnings`, `Cast-Cue` runs OpenNext + Better Auth on D1, `BudgetIQ` has a Gemini→OpenRouter fallback with Upstash rate limiting, and six repos carry required CI. Meanwhile the old evidence rows repeated their own tags, which contradicts the `PRODUCT.md` principle that depth is the proof. Six cards in a four-column grid leave a ragged 4+2 row, so the grid moves to three.

**Alternative considered:** Keeping five cards and only rewriting tags — no layout churn, but it forces Rust, auth, rate limiting, and testing into cards they do not belong to, which is the category error the change exists to fix.

## 2026-11-27 — Motion prototypes are deterministic HTML scenes, captured to MP4

**Decision:** The five motion candidates live in `.motion-lab/` as standalone HTML scenes sharing `lab.css` and a `lib.js` clock, rendered by seeking `window.__seek(ms)` in headless Chromium and encoded with ffmpeg to 1280×720 MP4/GIF. The folder is gitignored; only the chosen prototype is ported into `src/components` as a real change.

**Why:** Five candidates have to be judged on the same footing, at frame-exact quality, without adding experimental code to the app or depending on a screen recorder's jitter. A pure function of `t` gives identical frames on every capture, so a re-render after a tweak is comparable. The machine has no GPU, so a CSS/DOM approach also keeps the prototypes portable to the site's existing stack (GSAP/motion, no WebGL).

**Alternative considered:** Recording the dev server with Playwright video — fewer files, but the capture inherits real-time jank and the review frames differ between runs; and building all five as Next routes would put discarded experiments on the production surface.

## 2026-11-27 — All five motion studies ship, each on its own surface

**Decision:** The five prototypes are implemented in the site rather than one: ignition on the wordmark (clip-path wipe + ember filament + sparks), bench assembly on the project cards (frame draw, screenshot wipe, staggered blocks), a measured header rule on Projects, a pointer light per card, and a fixed bench index rail (`SectionRail`) that tracks scroll and the active section.

**Why:** Each one answers a different question — arrival, component construction, section signature, pointer feedback, and continuity — so they do not compete for the same moment. Every animation starts from a visible composed state (`animation: both` with an explicit `from`), so a browser that cannot run the motion still shows the page, and `prefers-reduced-motion` resolves each to its composed frame.

**Alternative considered:** Shipping only the hero ignition — the strongest single moment, but it leaves the case-study cards and the section rhythm with the generic fade-up they already had.

## 2026-11-27 — Three of the five motion studies ship (supersedes the entry above)

**Decision:** Only ignition (hero), pointer light (project cards) and the bench index (`SectionRail`) ship. Bench assembly and the measured header were removed, along with `public/motion-lab/`, so the site does not serve the prototypes.

**Why:** Bench assembly competed with the pointer light on the same surface, and the measured rule read as a smudge at the site's hairline weights — neither carried its weight. The rail's active section is now computed from geometry on each scroll frame instead of an `IntersectionObserver` on a captured element: `Experience` swaps a static section for an animated one after mount, so the observed node was detached and `03` could never light up.

**Alternative considered:** Keeping all five and letting the reviewer drop them later — the two rejected pieces would have shipped noise on the two surfaces that already have the strongest content.

## 2026-11-27 — Second motion set: timeline, curtain, contact wave, slit marquee

**Decision:** Ship studies 06, 08, 09 and 10 — the Experience rail draws with scroll progress, the Projects header parts behind two curtain halves, the Contact panel takes a rising wash and a drawn frame, and the loop band is read once by a slit. Study 07 (skill lattice) is dropped.

**Why:** Each one lands on a surface that had no motion of its own, and each is gated by a trigger it already owns (`ScrollReveal`, an `IntersectionObserver`, or scroll geometry), so nothing depends on a new global system. The lattice repeated what the skills grid already says and its warm cell read as an unexplained hover state.

**Alternative considered:** Porting 07 as well for symmetry — symmetry is not a reason, and a highlight that never resolves to a real state teaches the visitor nothing.

## 2026-11-29 — Smart-Paste Notebook joins the project bench

**Decision:** Add Smart-Paste Notebook as the seventh project card, appended after the Telegram bots, with its live demo and GitHub source links, eight stack tags, and a 1200×800 WebP captured from the app's quiet demo mode. The hero CTA, About sub-line, and Projects sub-line move from six to seven, and the project is added to `PRODUCT.md` evidence.

**Why:** It is a shipped, publicly reachable product with a distinct interaction model (global paste detection into Markdown, sandboxed HTML, and private images), so it earns a full Problem → Solution → Result card rather than a skills mention. The screenshot was taken at the card's exact 3:2 ratio from `?demo=1&quiet=1` so the product UI fills the frame without cropping, matching the 1200×800 convention while keeping the card image at 47 KB.

## 2026-11-29 — Smart-Paste source link withheld while the repo is private

**Decision:** The Smart-Paste Notebook card exposes only its live demo, not a Source Code action. The GitHub repository stays private; the card can gain the source link once the repo is public.

**Why:** An anonymous request to `github.com/AmineMabrouk17/Smart-Paste-Notebook` returns 404, so a Source Code button would ship a dead link on a page whose argument is working proof. The live demo is public and carries the product evidence, so it is the honest action to show.

**Alternative considered:** Making the repository public to keep both actions — the repo contains no secrets, but changing a project's visibility is the owner's call, not a portfolio edit.

## 2026-11-30 — Contact copy states openness to full-time remote roles

**Decision:** The Contact panel copy becomes "Open to full-time remote roles and freelance collaborations.", with the French and Arabic locales rewritten to match rather than left saying the opposite.

**Why:** The previous line explicitly ruled out full-time roles while still asking to be contacted, which is exactly what a recruiter in France or Germany screens on. Being open to remote full-time costs nothing and widens the filter instead of narrowing it. Translating the new line too matters because a French or Arabic-reading recruiter never sees the English string.

**Alternative considered:** Editing the English string only — it would leave `/fr` and `/ar` telling the same recruiter the opposite of the English page.

## 2026-11-30 — Hero and footer badges carry the remote full-time signal

**Decision:** The hero status chip, the hero tag line, and the footer availability line all read "Open to remote full-time & freelance" (FR: "Ouvert au télétravail à temps plein et au freelance"; AR: "متاح للدوام الكامل عن بُعد والعمل الحر"), so every availability surface matches the Contact copy.

**Why:** A recruiter reads the top of the page first. Leaving "Freelance" / "Available for freelance projects" up there while Contact offered full-time meant the page filtered itself out before the sentence that mattered was reached. `PRODUCT.md` had encoded "freelance-only, no open-job-search signals" as a hard constraint, so that stance was rewritten with the copy instead of left to contradict it.

**Alternative considered:** Changing only the footer, treating the hero chip as a visual ornament — the chip is the first availability claim on the page, which is exactly the one a skimming recruiter registers.

## 2026-12-01 — The wordmark keeps Latin letter order in Arabic

**Decision:** `.letters` in `wordmark-hero.module.css` sets `direction: ltr; unicode-bidi: isolate;` so `AMINE` renders in Latin order under `<html dir="rtl">`; the rest of the page stays RTL.

**Why:** The largest type on the page is a Latin proper name. Inheriting RTL from the document laid the letters out right-to-left and Arabic readers were shown the owner's name backwards (`ENIMA`), with the flex row also wrapping to a taller box.

**Alternative considered:** Putting the direction on the inline span in `WordmarkHero.tsx` — the same visual result, but the rule belongs with the layout that depends on it, and the CSS module is where `.letters` already owns its animation and clipping.

## 2026-12-01 — The hero reserves the floating nav band

**Decision:** A `--nav-clear: 5.25rem` custom property on `.hero` (the fixed pill is 24px down and 52px tall) drives the meta line, the wordmark and the portrait at `min-width: 50rem`, so the identity line starts below the pill instead of behind it.

**Why:** At 1024+ the meta line rendered at y 22–41 inside the nav band (24–76): the owner's name and role were partly visible either side of the pill and the availability claim — the sentence `DECISIONS.md` says a skimming recruiter reads first — was the hidden part.

**Alternative considered:** Dropping the meta line at `lg` and carrying only the status chip in the hero foot; that loses the role and location from the first screen, which is the other half of the same first impression.

## 2026-12-01 — Form focus is a ring, not only a border hue

**Decision:** Contact inputs drop `outline-none` and add a `focus-visible` 2px ember outline at a 2px offset, keeping the documented border-colour and fill change for pointer focus. `DESIGN.md`'s Inputs rule now records the keyboard ring.

**Why:** Focus signalled by border hue alone fails keyboard users who look away and colour-blind users who cannot separate Field Border from Kiln Ember. Every link and button on the page already carries a 2px ember ring; the one form the site converts with was the exception.

**Alternative considered:** Leaving `DESIGN.md` untouched and shipping the ring anyway — that would have made the design authority wrong about the code, which is worse than a one-line doc edit.

## 2026-12-01 — Touch sees project plates at full colour

**Decision:** A `@media (hover: none)` rule in `globals.css` clears the 25% ink scrim and the 0.85 saturation on project screenshots; pointer devices keep the hover/focus reveal.

**Why:** The scrim only cleared on `group-hover` / `group-focus-within`, neither of which exists on a phone, so all seven plates stayed dimmed on the exact surface where `PRODUCT.md` wants a visitor to reach a live URL fastest.

**Alternative considered:** Dropping the scrim entirely and colour-grading the screenshots — that abandons the `DESIGN.md` project-plate recipe on desktop and touches seven images.

## 2026-12-01 — The mobile menu is an opaque panel

**Decision:** The mobile menu's fill moves out of the `max-lg:bg-[rgba(23,18,19,0.98)]` utility into the `.nav-menu` rule as an opaque `--color-surface` fill on a `--color-border-2` hairline.

**Why:** The panel declared 98% opacity but the portrait and the wordmark read through it in both English and Arabic captures, and its edge was hard to find. An opaque surface is what `DESIGN.md` describes for the panel and cannot be lost to utility ordering.

**Alternative considered:** Chasing the compositing cause inside the parent's `backdrop-blur` — the opaque fill removes the dependence on how the browser composites a child over a filtered backdrop.

## 2026-12-01 — The tablet hero caps the portrait to keep the CTAs above the fold

**Decision:** Between 48rem and 49.99rem the portrait is capped at `min(74vw, 19rem)`, which pulls the hero foot — and both CTAs — back above `100svh` at 768×1024.

**Why:** At 768×1024 the stacked hero ran ~1100px tall, so "Discuss your project" and "See all 7 live projects" were cut in half by the fold and the primary action read as broken until the visitor scrolled.

**Alternative considered:** Switching the composed desktop layout on at 768px — it fixes the fold too, but it also puts the small desktop-sized portrait on tablet portrait, which is the composition the stacked layout exists to avoid.

## 2026-12-02 — A grid track that holds a marquee is pinned to `minmax(0, 1fr)`

**Decision:** The About grid declares `grid-cols-[minmax(0,1fr)]` at mobile and every cell carries `min-w-0`; `ScrollReveal` observes at `threshold: 0` instead of `0.12`.

**Why:** The marquee row is `w-max` by design (it must be wider than the viewport to loop). In a default `auto`/`1fr` track it sized the whole column to 11 214 px at 375 and 15 861 px at 1023, which stretched the sibling paragraph cell to the same width. The reveal observer never reached 12% of an 11k-px box, so the About bio and the proof strip stayed at `opacity: 0` on every phone and tablet. `minmax(0,1fr)` stops the track from being sized by content; a zero threshold stops one wide child from starving every reveal.

**Alternative considered:** Raising the threshold tolerance or observing the parent — both leave the track 11k px wide and the text unreadably unwrapped; the track was the bug, not the observer alone.

## 2026-12-02 — The hero composition centres physically, not logically

**Decision:** The desktop portrait is positioned with `left: 50%; translate: -50%`, and the mobile `margin-inline` centring calcs are gone in favour of the grid area's `justify-self: center`.

**Why:** `inset-inline-start: 50%` resolves to `right: 50%` under `dir="rtl"`, so in Arabic the portrait landed at x 264 while the wordmark's centre was 640 — it sat on the "A" instead of between the "M" and the "I", and the right half of the composition went empty. The wordmark itself is centred physically, so the layers it composes with must be too.

**Alternative considered:** Keeping logical properties and flipping the translate with a `[dir="rtl"]` override; that leaves two rules to disagree about the same composition, and the portrait is a physical cut-out, not text.

## 2026-12-02 — The static ticker stays one row where it is pinned

**Decision:** Under `prefers-reduced-motion` the ticker track keeps `flex-wrap: nowrap` above 50rem; the stacked hero below that breakpoint still wraps, because the strip is in flow there.

**Why:** The reduced-motion rule wrapped the strip onto a second row, which grew it from 42 px to 82 px while it is absolutely pinned to the section's foot: it covered the bottom 26 px of both hero CTAs and a hit test at the button's lower edge returned the ticker. Users who ask for less motion should not lose part of the primary action.

**Alternative considered:** Moving the foot up by a hard-coded 40 px — it would drift as soon as the strip's content changed; the strip simply has one row at that size.

## 2026-12-02 — The phone hero invites before it proves

**Decision:** Below 30rem the hero grid puts the foot — both actions — directly under the portrait and ahead of the two label columns; the actions themselves lead the foot. DOM order is untouched.

**Why:** At 375×812 the primary action sat at y 1036, 224 px below the fold: a phone visitor saw a name and a face and had to scroll a full screen to be invited. Reordering the grid rows, rather than shrinking the portrait or deleting the proof, puts the action at y 635 and keeps the summary, the three live builds and the stack columns below it.

**Alternative considered:** Hiding the two aria-hidden label columns and capping the portrait — it only recovers ~200 px, deletes the range claim the columns carry, and still leaves the fold dependent on one exact viewport height.

## 2026-12-02 — Arabic labels carry no letter-spacing

**Decision:** Under `dir="rtl"` every tracked register and the mono family resolve to `letter-spacing: normal`; the Latin wordmark and the "A M" mark keep theirs via `.keep-tracking`.

**Why:** Arabic is a joined script, and CSS tracking pulls the joins apart. The site was applying 0.12–0.18em to every mono eyebrow, meta line, chip and ticker item, so the locale the product calls first-class read as disconnected letters on every screen.

**Alternative considered:** Hand-clearing tracking per component — a dozen places to forget; the RTL rule covers the registers and leaves the Latin marks an explicit opt-out.

## 2026-12-02 — The CV is generated from the site's content, not stored as a file

**Decision:** The CV is built at request-build time by `buildCvDocument(locale)` from the same locale dictionaries and the same `src/content/site.ts` catalogs that render the site, then rendered to PDF by `src/lib/cv/pdf.ts`. It is served from a statically generated `/api/cv/[locale]` route with filenames `Amine_Mabrouk_CV_EN.pdf` / `Amine_Mabrouk_CV_FR.pdf`.

**Why:** A checked-in PDF drifts from the site on the first content edit, and the brief requires an edit to a content entry to change the CV. Keeping one typed catalog plus the existing i18n JSON as the only inputs means a project, job or skill cannot appear in one place and not the other; a font-free, single-column A4 layout keeps the text selectable and ATS-friendly.

**Alternative considered:** Committing two PDFs and regenerating them by hand — no test can prove they match the site, and the French file quietly rots. `@react-pdf/renderer` was also considered; `pdf-lib` avoids a second React renderer in the server bundle and keeps the dependency to one package.

## 2026-12-02 — CV-only labels live in the `cv` namespace

**Decision:** The translated strings only the CV needs (section headings, prepared/error states) live under a new additive `cv` key in each locale dictionary; Arabic gets the UI strings but no PDF.

**Why:** The site's headings are decorative ("03 / EXPERIENCE"), while an ATS CV needs "Experience". Reusing them would put the numbering in the PDF; adding a new top-level key touches no existing translation.

**Alternative considered:** A separate `cv.json` per locale — it splits one content source into two files and makes missing-key fallback harder to reason about.

## 2026-12-02 — Missing translations fall back to English and warn

**Decision:** `buildCvDocument` resolves each key against the requested locale, then English, and reports a warning through `onMissing` (default `console.warn`) instead of throwing. Because the route is prerendered, the warnings surface during `next build`.

**Why:** A half-translated locale should still produce a usable CV. Throwing would turn a missing string into a 500 on the download button.

## 2026-12-02 — Content arrays are extracted into `src/content/site.ts`

**Decision:** The skill groups, project catalog, jobs and contact details moved out of `Skills.tsx`, `Projects.tsx`, `Experience.tsx`, `Contact.tsx` and `Footer.tsx` into one typed module; the components project those catalogs into their existing shapes.

**Why:** The CV needs the stack tags, links and companies that were only in JSX. Duplicating them would create a second source that silently diverges.

## 2026-12-02 — Tests run on Vitest with persisted content seams

**Decision:** `vitest` runs the generator tests; `buildCvDocument` accepts injected dictionaries and an `onMissing` callback, and tests extract text from the real PDF with `unpdf`.

**Why:** The brief asks for both a data-change test and output tests in two locales. Parsing the actual PDF proves the accents and selectable text survive the renderer, not just the document model.

**Alternative considered:** Asserting on raw PDF bytes — pdf-lib output is not stable enough for string matching, and it would not catch an encoding regression.

## 2026-12-02 — One typed content layer feeds both the site and the CV

**Decision:** Non-translatable content (skill groups, project slugs/tags/links/screenshots, jobs, contact details, site URL) lives in `src/content/site.ts`; every section imports it, and the CV generator reads the same arrays plus the locale dictionaries.

**Why:** The CV has to change whenever the site content changes, so a second copy of the project list or stack tags would drift on the first edit. Translating copy stays in `src/i18n/locales/*/common.json`, where the UI already reads it.

**Alternative considered:** Generating the CV from the rendered DOM — the CV needs fields the UI hides (language levels, a plain ATS heading per section), and scraping would bind the PDF to markup changes.

## 2026-12-02 — CV PDFs render with pdf-lib, not a browser engine

**Decision:** `src/lib/cv/pdf.ts` lays out a single-column A4 document with `pdf-lib` and the standard Helvetica faces; the route returns the rendered bytes.

**Why:** It is one dependency, works in the Node runtime on Vercel, keeps text selectable and ATS-readable, and WinAnsi covers every French accent the dictionaries use. A headless-browser or React-reconciler renderer would add a heavier runtime and its own Next-compatibility risk for a one-page document we can measure ourselves.

## 2026-12-02 — CV routes are prerendered per locale

**Decision:** `/api/cv/[locale]` sets `dynamic = "force-static"` and exports `generateStaticParams()` for `en` and `fr`.

**Why:** The document depends only on build-time content, so prerendering removes PDF work from the request path and guarantees the file matches the deployed site. A content edit re-emits the PDF on the next deploy; the dev server still re-renders on change.

## 2026-12-02 — CV-only copy gets its own `cv` namespace

**Decision:** Section headings and language levels live under `cv.doc` in each locale dictionary; the button copy lives under `cv.*`.

**Why:** An ATS-friendly CV wants plain headings ("Experience", "Compétences"), not the site's numbered decorative ones ("03 / EXPERIENCE"). Keeping them separate avoids contorting the site's design copy while still using one dictionary per locale.

## 2026-12-02 — CV tests run in vitest and read the PDF with unpdf

**Decision:** `src/content/cv.test.ts` asserts the document model in both locales and extracts the rendered PDF text with `unpdf`, a dev-only dependency.

**Why:** The requirement is that the *generator output* contains the fields, not just the intermediate model; extracting real PDF text catches encoding and layout regressions (French accents included) that a model-only assertion would miss.

## 2026-12-03 — The CV is a one-page, four-project document

**Decision:** The PDF prints a four-project shortlist (`cvProjects` in `src/content/site.ts`: Crypto & Stocks, Cast n Cue, BudgetIQ, Smart-Paste) and must render on exactly one A4 page; the site keeps all seven projects.

**Why:** The CV is a resume, not a project archive: the two Telegram bots and GameStore TN leave the PDF while staying on the portfolio, and a second page reads as padding. The renderer retries at a denser scale (down to 0.9) if a longer French string overflows, and the test asserts one page.

**Alternative considered:** Trimming `projects` itself — that would delete cards the portfolio still shows and couple the resume's scope to the website's catalogue.

## 2026-12-03 — CV copy gets its own summary

**Decision:** `cv.doc.summary` carries a CV-specific profile that names only the shortlisted projects; the About bio stays on the site unchanged.

**Why:** The About bio opens on RakT3adiBot, one of the removed bots. Reusing it would advertise a project the CV no longer lists.

**Alternative considered:** Editing `about.bio` — that would rewrite the site's About section to serve the PDF.

## 2026-12-03 — The CV ships four projects on a single A4 page

**Decision:** The CV prints a fixed four-project shortlist (`cvProjectSlugs`: crypto, castcue, budgetiq, smartpaste) and must fit one A4 page; `renderCvPdf` retries at a denser scale, down to 0.9, instead of ever emitting a second page.

**Why:** A recruiter skims one page. The brief asked for four projects with the Telegram bots removed, so the site keeps all seven cards while the PDF reads a CV-only selection; dropping the skills evidence lines (one of which named RakT3adiBot) and adding a CV-specific `cv.doc.summary` keeps the same one-page promise in English and French.

**Alternative considered:** Filtering the `projects` array itself — that would delete the bots from the portfolio too, and the request scoped the cut to the CV.
