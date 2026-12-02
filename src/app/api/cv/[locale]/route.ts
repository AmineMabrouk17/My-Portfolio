import { buildCvDocument, isCvLocale } from "@/content/cv";
import { cvLocales } from "@/content/site";
import { renderCvPdf } from "@/lib/cv/pdf";

// The CV is derived from build-time content only, so it is prerendered with the
// rest of the site: no cold-start PDF rendering on a resume click, and a
// content change re-emits the file on the next deploy.
export const dynamic = "force-static";

export function generateStaticParams() {
  return cvLocales.map((locale) => ({ locale }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params;

  if (!isCvLocale(locale)) {
    return new Response("Not found", { status: 404 });
  }

  const document = buildCvDocument(locale);
  const pdf = await renderCvPdf(document);

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${document.filename}"; filename*=UTF-8''${encodeURIComponent(document.filename)}`,
      "Content-Length": String(pdf.byteLength),
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
