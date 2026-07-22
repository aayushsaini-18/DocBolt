import { PDFDocument } from "pdf-lib";

export type PageSize = "Original" | "A4" | "Letter" | "Legal";
export type FitMode = "fit" | "original";

const SIZES: Record<Exclude<PageSize, "Original">, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  Legal: [612, 1008],
};

export interface ImagePage {
  file: File;
  rotation: 0 | 90 | 180 | 270;
}

export interface BuildOpts {
  size: PageSize;
  /** Margin in points (1pt = 1/72"). Ignored for size = Original with fit = original. */
  margin?: number;
  /** fit: scale image to page bounds respecting margins. original: page = image size. */
  fit?: FitMode;
  /** JPEG re-encode quality (0..1). */
  quality?: number;
}

/**
 * Re-encode via canvas so EXIF orientation is baked into pixels.
 * pdf-lib's embedJpg/embedPng ignore EXIF, so raw bytes render rotated.
 */
async function encodeOriented(
  file: File,
  quality: number,
): Promise<{ bytes: Uint8Array; width: number; height: number; mime: "image/jpeg" | "image/png" }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d")!;
  const isPng = file.type === "image/png";
  if (!isPng) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  const mime: "image/jpeg" | "image/png" = isPng ? "image/png" : "image/jpeg";
  const blob: Blob = await new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), mime, quality),
  );
  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    width: bitmap.width,
    height: bitmap.height,
    mime,
  };
}

export async function imagesToPdf(
  pages: ImagePage[],
  opts: BuildOpts | PageSize,
): Promise<Uint8Array> {
  const o: BuildOpts = typeof opts === "string" ? { size: opts } : opts;
  const size = o.size;
  const margin = Math.max(0, o.margin ?? 0);
  const fit: FitMode = o.fit ?? "fit";
  const quality = o.quality ?? 0.92;

  const doc = await PDFDocument.create();
  for (const p of pages) {
    const enc = await encodeOriented(p.file, quality);
    const embed =
      enc.mime === "image/png"
        ? await doc.embedPng(enc.bytes)
        : await doc.embedJpg(enc.bytes);

    const rotated = p.rotation === 90 || p.rotation === 270;
    const imgW = rotated ? enc.height : enc.width;
    const imgH = rotated ? enc.width : enc.height;

    let pageW: number, pageH: number;
    if (size === "Original" || fit === "original") {
      pageW = imgW + margin * 2;
      pageH = imgH + margin * 2;
    } else {
      const [sw, sh] = SIZES[size];
      const landscape = imgW > imgH;
      pageW = landscape ? Math.max(sw, sh) : Math.min(sw, sh);
      pageH = landscape ? Math.min(sw, sh) : Math.max(sw, sh);
    }

    const page = doc.addPage([pageW, pageH]);
    const availW = Math.max(1, pageW - margin * 2);
    const availH = Math.max(1, pageH - margin * 2);
    const scale = fit === "original" ? 1 : Math.min(availW / imgW, availH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    if (p.rotation === 0) {
      page.drawImage(embed, { x, y, width: drawW, height: drawH });
    } else {
      const nativeW = enc.width * scale;
      const nativeH = enc.height * scale;
      const cx = pageW / 2;
      const cy = pageH / 2;
      const rad = (p.rotation * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const ox = cx - (nativeW / 2) * cos + (nativeH / 2) * sin;
      const oy = cy - (nativeW / 2) * sin - (nativeH / 2) * cos;
      page.drawImage(embed, {
        x: ox,
        y: oy,
        width: nativeW,
        height: nativeH,
        rotate: { type: "degrees", angle: p.rotation } as any,
      });
    }
  }
  return doc.save();
}