import {
  FileText,
  Scissors,
  Minimize2,
  ImagePlus,
  FileType,
  FileType2,
  Ruler,
  Archive,
  Crop,
  Repeat,
  Eraser,
  ScanText,
  ScanLine,
  RotateCw,
  RotateCcw,
  QrCode,
  ScanQrCode,
  FileOutput,
  Trash2,
  ArrowDownUp,
  Stamp,
  Hash,
  Lock,
  Unlock,
  Droplets,
  Layers,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "PDF" | "Image" | "Convert" | "OCR";
export type ToolStatus = "ready" | "beta" | "hidden";

export interface Tool {
  slug: string;
  name: string;
  short: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
  accent: string;
  popular?: boolean;
  /** Lives inside the "PDF Extra Tools" folder instead of the main grids. */
  extra?: boolean;
  status?: ToolStatus;
}

export const TOOLS: Tool[] = [
  {
    slug: "qr-generator",
    name: "QR Code Generator",
    short: "Create QR codes",
    description:
      "Generate QR codes for URLs, text, email, phone, SMS, Wi-Fi, and vCard contacts. Download as PNG or SVG.",
    category: "Convert",
    icon: QrCode,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "qr-scanner",
    name: "QR Code Scanner",
    short: "Scan QR from image",
    description:
      "Upload any image containing a QR code and instantly decode it — copy the result or open the link.",
    category: "Convert",
    icon: ScanQrCode,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    short: "Combine PDFs into one",
    description: "Combine multiple PDF files into a single document, in any order you like.",
    category: "PDF",
    icon: FileText,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    short: "Extract or split pages",
    description: "Split a PDF into individual pages or extract a specific range.",
    category: "PDF",
    icon: Scissors,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    short: "Reduce PDF file size",
    description: "Shrink PDFs by re-encoding embedded images at the quality level you choose.",
    category: "PDF",
    icon: Minimize2,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "images-to-pdf",
    name: "Images to PDF",
    short: "JPG / PNG → PDF",
    description: "Turn JPG, PNG, or WebP images into a PDF. Reorder, rotate, and pick page size.",
    category: "PDF",
    icon: ImagePlus,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    short: "Extract text into .docx",
    description: "Extract text from a PDF into an editable Word (.docx) document.",
    category: "Convert",
    icon: FileType,
    accent: "bg-gradient-brand",
    status: "beta",
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    short: "DOCX → PDF",
    description: "Convert a Word .docx document into a clean, shareable PDF.",
    category: "Convert",
    icon: FileType2,
    accent: "bg-gradient-brand",
    status: "beta",
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    short: "Rotate PDF pages",
    description: "Rotate every page — or specific pages — of a PDF, and save the result.",
    category: "PDF",
    icon: RotateCw,
    accent: "bg-gradient-brand",
    extra: true,
  },
  {
    slug: "image-resize",
    name: "Image Resize",
    short: "Resize by px or %",
    description: "Resize images by dimensions or percentage. Optionally lock the aspect ratio.",
    category: "Image",
    icon: Ruler,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "image-compress",
    name: "Image Compress",
    short: "Shrink JPG / PNG / WebP",
    description: "Reduce image file size with a quality slider and instant before/after preview.",
    category: "Image",
    icon: Archive,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "crop-image",
    name: "Crop Image",
    short: "Crop with pixel precision",
    description: "Crop images visually with a draggable selection and free or fixed aspect ratios.",
    category: "Image",
    icon: Crop,
    accent: "bg-gradient-brand",
  },
  {
    slug: "image-converter",
    name: "JPG / PNG / WebP",
    short: "Convert image formats",
    description: "Convert between JPG, PNG, and WebP with a quality slider for lossy formats.",
    category: "Convert",
    icon: Repeat,
    accent: "bg-gradient-brand",
  },
  {
    slug: "remove-background",
    name: "Remove Background",
    short: "AI background removal",
    description: "Remove the background of any photo in your browser — nothing is uploaded.",
    category: "Image",
    icon: Eraser,
    accent: "bg-gradient-brand",
    popular: true,
  },
  {
    slug: "image-ocr",
    name: "Image OCR",
    short: "Extract text from images",
    description: "Read text out of images with Tesseract OCR, right inside your browser.",
    category: "OCR",
    icon: ScanText,
    accent: "bg-gradient-brand",
    status: "beta",
  },
  {
    slug: "pdf-ocr",
    name: "PDF OCR",
    short: "Extract text from PDFs",
    description: "Render each PDF page and OCR it to recover selectable, searchable text.",
    category: "OCR",
    icon: ScanLine,
    accent: "bg-gradient-brand",
    status: "beta",
  },
  {
    slug: "rotate-image",
    name: "Rotate Image",
    short: "Rotate & flip",
    description: "Rotate an image by 90°, 180°, 270°, or flip horizontally / vertically.",
    category: "Image",
    icon: RotateCcw,
    accent: "bg-gradient-brand",
  },
  {
    slug: "image-watermark",
    name: "Image Watermark",
    short: "Text or logo watermark",
    description:
      "Add a text or logo watermark to any image — control position, size, rotation, opacity, colour and padding with a live preview.",
    category: "Image",
    icon: Droplets,
    accent: "bg-gradient-brand",
  },
  {
    slug: "extract-pages",
    name: "Extract Pages",
    short: "Save selected pages",
    description: "Pick specific pages or ranges from a PDF and save them as a new document.",
    category: "PDF",
    icon: FileOutput,
    accent: "bg-gradient-brand",
    extra: true,
  },
  {
    slug: "delete-pages",
    name: "Delete Pages",
    short: "Remove pages from a PDF",
    description: "Remove any pages or ranges from a PDF and download the trimmed document.",
    category: "PDF",
    icon: Trash2,
    accent: "bg-gradient-brand",
    extra: true,
  },
  {
    slug: "reorder-pages",
    name: "Reorder Pages",
    short: "Rearrange page order",
    description: "Drag-free page reordering: set the exact page order you want and rebuild the PDF.",
    category: "PDF",
    icon: ArrowDownUp,
    accent: "bg-gradient-brand",
    extra: true,
  },
  {
    slug: "watermark-pdf",
    name: "Watermark PDF",
    short: "Add a text watermark",
    description: "Stamp a diagonal text watermark on every page, with opacity and size control.",
    category: "PDF",
    icon: Stamp,
    accent: "bg-gradient-brand",
    extra: true,
  },
  {
    slug: "multi-watermark-pdf",
    name: "Multiple Watermark PDF",
    short: "Layered PDF watermarks",
    description:
      "Stack several independent watermarks on one PDF — each with its own text, font, size, colour, opacity, rotation, position or tiled pattern, on all pages or a page range.",
    category: "PDF",
    icon: Layers,
    accent: "bg-gradient-brand",
    extra: true,
  },
  {
    slug: "page-numbers",
    name: "Add Page Numbers",
    short: "Number every page",
    description: "Add page numbers to a PDF with your choice of position, starting number and size.",
    category: "PDF",
    icon: Hash,
    accent: "bg-gradient-brand",
    extra: true,
  },
  {
    slug: "lock-pdf",
    name: "Lock PDF",
    short: "Password-protect a PDF",
    description:
      "Add a password to your PDF with strong encryption — done entirely in your browser, so the password never leaves your device.",
    category: "PDF",
    icon: Lock,
    accent: "bg-gradient-brand",
    extra: true,
  },
  {
    slug: "unlock-pdf",
    name: "Unlock PDF",
    short: "Remove a PDF password",
    description:
      "Remove password protection from a PDF you own by entering its password — decrypted locally in your browser.",
    category: "PDF",
    icon: Unlock,
    accent: "bg-gradient-brand",
    extra: true,
  },
];

export const TOOL_BY_SLUG = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));

export const VISIBLE_TOOLS = TOOLS.filter((t) => t.status !== "hidden");

/** Total number of tools available — used for every count shown on the site. */
export const TOOL_COUNT = VISIBLE_TOOLS.length;

/** Tools shown in the main grids (extras live inside the PDF Extra Tools folder). */
export const MAIN_TOOLS = VISIBLE_TOOLS.filter((t) => !t.extra);

/** Tools inside the "PDF Extra Tools" folder. */
export const PDF_EXTRA_TOOLS = VISIBLE_TOOLS.filter((t) => t.extra);

export const CATEGORIES: { key: ToolCategory; label: string; blurb: string }[] = [
  { key: "PDF", label: "PDF Tools", blurb: "Everything you need to work with PDF documents." },
  { key: "Image", label: "Image Tools", blurb: "Edit and optimize images without installing anything." },
  { key: "Convert", label: "Converters", blurb: "Convert between the formats you use every day." },
  { key: "OCR", label: "OCR", blurb: "Turn scanned pages and photos into editable text." },
];