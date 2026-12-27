/**
 * The one typed source of truth for the portfolio's non-translatable content.
 *
 * The UI reads these arrays (skills, projects, experience, education) and the
 * CV generator reads the same arrays, so a new project or a changed stack
 * appears on the site and in the PDF at the same time. Translatable copy stays
 * in `src/i18n/locales/<locale>/common.json`; the two halves are joined by the
 * keys defined in `src/content/cv.ts`.
 */

export type CvLocale = "en" | "fr";

export interface SkillGroup {
  /** Matches the `skills.<id>` / `skills.evidence.<id>` translation keys. */
  id: "frontend" | "backend" | "databases" | "devops" | "ai" | "testing";
  icon: "window" | "server" | "database" | "infinity" | "cpu" | "shield";
  tags: readonly string[];
}

export interface ProjectEntry {
  /** Matches the `proj.<slug>.*` translation keys. */
  slug: string;
  tags: readonly string[];
  link?: string;
  source?: string;
  screenshot: string;
  /** Looping GIF preview; the screenshot above stays the reduced-motion fallback. */
  preview: string;
}

export interface JobEntry {
  /** Matches the `exp.<id>.*` translation keys. */
  id: "job1" | "job2";
  company: string;
  tech: readonly string[];
}

export interface EducationEntry {
  /** Matches the `edu.*` translation keys. */
  id: "edu";
  school: string;
  date: string;
}

export const siteUrl = "https://my-portfolio-seven-chi-94.vercel.app";

export const contact = {
  email: "amx72001@gmail.com",
  phone: "+21627865121",
  phoneDisplay: "+216 27 865 121",
  github: "https://github.com/AmineMabrouk17",
  githubLabel: "github.com/AmineMabrouk17",
  linkedin: "https://www.linkedin.com/in/amine-mabrouk",
  linkedinLabel: "linkedin.com/in/amine-mabrouk",
  siteLabel: "aminemabrouk.vercel.app",
} as const;

export const skillGroups: readonly SkillGroup[] = [
  {
    id: "frontend",
    icon: "window",
    tags: ["Angular", "Next.js", "React", "TypeScript", "Tailwind CSS", "HeroUI"],
  },
  {
    id: "backend",
    icon: "server",
    tags: [
      "Rust",
      "Tokio",
      "Python",
      "Laravel",
      "Node.js",
      "REST APIs",
      "Better Auth",
      "Telegram Bot API",
    ],
  },
  {
    id: "databases",
    icon: "database",
    tags: [
      "PostgreSQL",
      "Supabase",
      "Cloudflare D1",
      "Upstash Redis",
      "MySQL",
      "SQLite",
    ],
  },
  {
    id: "devops",
    icon: "infinity",
    tags: [
      "Cloudflare Workers",
      "Docker",
      "GitHub Actions",
      "systemd",
      "pnpm",
      "Turborepo",
    ],
  },
  {
    id: "ai",
    icon: "cpu",
    tags: ["Gemini", "OpenRouter", "NVIDIA NIM", "Zod"],
  },
  {
    id: "testing",
    icon: "shield",
    tags: ["pytest", "Vitest", "Playwright", "ESLint", "Pyright"],
  },
];

/** Ordered as the portfolio presents them: the card order is the CV order. */
export const projects: readonly ProjectEntry[] = [
  {
    slug: "crypto",
    tags: [
      "Next.js",
      "TypeScript",
      "Binance WebSocket",
      "Yahoo Finance",
      "SWR",
      "Gemini API",
      "Groq",
      "Turborepo",
    ],
    link: "https://crypto-stocks-web-taupe.vercel.app",
    source: "https://github.com/AmineMabrouk17/crypto-stocks",
    screenshot: "/projects/crypto-stocks/hero-dashboard.webp",
    preview: "/projects/crypto-stocks/hero-dashboard.gif",
  },
  {
    slug: "castcue",
    tags: [
      "Next.js",
      "React 19",
      "TypeScript",
      "Cloudflare Workers",
      "Cloudflare D1",
      "Better Auth",
      "HeroUI",
    ],
    link: "https://cast-cue.cast-cue.workers.dev",
    source: "https://github.com/AmineMabrouk17/Cast-Cue",
    screenshot: "/projects/castncue.webp",
    preview: "/projects/castcue.gif",
  },
  {
    slug: "gamestore",
    tags: [
      "Next.js",
      "React 19",
      "TypeScript",
      "Cloudflare Workers",
      "Cloudflare D1",
      "next-intl",
      "Tailwind CSS",
      "Framer Motion",
    ],
    link: "https://gamestore-tn.cast-cue.workers.dev",
    source: "https://github.com/AmineMabrouk17/GameStore-TN",
    screenshot: "/projects/gamestore.webp",
    preview: "/projects/gamestore.gif",
  },
  {
    slug: "budgetiq",
    tags: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "Gemini AI",
      "Tailwind CSS",
      "DaisyUI",
      "Recharts",
    ],
    link: "https://budget-iq-smoky.vercel.app",
    source: "https://github.com/AmineMabrouk17/BudgetIQ",
    screenshot: "/projects/budgetiq.webp",
    preview: "/projects/budgetiq.gif",
  },
  {
    slug: "folia",
    tags: [
      "TanStack Start",
      "React 19",
      "TypeScript",
      "Cloudflare Workers",
      "Cloudflare D1",
      "Drizzle ORM",
      "Cloudflare R2",
      "Better Auth",
    ],
    link: "https://folia.cast-cue.workers.dev",
    screenshot: "/projects/folia.webp",
    preview: "/projects/folia.gif",
  },
  {
    slug: "smartpaste",
    tags: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Row-Level Security",
      "react-markdown",
    ],
    link: "https://smart-paste-notebook.vercel.app",
    screenshot: "/projects/smart-paste.webp",
    preview: "/projects/smart-paste.gif",
  },
];

/**
 * The CV ships a four-project shortlist, in this order. The site keeps every
 * card; this list only decides what the PDF prints, so the portfolio can grow
 * without the resume turning into a second page.
 */
export const cvProjectSlugs: readonly string[] = [
  "crypto",
  "castcue",
  "budgetiq",
  "smartpaste",
];

export const cvProjects: readonly ProjectEntry[] = cvProjectSlugs
  .map((slug) => projects.find((project) => project.slug === slug))
  .filter((project): project is ProjectEntry => Boolean(project));

export const jobs: readonly JobEntry[] = [
  {
    id: "job1",
    company: "Infraway",
    tech: ["Angular", "Laravel", "PHP", "TypeScript", "REST APIs", "Git"],
  },
  {
    id: "job2",
    company: "Infraway",
    tech: ["Python", "Flask", "MySQL", "Grafana", "REST APIs"],
  },
];

export const education: readonly EducationEntry[] = [
  { id: "edu", school: "Faculty of Sciences of Bizerte", date: "2020 – 2025" },
];

/** The CV ships in the two languages the task asks for; Arabic stays web-only. */
export const cvLocales: readonly CvLocale[] = ["en", "fr"];
