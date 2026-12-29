import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { CvDocument, CvEntry, CvSection } from "@/content/cv";

/**
 * Single-column A4 renderer. Standard PDF fonts keep the file small and the
 * text selectable; Helvetica's WinAnsi encoding carries every French accent.
 * Layout is measured here rather than delegated to a browser engine, so the
 * route works on any Node runtime (Vercel included) with one dependency.
 *
 * The CV is a one-page document. Content is trimmed to fit at full size, and
 * `renderCvPdf` still retries with a slightly denser scale so a longer French
 * string can never spill onto a second page.
 */

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 46;
const MARGIN_TOP = 46;
const MARGIN_BOTTOM = 50;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const INK = rgb(0.09, 0.08, 0.08);
const MUTED = rgb(0.36, 0.33, 0.31);
const FAINT = rgb(0.55, 0.52, 0.5);
const ACCENT = rgb(0.78, 0.29, 0.16);
const RULE = rgb(0.84, 0.81, 0.79);

const SIZE = {
  name: 20,
  role: 10,
  contact: 8.2,
  summary: 8.9,
  heading: 8.8,
  entryTitle: 9.4,
  entryMeta: 8,
  subtitle: 8.7,
  body: 8.7,
  bullet: 8.7,
  tags: 8,
  footer: 7.2,
};

const LEADING = {
  contact: 10.4,
  summary: 11.6,
  entryTitle: 11.4,
  subtitle: 10.8,
  body: 11.2,
  bullet: 11,
  tags: 10.2,
};

/** Density floor: below this the page is still one page, just unreadably small. */
const MIN_SCALE = 0.9;

/** Glyphs the standard fonts cannot encode, mapped to ASCII-safe equivalents. */
const ASCII_MAP: Record<string, string> = {
  "→": "->",
  "←": "<-",
  "↔": "<->",
  "↑": "up",
  "↓": "down",
  "’": "'",
  "‘": "'",
  "“": '"',
  "”": '"',
  "–": "-",
  "\u2014": "-",
  "…": "...",
  "•": "·",
  "€": "EUR",
  "≤": "<=",
  "≥": ">=",
  "≠": "!=",
  "✓": "yes",
  "✗": "no",
  "⌘": "",
};

const warnedGlyphs = new Set<string>();

function encodable(font: PDFFont, char: string): boolean {
  try {
    font.encodeText(char);
    return true;
  } catch {
    return false;
  }
}

/** Keeps text encodable by the PDF's standard fonts without dropping accents. */
function toPdfText(text: string, font: PDFFont): string {
  let out = "";
  for (const char of text) {
    if (encodable(font, char)) {
      out += char;
      continue;
    }
    const mapped = ASCII_MAP[char];
    if (mapped) {
      out += mapped;
      continue;
    }
    if (!warnedGlyphs.has(char)) {
      warnedGlyphs.add(char);
      console.warn(
        `[cv] Dropping glyph U+${char.codePointAt(0)?.toString(16)}, not encodable in WinAnsi.`
      );
    }
  }
  return out;
}

function wrap(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) {
      lines.push(line);
      line = "";
    }
    if (font.widthOfTextAtSize(word, size) <= maxWidth) {
      line = word;
      continue;
    }
    // A single token wider than the column: break it rather than overflow.
    let chunk = "";
    for (const char of word) {
      if (chunk && font.widthOfTextAtSize(chunk + char, size) > maxWidth) {
        lines.push(chunk);
        chunk = char;
      } else {
        chunk += char;
      }
    }
    line = chunk;
  }

  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

class Composer {
  private page: PDFPage;
  private cursor: number;
  private readonly pages: PDFPage[] = [];

  constructor(
    private readonly doc: PDFDocument,
    readonly regular: PDFFont,
    readonly bold: PDFFont,
    readonly italic: PDFFont,
    private readonly scale = 1
  ) {
    this.page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.pages.push(this.page);
    this.cursor = PAGE_HEIGHT - MARGIN_TOP;
  }

  get pageCount(): number {
    return this.pages.length;
  }

