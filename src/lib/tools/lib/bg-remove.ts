export async function removeBackground(file: File, onProgress?: (p: number) => void): Promise<Blob> {
  const mod = await import("@imgly/background-removal");
  const removeBg = (mod as any).removeBackground ?? (mod as any).default;
  const blob: Blob = await removeBg(file, {
    progress: (_key: string, current: number, total: number) => {
      if (total > 0) onProgress?.((current / total) * 100);
    },
    output: { format: "image/png" },
  });
  return blob;
}