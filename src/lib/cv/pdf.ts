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
 */

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 46;
const MARGIN_TOP = 50;
const MARGIN_BOTTOM = 54;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const INK = rgb(0.09, 0.08, 0.08);
const MUTED = rgb(0.36, 0.33, 0.31);
const FAINT = rgb(0.55, 0.52, 0.5);
const ACCENT = rgb(0.78, 0.29, 0.16);
const RULE = rgb(0.84, 0.81, 0.79);

const SIZE = {
  name: 21,
  role: 10.5,
  contact: 8.4,
  summary: 9.3,
  heading: 9.2,
  entryTitle: 9.8,
  entryMeta: 8.5,
  subtitle: 9.2,
  body: 9.1,
  bullet: 9.1,
  tags: 8.4,
  footer: 7.4,
};

const LEADING = {
  contact: 11,
  summary: 12.6,
  entryTitle: 12,
  subtitle: 11.6,
  body: 12,
  bullet: 11.8,
  tags: 11,
};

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
  "—": "-",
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
        `[cv] Dropping glyph U+${char.codePointAt(0)?.toString(16)} — not encodable in WinAnsi.`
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
    readonly italic: PDFFont
  ) {
    this.page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.pages.push(this.page);
    this.cursor = PAGE_HEIGHT - MARGIN_TOP;
  }

  private get y(): number {
    return this.cursor;
  }

  space(height: number): void {
    if (this.cursor - height < MARGIN_BOTTOM) {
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
    this.page.drawText(text, { x, y: this.cursor - size, size, font, color });
  }

  label(text: string, font: PDFFont, size: number, color = MUTED, indent = 0): void {
    this.space(size + 2);
    this.drawLine(toPdfText(text, font), font, size, color, MARGIN_X + indent);
    this.cursor -= size * 1.18;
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
    const lines = wrap(toPdfText(text, font), font, size, width - indent);
    for (const line of lines) {
      this.space(leading);
      this.drawLine(line, font, size, color, MARGIN_X + indent);
      this.cursor -= leading;
    }
  }

  gap(amount: number): void {
    this.cursor -= amount;
  }

  rule(color = RULE, thickness = 0.7, gapAfter = 0): void {
    this.space(4);
    this.page.drawLine({
      start: { x: MARGIN_X, y: this.cursor },
      end: { x: PAGE_WIDTH - MARGIN_X, y: this.cursor },
      thickness,
      color,
    });
    this.cursor -= gapAfter;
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
        size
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
      this.cursor -= leading;
    }
  }

  metaOnRight(text: string, size: number): void {
    const safe = toPdfText(text, this.regular);
    const width = this.regular.widthOfTextAtSize(safe, size);
    this.page.drawText(safe, {
      x: PAGE_WIDTH - MARGIN_X - width,
      y: this.cursor - size,
      size,
      font: this.regular,
      color: FAINT,
    });
  }

  finish(footerLeft: string, footerRight: (page: number, total: number) => string): void {
    this.pages.forEach((page, index) => {
      const y = 30;
      page.drawLine({
        start: { x: MARGIN_X, y: y + 12 },
        end: { x: PAGE_WIDTH - MARGIN_X, y: y + 12 },
        thickness: 0.5,
        color: RULE,
      });
      const left = toPdfText(footerLeft, this.regular);
      page.drawText(left, {
        x: MARGIN_X,
        y,
        size: SIZE.footer,
        font: this.regular,
        color: FAINT,
      });
      const right = toPdfText(footerRight(index + 1, this.pages.length), this.regular);
      const width = this.regular.widthOfTextAtSize(right, SIZE.footer);
      page.drawText(right, {
        x: PAGE_WIDTH - MARGIN_X - width,
        y,
        size: SIZE.footer,
        font: this.regular,
        color: FAINT,
      });
    });
  }
}

function renderEntry(c: Composer, entry: CvEntry, first: boolean): void {
  if (!first) c.gap(7);
  c.space(SIZE.entryTitle + 8);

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
  c.gap(14);
  c.space(26);
  c.paragraph(section.heading, c.bold, SIZE.heading, 12, ACCENT);
  c.rule(RULE, 0.6, 8);
  section.entries.forEach((entry, index) => renderEntry(c, entry, index === 0));
}

export async function renderCvPdf(data: CvDocument): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);

  const c = new Composer(doc, regular, bold, italic) as Composer & {
    regular: PDFFont;
    bold: PDFFont;
    italic: PDFFont;
  };

  // Header
  c.paragraph(data.name, bold, SIZE.name, 24, INK);
  c.gap(2);
  c.paragraph(data.role, regular, SIZE.role, 13, ACCENT);
  c.gap(4);
  c.items(data.contact, regular, SIZE.contact, LEADING.contact, MUTED);
  c.gap(10);
  c.rule(ACCENT, 1.1, 12);

  // Profile
  c.paragraph(data.summary, regular, SIZE.summary, LEADING.summary, MUTED);

  for (const section of data.sections) {
    renderSection(c, section);
  }

  c.finish(
    `${data.name} — ${data.role}`,
    (page, total) => `${page} / ${total}`
  );

  doc.setTitle(`${data.name} — CV (${data.locale.toUpperCase()})`);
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