  private s(value: number): number {
    return value * this.scale;
  }

  space(height: number): void {
    if (this.cursor - this.s(height) < MARGIN_BOTTOM) {
      this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      this.pages.push(this.page);
      this.cursor = PAGE_HEIGHT - MARGIN_TOP;
    }
  }

  private drawLine(
    text: string,
    font: PDFFont,
    size: number,
    color = INK,
    x = MARGIN_X
  ): void {
    this.page.drawText(text, {
      x,
      y: this.cursor - this.s(size),
      size: this.s(size),
      font,
      color,
    });
  }

  label(text: string, font: PDFFont, size: number, color = MUTED, indent = 0): void {
    this.space(size + 2);
    this.drawLine(toPdfText(text, font), font, size, color, MARGIN_X + indent);
    this.cursor -= this.s(size) * 1.18;
  }

  paragraph(
    text: string,
    font: PDFFont,
    size: number,
    leading: number,
    color = MUTED,
    indent = 0,
    width = CONTENT_WIDTH
  ): void {
    const lines = wrap(
      toPdfText(text, font),
      font,
      this.s(size),
      width - indent
    );
    for (const line of lines) {
      this.space(leading);
      this.drawLine(line, font, size, color, MARGIN_X + indent);
      this.cursor -= this.s(leading);
    }
  }

  gap(amount: number): void {
    this.cursor -= this.s(amount);
  }

  rule(color = RULE, thickness = 0.7, gapAfter = 0): void {
    this.space(4);
    this.page.drawLine({
      start: { x: MARGIN_X, y: this.cursor },
      end: { x: PAGE_WIDTH - MARGIN_X, y: this.cursor },
      thickness,
      color,
    });
    this.cursor -= this.s(gapAfter);
  }

  items(
    items: readonly string[],
    font: PDFFont,
    size: number,
    leading: number,
    color = FAINT,
    separator = "  ·  "
  ): void {
    const lines: string[] = [];
    let current: string[] = [];

    for (const item of items) {
      const candidate = [...current, item];
      const width = font.widthOfTextAtSize(
        toPdfText(candidate.join(separator), font),
        this.s(size)
      );
      if (current.length && width > CONTENT_WIDTH) {
        lines.push(current.join(separator));
        current = [item];
      } else {
        current = candidate;
      }
    }
    if (current.length) lines.push(current.join(separator));

    for (const line of lines) {
      this.space(leading);
      this.drawLine(toPdfText(line, font), font, size, color);
      this.cursor -= this.s(leading);
    }
  }

  metaOnRight(text: string, size: number): void {
    const safe = toPdfText(text, this.regular);
    const width = this.regular.widthOfTextAtSize(safe, this.s(size));
    this.page.drawText(safe, {
      x: PAGE_WIDTH - MARGIN_X - width,
      y: this.cursor - this.s(size),
      size: this.s(size),
      font: this.regular,
      color: FAINT,
    });
  }

  finish(footerLeft: string, footerRight: (page: number, total: number) => string): void {
    if (this.pages.length < 2) {
      // A one-page CV does not need a "1 / 1" counter.
      this.pages.forEach((page) => {
        page.drawLine({
          start: { x: MARGIN_X, y: 42 },
          end: { x: PAGE_WIDTH - MARGIN_X, y: 42 },
          thickness: 0.5,
          color: RULE,
        });
        page.drawText(toPdfText(footerLeft, this.regular), {
          x: MARGIN_X,
          y: 30,
          size: SIZE.footer,
          font: this.regular,
          color: FAINT,
        });
      });
      return;
    }

    this.pages.forEach((page, index) => {
      page.drawLine({
        start: { x: MARGIN_X, y: 42 },
        end: { x: PAGE_WIDTH - MARGIN_X, y: 42 },
        thickness: 0.5,
        color: RULE,
      });
      page.drawText(toPdfText(footerLeft, this.regular), {
        x: MARGIN_X,
        y: 30,
        size: SIZE.footer,
        font: this.regular,
        color: FAINT,
      });
      const right = toPdfText(
        footerRight(index + 1, this.pages.length),
        this.regular
      );
      const width = this.regular.widthOfTextAtSize(right, SIZE.footer);
      page.drawText(right, {
        x: PAGE_WIDTH - MARGIN_X - width,
        y: 30,
        size: SIZE.footer,
        font: this.regular,
        color: FAINT,
      });
    });
  }
}

