export interface LoadedImage {
  url: string;
  width: number;
  height: number;
  bitmap: ImageBitmap;
}

export async function loadImage(file: File): Promise<LoadedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const url = URL.createObjectURL(file);
  return { url, width: bitmap.width, height: bitmap.height, bitmap };
}

function drawTo(bitmap: ImageBitmap, w: number, h: number, transform?: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (transform) transform(ctx);
  else ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((res, rej) =>
    canvas.toBlob(
      (b) => (b ? res(b) : rej(new Error("Failed to encode image"))),
      type,
      quality,
    ),
  );
}

export async function resizeImage(
  file: File,
  targetW: number,
  targetH: number,
  type = file.type || "image/png",
  quality = 0.92,
): Promise<Blob> {
  const img = await loadImage(file);
  const canvas = drawTo(img.bitmap, targetW, targetH);
  return toBlob(canvas, type, quality);
}

export async function compressImage(file: File, quality: number, type?: string): Promise<Blob> {
  const img = await loadImage(file);
  const mime = type || (file.type === "image/png" ? "image/png" : file.type === "image/webp" ? "image/webp" : "image/jpeg");
  const canvas = drawTo(img.bitmap, img.width, img.height);
  return toBlob(canvas, mime, quality);
}

/**
 * Binary-search JPEG/WebP quality (and optionally downscale) to hit a target byte size.
 * Returns the closest achievable blob and the quality used. If PNG source and no
 * matching lossy type requested, converts to JPEG (PNG has no quality knob).
 */
export async function compressImageToTargetSize(
  file: File,
  targetBytes: number,
  onProgress?: (p: number) => void,
  type?: string,
): Promise<{ blob: Blob; quality: number; exact: boolean }> {
  const img = await loadImage(file);
  const srcMime = file.type;
  const mime =
    type ||
    (srcMime === "image/webp"
      ? "image/webp"
      : srcMime === "image/png"
        ? "image/jpeg" // PNG lossless can't reliably shrink to arbitrary size
        : "image/jpeg");

  let bestBlob: Blob | null = null;
  let bestQuality = 0.7;
  let scale = 1;

  for (let attempt = 0; attempt < 4; attempt++) {
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    let lo = 0.1;
    let hi = 0.98;
    let localBest: Blob | null = null;
    let localQ = 0.7;
    for (let i = 0; i < 8; i++) {
      const q = (lo + hi) / 2;
      const canvas = drawTo(img.bitmap, w, h);
      const blob = await toBlob(canvas, mime, q);
      if (blob.size <= targetBytes) {
        localBest = blob;
        localQ = q;
        lo = q; // try higher quality
      } else {
        hi = q; // shrink
      }
      onProgress?.(((attempt * 8 + i + 1) / 32) * 100);
    }
    if (localBest) {
      bestBlob = localBest;
      bestQuality = localQ;
      break;
    }
    // Even min quality still too big; downscale and retry.
    // Track smallest so far for graceful fallback.
    const canvas = drawTo(img.bitmap, w, h);
    const minBlob = await toBlob(canvas, mime, 0.1);
    if (!bestBlob || minBlob.size < bestBlob.size) {
      bestBlob = minBlob;
      bestQuality = 0.1;
    }
    scale *= 0.75;
  }

  const blob = bestBlob!;
  const exact = blob.size <= targetBytes;
  return { blob, quality: bestQuality, exact };
}

export async function cropImage(
  file: File,
  crop: { x: number; y: number; width: number; height: number },
  type = file.type || "image/png",
  quality = 0.95,
): Promise<Blob> {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(crop.width));
  canvas.height = Math.max(1, Math.round(crop.height));
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img.bitmap, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
  return toBlob(canvas, type, quality);
}

export async function convertImage(file: File, targetType: "image/jpeg" | "image/png" | "image/webp", quality = 0.92): Promise<Blob> {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d")!;
  if (targetType === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img.bitmap, 0, 0);
  return toBlob(canvas, targetType, quality);
}

export async function rotateImage(
  file: File,
  angle: 90 | 180 | 270,
  flip: "none" | "h" | "v" = "none",
  type = file.type || "image/png",
  quality = 0.95,
): Promise<Blob> {
  const img = await loadImage(file);
  const swap = angle === 90 || angle === 270;
  const w = swap ? img.height : img.width;
  const h = swap ? img.width : img.height;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(w / 2, h / 2);
  ctx.rotate((angle * Math.PI) / 180);
  if (flip === "h") ctx.scale(-1, 1);
  if (flip === "v") ctx.scale(1, -1);
  ctx.drawImage(img.bitmap, -img.width / 2, -img.height / 2);
  return toBlob(canvas, type, quality);
}