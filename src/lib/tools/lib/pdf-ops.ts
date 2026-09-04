import { PDFDocument, degrees } from "pdf-lib";

export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const f of files) {
    const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  return out.save();
}

/** Split a PDF; returns one Uint8Array per output file, following ranges like "1-3,5,7-9". */
export async function splitPdf(
  file: File,
  ranges: number[][],
): Promise<{ bytes: Uint8Array; label: string }[]> {
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const total = src.getPageCount();
  const results: { bytes: Uint8Array; label: string }[] = [];
  for (const range of ranges) {
    const indices = range.map((n) => n - 1).filter((i) => i >= 0 && i < total);
    if (indices.length === 0) continue;
    const doc = await PDFDocument.create();
    const pages = await doc.copyPages(src, indices);
    pages.forEach((p) => doc.addPage(p));
    const bytes = await doc.save();
    const label = indices.length === 1 ? `page-${indices[0] + 1}` : `pages-${indices[0] + 1}-${indices[indices.length - 1] + 1}`;
    results.push({ bytes, label });
  }
  return results;
}

export function parseRanges(input: string, total: number): number[][] {
  const groups = input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const out: number[][] = [];
  for (const g of groups) {
    const m = g.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = Math.max(1, parseInt(m[1]));
      const b = Math.min(total, parseInt(m[2]));
      if (b < a) continue;
      const arr: number[] = [];
      for (let i = a; i <= b; i++) arr.push(i);
      out.push(arr);
    } else if (/^\d+$/.test(g)) {
      const n = parseInt(g);
      if (n >= 1 && n <= total) out.push([n]);
    }
  }
  return out;
}

export async function rotatePdf(file: File, rotation: 90 | 180 | 270, pages?: number[]): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const idxSet = pages ? new Set(pages.map((p) => p - 1)) : null;
  doc.getPages().forEach((p, i) => {
    if (!idxSet || idxSet.has(i)) {
      const current = p.getRotation().angle;
      p.setRotation(degrees((current + rotation) % 360));
    }
  });
  return doc.save();
}

/** Compress by re-rendering pages to JPEG at given quality via pdf.js, then rebuilding. */
export async function compressPdf(
  file: File,
  quality: number,
  onProgress?: (p: number) => void,
): Promise<Uint8Array> {
  const { pdfjs } = await import("@/lib/pdfjs");
  const buf = await file.arrayBuffer();
  const src = await pdfjs.getDocument({ data: buf.slice(0) }).promise;
  const out = await PDFDocument.create();
  const scale = quality >= 0.75 ? 2 : quality >= 0.5 ? 1.5 : 1;
  for (let i = 1; i <= src.numPages; i++) {
    const page = await src.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d")!;
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), "image/jpeg", quality));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const jpg = await out.embedJpg(bytes);
    const p = out.addPage([viewport.width, viewport.height]);
    p.drawImage(jpg, { x: 0, y: 0, width: viewport.width, height: viewport.height });
    onProgress?.((i / src.numPages) * 100);
  }
  return out.save();
}

/** Iteratively lower quality/scale until a PDF matches a target byte size. */
export async function compressPdfToTargetSize(
  file: File,
  targetBytes: number,
  onProgress?: (p: number) => void,
): Promise<{ bytes: Uint8Array; quality: number; exact: boolean }> {
  const attempts: Array<{ q: number }> = [
    { q: 0.85 },
    { q: 0.7 },
    { q: 0.55 },
    { q: 0.4 },
    { q: 0.25 },
    { q: 0.15 },
  ];
  let best: { bytes: Uint8Array; q: number } | null = null;
  for (let i = 0; i < attempts.length; i++) {
    const { q } = attempts[i];
    const bytes = await compressPdf(file, q, (p) =>
      onProgress?.(((i + p / 100) / attempts.length) * 100),
    );
    if (bytes.byteLength <= targetBytes) {
      return { bytes, quality: q, exact: true };
    }
    if (!best || bytes.byteLength < best.bytes.byteLength) best = { bytes, q };
  }
  return { bytes: best!.bytes, quality: best!.q, exact: false };
}
/** Keep only the given 1-based page numbers, in the order supplied. */
export async function extractPages(file: File, pages: number[]): Promise<Uint8Array> {
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const total = src.getPageCount();
  const indices = pages.map((n) => n - 1).filter((i) => i >= 0 && i < total);
  if (indices.length === 0) throw new Error("No valid pages selected.");
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((p) => out.addPage(p));
  return out.save();
}

/** Remove the given 1-based page numbers. */
export async function deletePages(file: File, pages: number[]): Promise<Uint8Array> {
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const total = src.getPageCount();
  const drop = new Set(pages.map((n) => n - 1));
  const keep = Array.from({ length: total }, (_, i) => i).filter((i) => !drop.has(i));
  if (keep.length === 0) throw new Error("You can't delete every page.");
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, keep);
  copied.forEach((p) => out.addPage(p));
  return out.save();
}

/** Rebuild the PDF in the exact page order given (1-based, may omit pages). */
export const reorderPages = extractPages;

export async function getPageCount(file: File): Promise<number> {
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  return src.getPageCount();
}