function renderEntry(c: Composer, entry: CvEntry, first: boolean): void {
  if (!first) c.gap(5);
  c.space(SIZE.entryTitle + 6);

  if (entry.meta) c.metaOnRight(entry.meta, SIZE.entryMeta);

  if (entry.title) {
    c.paragraph(entry.title, c.bold, SIZE.entryTitle, LEADING.entryTitle, INK);
  }

  if (entry.subtitle) {
    c.paragraph(entry.subtitle, c.italic, SIZE.subtitle, LEADING.subtitle, MUTED);
  }

  if (entry.body) {
    c.paragraph(entry.body, c.regular, SIZE.body, LEADING.body, MUTED);
  }

  if (entry.link) {
    c.paragraph(entry.link, c.regular, SIZE.entryMeta, LEADING.tags, ACCENT);
  }

  if (entry.bullets?.length) {
    for (const bullet of entry.bullets) {
      c.paragraph(
        `· ${bullet}`,
        c.regular,
        SIZE.bullet,
        LEADING.bullet,
        MUTED,
        8,
        CONTENT_WIDTH - 8
      );
    }
  }

  if (entry.tags?.length) {
    c.items(entry.tags, c.regular, SIZE.tags, LEADING.tags, FAINT);
  }
}

function renderSection(c: Composer, section: CvSection): void {
  c.gap(11);
  c.space(22);
  c.paragraph(section.heading, c.bold, SIZE.heading, 11, ACCENT);
  c.rule(RULE, 0.6, 6);
  section.entries.forEach((entry, index) => renderEntry(c, entry, index === 0));
}

async function buildDocument(
  data: CvDocument,
  scale: number
): Promise<{ doc: PDFDocument; pageCount: number }> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);

  const c = new Composer(doc, regular, bold, italic, scale);

  // Header
  c.paragraph(data.name, bold, SIZE.name, 22, INK);
  c.gap(2);
  c.paragraph(data.role, regular, SIZE.role, 12, ACCENT);
  c.gap(3);
  c.items(data.contact, regular, SIZE.contact, LEADING.contact, MUTED);
  c.gap(8);
  c.rule(ACCENT, 1.1, 10);

  // Profile
  c.paragraph(data.summary, regular, SIZE.summary, LEADING.summary, MUTED);

  for (const section of data.sections) {
    renderSection(c, section);
  }

  c.finish(
    `${data.name} · ${data.role}`,
    (page, total) => `${page} / ${total}`
  );

  return { doc, pageCount: c.pageCount };
}

export async function renderCvPdf(data: CvDocument): Promise<Uint8Array> {
  // Try full size first, then a few denser steps. The largest scale that still
  // produces a single A4 page wins, so the one-page promise holds for both
  // locales even when the French copy runs longer.
  const scales = [1, 0.97, 0.94, 0.92, MIN_SCALE];
  let built = await buildDocument(data, scales[0]);

  for (const scale of scales.slice(1)) {
    if (built.pageCount === 1) break;
    built = await buildDocument(data, scale);
  }

  if (built.pageCount > 1) {
    throw new Error(
      `[cv] The ${data.locale.toUpperCase()} CV needs ${built.pageCount} pages at the densest scale; one page is the contract.`
    );
  }

  const { doc } = built;

  doc.setTitle(`${data.name} | CV (${data.locale.toUpperCase()})`);
  doc.setAuthor(data.name);
  doc.setSubject(data.role);
  doc.setKeywords([
    "Full Stack Developer",
    "Angular",
    "Laravel",
    "Next.js",
    "Python",
    "TypeScript",
    "Rust",
  ]);
  doc.setCreator("my-portfolio cv generator");
  doc.setProducer("my-portfolio cv generator");

  return doc.save();
}

export type { CvDocument };
