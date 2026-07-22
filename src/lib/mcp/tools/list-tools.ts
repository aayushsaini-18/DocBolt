import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { TOOLS, CATEGORIES } from "@/lib/tools/registry";

export default defineTool({
  name: "list_tools",
  title: "List Doclify tools",
  description:
    "List all document and image tools available in Doclify AI, optionally filtered by category (PDF, Image, Convert, OCR).",
  inputSchema: {
    category: z
      .enum(["PDF", "Image", "Convert", "OCR"])
      .optional()
      .describe("Optional category filter."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ category }) => {
    const items = TOOLS.filter((t) => !category || t.category === category).map((t) => ({
      slug: t.slug,
      name: t.name,
      category: t.category,
      short: t.short,
      popular: Boolean(t.popular),
    }));
    return {
      content: [{ type: "text", text: JSON.stringify({ categories: CATEGORIES, tools: items }, null, 2) }],
      structuredContent: { categories: CATEGORIES, tools: items },
    };
  },
});