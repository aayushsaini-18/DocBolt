import { createWorker } from "tesseract.js";

export async function ocrImage(file: File, onProgress?: (p: number) => void): Promise<string> {
  const worker = await createWorker("eng", 1, {
    logger: (m) => {
      if (m.status === "recognizing text" && onProgress) onProgress(m.progress * 100);
    },
  });
  try {
    const url = URL.createObjectURL(file);
    const { data } = await worker.recognize(url);
    URL.revokeObjectURL(url);
    return data.text;
  } finally {
    await worker.terminate();
  }
}

export async function ocrPdf(file: File, onProgress?: (p: number) => void): Promise<string> {
  const { pdfjs } = await import("@/lib/pdfjs");
  const buf = await file.arrayBuffer();
  const src = await pdfjs.getDocument({ data: buf }).promise;
  const worker = await createWorker("eng");
  let text = "";
  try {
    for (let i = 1; i <= src.numPages; i++) {
      const page = await src.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d")!;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      const { data } = await worker.recognize(canvas);
      text += `\n\n----- Page ${i} -----\n\n` + data.text;
      onProgress?.((i / src.numPages) * 100);
    }
  } finally {
    await worker.terminate();
  }
  return text.trim();
}