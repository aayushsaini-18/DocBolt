import * as pdfjs from "pdfjs-dist";
// @ts-expect-error - worker asset URL provided by Vite
import workerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export { pdfjs };