export async function watermarkPdf(
  file: File,
  text: string,
  opacity = 0.2,
  size = 48,
): Promise<Uint8Array> {
  const { StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: width / 2 - (textWidth / 2) * Math.SQRT1_2,
      y: height / 2 - (size / 2) * Math.SQRT1_2,
      size,
      font,
      color: rgb(0.35, 0.45, 0.75),
      opacity,
      rotate: degrees(45),
    });
  }
  return doc.save();
}

export type NumberPosition = "bottom-center" | "bottom-right" | "bottom-left" | "top-right";

export async function addPageNumbers(
  file: File,
  position: NumberPosition = "bottom-center",
  startAt = 1,
  size = 11,
): Promise<Uint8Array> {
  const { StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.getPages().forEach((page, i) => {
    const label = String(startAt + i);
    const { width, height } = page.getSize();
    const w = font.widthOfTextAtSize(label, size);
    const margin = 28;
    const x =
      position === "bottom-center"
        ? width / 2 - w / 2
        : position === "bottom-left"
          ? margin
          : width - margin - w;
    const y = position === "top-right" ? height - margin : margin;
    page.drawText(label, { x, y, size, font, color: rgb(0.35, 0.38, 0.45) });
  });
  return doc.save();
}

/* ------------------------------------------------------------------ */
/* Multiple watermarks                                                 */
/* ------------------------------------------------------------------ */

export type WatermarkFont = "Helvetica" | "HelveticaBold" | "TimesRoman" | "Courier";

export type WatermarkPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface WatermarkLayer {
  id: string;
  text: string;
  font: WatermarkFont;
  size: number;
  /** 0 – 1 */
  opacity: number;
  /** degrees */
  rotation: number;
  /** hex colour, e.g. #5A7BFF */
  color: string;
  position: WatermarkPosition;
  /** Repeat the text across the whole page instead of a single placement. */
  tiled: boolean;
  /** Extra gap between tiles, in points. */
  tileGap: number;
}

function hexToRgb01(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0.35, 0.45, 0.75];
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * Stamp any number of independent watermark layers onto a PDF.
 * `pages` is a 1-based list of pages to stamp; empty/undefined means every page.
 */
export async function multiWatermarkPdf(
  file: File,
  layers: WatermarkLayer[],
  pages?: number[],
): Promise<Uint8Array> {
  const { StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });

  const fontMap: Record<WatermarkFont, (typeof StandardFonts)[keyof typeof StandardFonts]> = {
    Helvetica: StandardFonts.Helvetica,
    HelveticaBold: StandardFonts.HelveticaBold,
    TimesRoman: StandardFonts.TimesRoman,
    Courier: StandardFonts.Courier,
  };
  const embedded = new Map<WatermarkFont, Awaited<ReturnType<typeof doc.embedFont>>>();
  for (const key of new Set(layers.map((l) => l.font))) {
    embedded.set(key, await doc.embedFont(fontMap[key]));
  }

  const target = pages && pages.length > 0 ? new Set(pages) : null;

  doc.getPages().forEach((page, i) => {
    if (target && !target.has(i + 1)) return;
    const { width, height } = page.getSize();

    for (const layer of layers) {
      const text = layer.text.trim();
      if (!text) continue;
      const font = embedded.get(layer.font)!;
      const size = Math.max(4, layer.size);
      const opacity = Math.min(1, Math.max(0.02, layer.opacity));
      const rot = ((layer.rotation % 360) + 360) % 360;
      const rad = (rot * Math.PI) / 180;
      const [r, g, b] = hexToRgb01(layer.color);
      const textWidth = font.widthOfTextAtSize(text, size);

      /** Draws text centred on (cx, cy) with the layer's rotation. */
      const drawCentered = (cx: number, cy: number) => {
        const hx = textWidth / 2;
        const hy = size * 0.35;
        page.drawText(text, {
          x: cx - hx * Math.cos(rad) + hy * Math.sin(rad),
          y: cy - hx * Math.sin(rad) - hy * Math.cos(rad),
          size,
          font,
          color: rgb(r, g, b),
          opacity,
          rotate: degrees(rot),
        });
      };

      if (layer.tiled) {
        const gap = Math.max(0, layer.tileGap);
        const stepX = Math.max(24, textWidth + gap);
        const stepY = Math.max(24, size * 2 + gap);
        let row = 0;
        for (let y = stepY / 2; y < height + stepY; y += stepY) {
          const offset = row % 2 === 0 ? 0 : stepX / 2;
          for (let x = stepX / 2 + offset; x < width + stepX; x += stepX) {
            drawCentered(x, y);
          }
          row += 1;
        }
      } else {
        const margin = 36 + textWidth / 2;
        const vMargin = 36 + size / 2;
        const cx =
          layer.position.endsWith("left")
            ? margin
            : layer.position.endsWith("right")
              ? width - margin
              : width / 2;
        const cy = layer.position.startsWith("top")
          ? height - vMargin
          : layer.position.startsWith("bottom")
            ? vMargin
            : height / 2;
        drawCentered(cx, cy);
      }
    }
  });

  return doc.save();
}
