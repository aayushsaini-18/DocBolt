import { createFileRoute, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ToolShell } from "@/components/tools/ToolShell";
import { TOOL_BY_SLUG } from "@/lib/tools/registry";
import { MergePdfTool } from "@/components/tools/impl/MergePdfTool";
import { SplitPdfTool } from "@/components/tools/impl/SplitPdfTool";
import { CompressPdfTool } from "@/components/tools/impl/CompressPdfTool";
import { ImagesToPdfTool } from "@/components/tools/impl/ImagesToPdfTool";
import { RotatePdfTool } from "@/components/tools/impl/RotatePdfTool";
import { PdfToWordTool } from "@/components/tools/impl/PdfToWordTool";
import { WordToPdfTool } from "@/components/tools/impl/WordToPdfTool";
import { ImageResizeTool } from "@/components/tools/impl/ImageResizeTool";
import { ImageCompressTool } from "@/components/tools/impl/ImageCompressTool";
import { CropImageTool } from "@/components/tools/impl/CropImageTool";
import { ImageConverterTool } from "@/components/tools/impl/ImageConverterTool";
import { RemoveBackgroundTool } from "@/components/tools/impl/RemoveBackgroundTool";
import { ImageOcrTool } from "@/components/tools/impl/ImageOcrTool";
import { PdfOcrTool } from "@/components/tools/impl/PdfOcrTool";
import { RotateImageTool } from "@/components/tools/impl/RotateImageTool";
import { ImageWatermarkTool } from "@/components/tools/impl/ImageWatermarkTool";
import { QrGeneratorTool } from "@/components/tools/impl/QrGeneratorTool";
import { QrScannerTool } from "@/components/tools/impl/QrScannerTool";
import {
  ExtractPagesTool,
  DeletePagesTool,
  ReorderPagesTool,
  WatermarkPdfTool,
  PageNumbersTool,
} from "@/components/tools/impl/PdfExtraTools";
import { MultiWatermarkPdfTool } from "@/components/tools/impl/MultiWatermarkPdfTool";
import { LockPdfTool, UnlockPdfTool } from "@/components/tools/impl/LockUnlockPdfTools";

const IMPL: Record<string, React.ComponentType> = {
  "merge-pdf": MergePdfTool,
  "split-pdf": SplitPdfTool,
  "compress-pdf": CompressPdfTool,
  "images-to-pdf": ImagesToPdfTool,
  "rotate-pdf": RotatePdfTool,
  "pdf-to-word": PdfToWordTool,
  "word-to-pdf": WordToPdfTool,
  "image-resize": ImageResizeTool,
  "image-compress": ImageCompressTool,
  "crop-image": CropImageTool,
  "image-converter": ImageConverterTool,
  "remove-background": RemoveBackgroundTool,
  "image-ocr": ImageOcrTool,
  "pdf-ocr": PdfOcrTool,
  "rotate-image": RotateImageTool,
  "image-watermark": ImageWatermarkTool,
  "qr-generator": QrGeneratorTool,
  "qr-scanner": QrScannerTool,
  "extract-pages": ExtractPagesTool,
  "delete-pages": DeletePagesTool,
  "reorder-pages": ReorderPagesTool,
  "watermark-pdf": WatermarkPdfTool,
  "page-numbers": PageNumbersTool,
  "multi-watermark-pdf": MultiWatermarkPdfTool,
  "lock-pdf": LockPdfTool,
  "unlock-pdf": UnlockPdfTool,
};

export const Route = createFileRoute("/tools/$tool")({
  beforeLoad: ({ params }) => {
    if (!TOOL_BY_SLUG[params.tool]) throw notFound();
  },
  head: ({ params }) => {
    const t = TOOL_BY_SLUG[params.tool];
    if (!t) return { meta: [{ title: "Tool not found · DocBolt" }] };
    const title = `${t.name} — Free & Private · DocBolt`;
    const url = `https://getdocbolt.vercel.app/tools/${params.tool}`;
    return {
      meta: [
        { title },
        { name: "description", content: t.description },
        { property: "og:title", content: title },
        { property: "og:description", content: t.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: t.description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: `${t.name} · DocBolt`,
            url,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any (web browser)",
            description: t.description,
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            publisher: { "@type": "Organization", name: "DocBolt", url: "https://getdocbolt.vercel.app/" },
          }),
        },
      ],
    };
  },
  component: ToolPage,
});

function ToolPage() {
  const { tool: slug } = Route.useParams();
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) return null;
  const Impl = IMPL[tool.slug];
  return (
    <SiteLayout>
      <ToolShell tool={tool}>{Impl ? <Impl /> : <p>Coming soon.</p>}</ToolShell>
    </SiteLayout>
  );
}