import mammoth from "mammoth";
import { Document, Packer, Paragraph, TextRun } from "docx";
import jsPDF from "jspdf";

/** Convert PDF text content into a .docx blob. Preserves paragraph breaks per page. */
export async function pdfToDocx(file: File, onProgress?: (p: number) => void): Promise<Blob> {
  const { pdfjs } = await import("@/lib/pdfjs");
  const buf = await file.arrayBuffer();
  const src = await pdfjs.getDocument({ data: buf }).promise;
  const paragraphs: Paragraph[] = [];
  for (let i = 1; i <= src.numPages; i++) {
    const page = await src.getPage(i);
    const content = await page.getTextContent();
    let line = "";
    let lastY: number | null = null;
    for (const item of content.items as Array<{ str: string; transform: number[] }>) {
      const y = item.transform[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) {
        paragraphs.push(new Paragraph({ children: [new TextRun(line)] }));
        line = "";
      }
      line += item.str;
      lastY = y;
    }
    if (line) paragraphs.push(new Paragraph({ children: [new TextRun(line)] }));
    if (i < src.numPages) paragraphs.push(new Paragraph({ children: [new TextRun("")] }));
    onProgress?.((i / src.numPages) * 100);
  }
  const doc = new Document({ sections: [{ children: paragraphs }] });
  const blob = await Packer.toBlob(doc);
  return blob;
}

/** Convert a .docx file to a PDF by extracting text and typesetting with jsPDF. */
export async function docxToPdf(file: File): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const { value: text } = await mammoth.extractRawText({ arrayBuffer });
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const marginX = 56;
  const marginY = 64;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const maxWidth = pageWidth - marginX * 2;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
  const lineHeight = 16;
  let y = marginY;
  const paragraphs = text.split(/\n+/);
  for (const para of paragraphs) {
    const lines = pdf.splitTextToSize(para.trim() || " ", maxWidth) as string[];
    for (const line of lines) {
      if (y + lineHeight > pageHeight - marginY) {
        pdf.addPage();
        y = marginY;
      }
      pdf.text(line, marginX, y);
      y += lineHeight;
    }
    y += lineHeight * 0.5;
  }
  return pdf.output("blob");
}