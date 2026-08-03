import { PDFDocument } from "@cantoo/pdf-lib";

/** Encrypt a PDF with a user password (AES). Returns the protected PDF bytes. */
export async function lockPdf(file: File, password: string): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  doc.encrypt({
    userPassword: password,
    ownerPassword: password,
    permissions: {
      printing: "highResolution",
      modifying: false,
      copying: true,
      annotating: true,
      fillingForms: true,
      contentAccessibility: true,
      documentAssembly: false,
    },
  });
  return doc.save();
}

export class WrongPasswordError extends Error {
  constructor() {
    super("Incorrect password. Please check it and try again.");
    this.name = "WrongPasswordError";
  }
}

/** Remove password protection from a PDF, given the correct password. */
export async function unlockPdf(file: File, password: string): Promise<Uint8Array> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(await file.arrayBuffer(), { password });
  } catch (e) {
    const msg = e instanceof Error ? e.message.toLowerCase() : "";
    if (msg.includes("password") || msg.includes("encrypt") || msg.includes("decrypt")) {
      throw new WrongPasswordError();
    }
    throw e;
  }
  // Rebuild into a clean, unencrypted document.
  const out = await PDFDocument.create();
  const pages = await out.copyPages(doc, doc.getPageIndices());
  pages.forEach((p) => out.addPage(p));
  return out.save();
}

export async function isPdfEncrypted(file: File): Promise<boolean> {
  try {
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    return doc.isEncrypted;
  } catch {
    return false;
  }
}
