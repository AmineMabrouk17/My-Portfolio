import en from "@/i18n/locales/en/common.json";
import fr from "@/i18n/locales/fr/common.json";
import {
  contact,
  cvLocales,
  education,
  jobs,
  projects,
  skillGroups,
  type CvLocale,
} from "./site";

/**
 * Builds the CV's document model from the same dictionaries and the same
 * content arrays that render the site. Rendering (PDF) is a separate module so
 * the content → document step can be tested without a PDF engine.
 */
export interface CvEntry {
  title?: string;
  subtitle?: string;
  meta?: string;
  body?: string;
  bullets?: string[];
  tags?: string[];
  link?: string;
}

export interface CvSection {
  heading: string;
  entries: CvEntry[];
}

export interface CvDocument {
  locale: CvLocale;
  filename: string;
  name: string;
  role: string;
  contact: string[];
  summary: string;
  sections: CvSection[];
}

type Dictionary = typeof en;

const dictionaries: Record<CvLocale, unknown> = { en, fr };

export interface BuildCvOptions {
  /** Injection seam for tests: replace or damage a locale dictionary. */
  dictionaries?: Partial<Record<CvLocale, unknown>>;
  /** Injection seam for tests: observe fallbacks instead of writing stderr. */
  onMissing?: (info: { locale: CvLocale; key: string }) => void;
}

function getPath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, source);
}

const defaultOnMissing = ({ locale, key }: { locale: CvLocale; key: string }) => {
  console.warn(
    `[cv] Missing ${locale} translation "${key}" — falling back to English.`
  );
};

function makeReader(locale: CvLocale, options: BuildCvOptions) {
  const dicts: Record<CvLocale, unknown> = {
    en: options.dictionaries?.en ?? dictionaries.en,
    fr: options.dictionaries?.fr ?? dictionaries.fr,
  };
  const report = options.onMissing ?? defaultOnMissing;
  const warned = new Set<string>();

  const note = (key: string) => {
    if (warned.has(key)) return;
    warned.add(key);
    report({ locale, key });
  };

  const text = (key: string, fallback: string = ""): string => {
    const primary = getPath(dicts[locale], key);
    if (typeof primary === "string" && primary.trim()) return primary;
    const secondary = getPath(dicts.en, key);
    if (typeof secondary === "string" && secondary.trim()) {
      note(key);
      return secondary;
    }
    note(key);
    return fallback;
  };

  const list = (key: string): unknown[] => {
    const primary = getPath(dicts[locale], key);
    if (Array.isArray(primary) && primary.length) return primary;
    const secondary = getPath(dicts.en, key);
    if (Array.isArray(secondary) && secondary.length) {
      note(key);
      return secondary;
    }
    note(key);
    return [];
  };

  return { text, list };
}

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function isCvLocale(value: string): value is CvLocale {
  return (cvLocales as readonly string[]).includes(value);
}

export function cvFilename(locale: CvLocale): string {
  return `Amine_Mabrouk_CV_${locale.toUpperCase()}.pdf`;
}

export function buildCvDocument(
  locale: CvLocale,
  options: BuildCvOptions = {}
): CvDocument {
  const { text, list } = makeReader(locale, options);

  const languages = list("cv.doc.languagesList")
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const { name, level } = item as { name?: unknown; level?: unknown };
      if (typeof name !== "string" || typeof level !== "string") return null;
      return `${name} — ${level}`;
    })
    .filter((item): item is string => Boolean(item));

  return {
    locale,
    filename: cvFilename(locale),
    name: text("wordmark.owner", "Amine Mabrouk"),
    role: text("wordmark.role", "Full Stack Developer"),
    summary: text("about.bio"),
    contact: [
      text("wordmark.location"),
      contact.email,
      contact.phoneDisplay,
      contact.githubLabel,
      contact.linkedinLabel,
      contact.siteLabel,
    ].filter(Boolean),
    sections: [
      {
        heading: text("cv.doc.experience", "Experience"),
        entries: jobs.map((job) => ({
          title: text(`exp.${job.id}.title`),
          meta: `${job.company} · ${text(`exp.${job.id}.date`)}`,
          subtitle: text(`exp.${job.id}.desc`),
          bullets: [
            text(`exp.${job.id}.b1`),
            text(`exp.${job.id}.b2`),
            text(`exp.${job.id}.b3`),
          ].filter(Boolean),
          tags: [...job.tech],
        })),
      },
      {
        heading: text("cv.doc.projects", "Projects"),
        entries: projects.map((project) => ({
          title: text(`proj.${project.slug}.title`),
          meta: text(`proj.${project.slug}.sub`),
          body: text(`proj.${project.slug}.one`),
          link: project.link ? stripProtocol(project.link) : undefined,
        })),
      },
      {
        heading: text("cv.doc.skills", "Skills"),
        entries: skillGroups.map((group) => ({
          title: text(`skills.${group.id}`),
          meta: text(`skills.evidence.${group.id}`),
          tags: [...group.tags],
        })),
      },
      {
        heading: text("cv.doc.education", "Education"),
        entries: education.map(() => ({
          title: text("edu.degree.title"),
          meta: text("edu.date"),
          subtitle: `${text("edu.school")} · ${text("edu.degree.program")}`.replace(
            / · $/,
            ""
          ),
          body: text("edu.degree.desc"),
        })),
      },
      {
        heading: text("cv.doc.languages", "Languages"),
        entries: [{ tags: languages }],
      },
    ],
  };
}

export { dictionaries };
export type { Dictionary, CvLocale };
