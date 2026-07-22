import { PDFDocument } from "pdf-lib";

export type PageSize = "Original" | "A4" | "Letter" | "Legal";

const SIZES: Record<Exclude<PageSize, "Original">, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  Legal: [612, 1008],
};

export interface ImagePage {
  file: File;
  rotation: 0 | 90 | 180 | 270;
}

export async function imagesToPdf(pages: ImagePage[], size: PageSize): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (const p of pages) {
    const bytes = new Uint8Array(await p.file.arrayBuffer());
    const isPng = p.file.type.includes("png");
    let img;
    if (isPng) {
      img = await doc.embedPng(bytes);
    } else if (p.file.type.includes("jpeg") || p.file.type.includes("jpg")) {
      img = await doc.embedJpg(bytes);
    } else {
      // Re-encode WebP / other formats to JPEG via canvas
      const bitmap = await createImageBitmap(p.file, { imageOrientation: "from-image" });
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(bitmap, 0, 0);
      const jpgBlob: Blob = await new Promise((res) =>
        canvas.toBlob((b) => res(b!), "image/jpeg", 0.95),
      );
      img = await doc.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
    }

    // Rotated dimensions
    const rotated = p.rotation === 90 || p.rotation === 270;
    const imgW = rotated ? img.height : img.width;
    const imgH = rotated ? img.width : img.height;

    let pageW: number, pageH: number;
    if (size === "Original") {
      pageW = imgW;
      pageH = imgH;
    } else {
      const [sw, sh] = SIZES[size];
      // Match page orientation to image orientation
      const landscape = imgW > imgH;
      pageW = landscape ? Math.max(sw, sh) : Math.min(sw, sh);
      pageH = landscape ? Math.min(sw, sh) : Math.max(sw, sh);
    }

    const page = doc.addPage([pageW, pageH]);
    // Fit image within page preserving aspect ratio
    const scale = Math.min(pageW / imgW, pageH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    if (p.rotation === 0) {
      page.drawImage(img, { x, y, width: drawW, height: drawH });
    } else {
      // Center-rotate: draw with rotation around the center
      const cx = pageW / 2;
      const cy = pageH / 2;
      const rad = (p.rotation * Math.PI) / 180;
      // pdf-lib rotates around the image origin (bottom-left); compute offset.
      const nativeW = img.width * scale;
      const nativeH = img.height * scale;
      // Position so the rotated image is centered on (cx, cy)
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const ox = cx - (nativeW / 2) * cos + (nativeH / 2) * sin;
      const oy = cy - (nativeW / 2) * sin - (nativeH / 2) * cos;
      page.drawImage(img, {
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