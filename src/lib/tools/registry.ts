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
    accent: "from-amber-500 to-yellow-500",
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
    accent: "from-yellow-500 to-amber-500",
    popular: true,
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    short: "Combine PDFs into one",
    description: "Combine multiple PDF files into a single document, in any order you like.",
    category: "PDF",
    icon: FileText,
    accent: "from-violet-500 to-fuchsia-500",
    popular: true,
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    short: "Extract or split pages",
    description: "Split a PDF into individual pages or extract a specific range.",
    category: "PDF",
    icon: Scissors,
    accent: "from-indigo-500 to-violet-500",
    popular: true,
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    short: "Reduce PDF file size",
    description: "Shrink PDFs by re-encoding embedded images at the quality level you choose.",
    category: "PDF",
    icon: Minimize2,
    accent: "from-sky-500 to-cyan-500",
    popular: true,
  },
  {
    slug: "images-to-pdf",
    name: "Images to PDF",
    short: "JPG / PNG → PDF",
    description: "Turn JPG, PNG, or WebP images into a PDF. Reorder, rotate, and pick page size.",
    category: "PDF",
    icon: ImagePlus,
    accent: "from-emerald-500 to-teal-500",
    popular: true,
  },
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    short: "Extract text into .docx",
    description: "Extract text from a PDF into an editable Word (.docx) document.",
    category: "Convert",
    icon: FileType,
    accent: "from-blue-500 to-indigo-500",
    status: "beta",
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    short: "DOCX → PDF",
    description: "Convert a Word .docx document into a clean, shareable PDF.",
    category: "Convert",
    icon: FileType2,
    accent: "from-rose-500 to-red-500",
    status: "beta",
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    short: "Rotate PDF pages",
    description: "Rotate every page — or specific pages — of a PDF, and save the result.",
    category: "PDF",
    icon: RotateCw,
    accent: "from-amber-500 to-orange-500",
  },
  {
    slug: "image-resize",
    name: "Image Resize",
    short: "Resize by px or %",
    description: "Resize images by dimensions or percentage. Optionally lock the aspect ratio.",
    category: "Image",
    icon: Ruler,
    accent: "from-teal-500 to-emerald-500",
    popular: true,
  },
  {
    slug: "image-compress",
    name: "Image Compress",
    short: "Shrink JPG / PNG / WebP",
    description: "Reduce image file size with a quality slider and instant before/after preview.",
    category: "Image",
    icon: Archive,
    accent: "from-cyan-500 to-blue-500",
    popular: true,
  },
  {
    slug: "crop-image",
    name: "Crop Image",
    short: "Crop with pixel precision",
    description: "Crop images visually with a draggable selection and free or fixed aspect ratios.",
    category: "Image",
    icon: Crop,
    accent: "from-fuchsia-500 to-pink-500",
  },
  {
    slug: "image-converter",
    name: "JPG / PNG / WebP",
    short: "Convert image formats",
    description: "Convert between JPG, PNG, and WebP with a quality slider for lossy formats.",
    category: "Convert",
    icon: Repeat,
    accent: "from-purple-500 to-violet-500",
  },
  {
    slug: "remove-background",
    name: "Remove Background",
    short: "AI background removal",
    description: "Remove the background of any photo in your browser — nothing is uploaded.",
    category: "Image",
    icon: Eraser,
    accent: "from-pink-500 to-rose-500",
    popular: true,
  },
  {
    slug: "image-ocr",
    name: "Image OCR",
    short: "Extract text from images",
    description: "Read text out of images with Tesseract OCR, right inside your browser.",
    category: "OCR",
    icon: ScanText,
    accent: "from-lime-500 to-emerald-500",
    status: "beta",
  },
  {
    slug: "pdf-ocr",
    name: "PDF OCR",
    short: "Extract text from PDFs",
    description: "Render each PDF page and OCR it to recover selectable, searchable text.",
    category: "OCR",
    icon: ScanLine,
    accent: "from-yellow-500 to-amber-500",
    status: "beta",
  },
  {
    slug: "rotate-image",
    name: "Rotate Image",
    short: "Rotate & flip",
    description: "Rotate an image by 90°, 180°, 270°, or flip horizontally / vertically.",
    category: "Image",
    icon: RotateCcw,
    accent: "from-orange-500 to-amber-500",
  },
];

export const TOOL_BY_SLUG = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));

export const VISIBLE_TOOLS = TOOLS.filter((t) => t.status !== "hidden");

export const CATEGORIES: { key: ToolCategory; label: string; blurb: string }[] = [
  { key: "PDF", label: "PDF Tools", blurb: "Everything you need to work with PDF documents." },
  { key: "Image", label: "Image Tools", blurb: "Edit and optimize images without installing anything." },
  { key: "Convert", label: "Converters", blurb: "Convert between the formats you use every day." },
  { key: "OCR", label: "OCR", blurb: "Turn scanned pages and photos into editable text." },
];