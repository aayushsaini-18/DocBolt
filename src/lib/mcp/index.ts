import { defineMcp } from "@lovable.dev/mcp-js";
import listTools from "./tools/list-tools";
import getTool from "./tools/get-tool";

export default defineMcp({
  name: "doclify-ai-mcp",
  title: "Doclify AI",
  version: "0.1.0",
  instructions:
    "Discovery tools for Doclify AI — a suite of browser-based PDF and image utilities (merge/split/compress PDFs, image OCR, background removal, format conversion, and more). All actual file processing runs client-side in the user's browser, so these tools return tool metadata and URLs the user can open to run each tool on their own files.",
  tools: [listTools, getTool],
});