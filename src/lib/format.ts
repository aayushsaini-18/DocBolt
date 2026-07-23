export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 10 ? 0 : 1)} ${units[i]}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function stripExt(name: string) {
  return name.replace(/\.[^.]+$/, "");
}

/** Sanitize a user-entered filename: drop path separators, trim spaces. */
export function safeFilename(name: string, fallback = "download"): string {
  const clean = (name || "").replace(/[\\/\r\n\t]/g, "").trim();
  return clean || fallback;
}

/**
 * Build a suggested filename like "Resume_Compressed.pdf".
 * `source` may be a File name or a plain base name.
 */
export function suggestFilename(
  source: string,
  suffix: "Compressed" | "Merged" | "Converted" | "Resized" | "Cropped" | "Rotated" | "Split" | "OCR" | "Extracted" | string,
  ext: string,
): string {
  const base = stripExt(source || "document").replace(/\s+/g, " ").trim() || "document";
  const cleanExt = ext.replace(/^\./, "");
  return `${base}_${suffix}.${cleanExt}`;
}