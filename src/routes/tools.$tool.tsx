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
};

export const Route = createFileRoute("/tools/$tool")({
  loader: ({ params }) => {
    const tool = TOOL_BY_SLUG[params.tool];
    if (!tool) throw notFound();
    return { tool };
  },
  head: ({ loaderData }) => {
    const t = loaderData?.tool;
    if (!t) return { meta: [{ title: "Tool not found · Doclify AI" }] };
    return {
      meta: [
        { title: `${t.name} · Doclify AI` },
        { name: "description", content: t.description },
        { property: "og:title", content: `${t.name} · Doclify AI` },
        { property: "og:description", content: t.description },
      ],
    };
  },
  component: ToolPage,
});

function ToolPage() {
  const { tool } = Route.useLoaderData();
  const Impl = IMPL[tool.slug];
  return (
    <SiteLayout>
      <ToolShell tool={tool}>{Impl ? <Impl /> : <p>Coming soon.</p>}</ToolShell>
    </SiteLayout>
  );
}