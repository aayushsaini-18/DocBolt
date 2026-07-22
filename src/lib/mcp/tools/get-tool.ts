import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { TOOL_BY_SLUG } from "@/lib/tools/registry";

const SITE = "https://doclify-ai.lovable.app";

export default defineTool({
  name: "get_tool",
  title: "Get Doclify tool details",
  description:
    "Get the full description and browser URL for a specific Doclify AI tool by its slug (e.g. 'merge-pdf', 'image-ocr'). Doclify tools run entirely in the user's browser, so this returns the URL the user should open to run the tool on their own files.",
  inputSchema: {
    slug: z.string().describe("Tool slug, e.g. 'merge-pdf'. Use list_tools to discover slugs."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ slug }) => {
    const tool = TOOL_BY_SLUG[slug];
    if (!tool) {
      return {
        content: [{ type: "text", text: `Unknown tool slug: ${slug}. Call list_tools to see available slugs.` }],
        isError: true,
      };
    }
    const url = `${SITE}/tools/${tool.slug}`;
    const info = {
      slug: tool.slug,
      name: tool.name,
      category: tool.category,
      description: tool.description,
      url,
    };
    return {
      content: [
        {
          type: "text",
          text: `${tool.name} (${tool.category})\n${tool.description}\n\nOpen in browser: ${url}`,
        },
      ],
      structuredContent: info,
    };
  },
});