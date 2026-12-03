import { describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import { extractText, getDocumentProxy } from "unpdf";
import en from "@/i18n/locales/en/common.json";
import { buildCvDocument, cvFilename, isCvLocale } from "./cv";
import { renderCvPdf } from "@/lib/cv/pdf";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

async function textOf(bytes: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(bytes));
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

const headings = (doc: ReturnType<typeof buildCvDocument>) =>
  doc.sections.map((section) => section.heading);

describe("buildCvDocument", () => {
  it("builds the English CV from the site's own content", () => {
    const doc = buildCvDocument("en");

    expect(doc.filename).toBe("Amine_Mabrouk_CV_EN.pdf");
    expect(doc.name).toBe("Amine Mabrouk");
    expect(doc.role).toBe("Full Stack Developer");
    expect(doc.summary.length).toBeGreaterThan(40);
    expect(headings(doc)).toEqual([
      "Experience",
      "Selected projects",
      "Skills",
      "Education",
      "Languages",
    ]);

    const experience = doc.sections[0].entries;
    expect(experience).toHaveLength(2);
    expect(experience[0].title).toBe("Full Stack Developer");
    expect(experience[0].meta).toContain("Infraway");
    expect(experience[0].bullets).toHaveLength(3);

    const projects = doc.sections[1].entries;
    expect(projects.map((entry) => entry.title)).toContain(
      "Cast n Cue — Movie & TV Tracker"
    );

    expect(doc.sections[2].entries.map((entry) => entry.title)).toContain(
      "Frontend"
    );
  });

  it("prints exactly four projects and leaves the Telegram bots out", () => {
    const doc = buildCvDocument("en");
    const projects = doc.sections[1].entries;

    expect(projects).toHaveLength(4);
    expect(projects.map((entry) => entry.title)).toEqual([
      "Crypto & Stocks Dashboard",
      "Cast n Cue — Movie & TV Tracker",
      "BudgetIQ — AI Budget Planner",
      "Smart-Paste Notebook — Clipboard-First Notes",
    ]);

    const printed = JSON.stringify(doc);
    expect(printed).not.toMatch(/RakT3adi/i);
    expect(printed).not.toMatch(/Salet/i);
    expect(printed).not.toMatch(/GameStore/i);
  });

  it("builds the French CV with translated headings and accents intact", () => {
    const doc = buildCvDocument("fr");

    expect(doc.filename).toBe("Amine_Mabrouk_CV_FR.pdf");
    expect(doc.role).toBe("Développeur Full Stack");
    expect(headings(doc)).toEqual([
      "Expérience",
      "Projets sélectionnés",
      "Compétences",
      "Formation",
      "Langues",
    ]);
    expect(doc.sections[0].entries[0].title).toBe("Développeur Full Stack");
    expect(doc.sections[4].entries[0].tags).toContain(
      "Arabe — Langue maternelle"
    );
  });

  it("falls back to English and warns when a translation is missing", () => {
    // Simulate a French dictionary that lost a key and has no French sibling.
    const frClone = clone(en) as unknown as {
      exp: { job1: Record<string, unknown> };
    };
    delete frClone.exp.job1.title;

    const onMissing = vi.fn();
    const doc = buildCvDocument("fr", {
      dictionaries: { fr: frClone },
      onMissing,
    });

    expect(doc.sections[0].entries[0].title).toBe("Full Stack Developer");
    expect(onMissing).toHaveBeenCalledWith({
      locale: "fr",
      key: "exp.job1.title",
    });
  });

  it("changes the CV when a content entry changes", () => {
    const before = buildCvDocument("en");
    const edited = clone(en);
    edited.proj.castcue.title = "Cast n Cue — Renamed";

    const after = buildCvDocument("en", { dictionaries: { en: edited } });

    const titles = (doc: ReturnType<typeof buildCvDocument>) =>
      doc.sections[1].entries.map((entry) => entry.title);

    expect(titles(before)).toContain("Cast n Cue — Movie & TV Tracker");
    expect(titles(after)).toContain("Cast n Cue — Renamed");
    expect(titles(after)).not.toContain("Cast n Cue — Movie & TV Tracker");
  });
});

describe("renderCvPdf", () => {
  it("emits an A4 PDF whose selectable text carries the key fields", async () => {
    const doc = buildCvDocument("en");
    const bytes = await renderCvPdf(doc);

    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");

    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBe(1);
    const page = loaded.getPages()[0];
    expect(page.getWidth()).toBeCloseTo(595.28, 1);
    expect(page.getHeight()).toBeCloseTo(841.89, 1);

    const text = await textOf(bytes);
    expect(text).toContain("Amine Mabrouk");
    expect(text).toContain("Full Stack Developer");
    expect(text).toContain("Cast n Cue");
    expect(text).toContain("Experience");
  });

  it("keeps French accents and headings in the French PDF", async () => {
    const doc = buildCvDocument("fr");
    const bytes = await renderCvPdf(doc);
    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBe(1);
    const text = await textOf(bytes);

    expect(text).toContain("Développeur Full Stack");
    expect(text).toContain("Compétences");
    expect(text).toContain("Expérience");
    expect(text).toContain("Arabe");
  });
});

describe("cvFilename", () => {
  it("names the file per locale and rejects unsupported locales", () => {
    expect(cvFilename("en")).toBe("Amine_Mabrouk_CV_EN.pdf");
    expect(cvFilename("fr")).toBe("Amine_Mabrouk_CV_FR.pdf");
    expect(isCvLocale("en")).toBe(true);
    expect(isCvLocale("fr")).toBe(true);
    expect(isCvLocale("ar")).toBe(false);
  });
});
