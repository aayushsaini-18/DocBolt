This is a large scope. I'll keep the existing dark UI, animations, and layout intact and layer in fixes and features. Work is grouped so each pass leaves the app buildable.

## 1. Foundations (shared hooks + utilities)

- `src/hooks/use-local-storage.ts` — typed SSR-safe hook.
- `src/hooks/use-recents.ts`, `src/hooks/use-favorites.ts` — track tool slugs.
- `src/lib/format.ts` — extend with `suggestFilename(base, suffix)` (`_Compressed`, `_Merged`, `_Converted`, `_Resized`, `_Cropped`).
- `src/lib/tools/registry.ts` — add `status: "ready" | "beta" | "hidden"` and a `tags` field; mark unreliable tools (Word↔PDF, PDF OCR quality-dependent) as `beta`, hide any that don't meet the bar. Add category `Converters` and re-tag existing tools.

## 2. Reusable UI additions

- `src/components/tools/FilenameField.tsx` — editable output filename shown on `ResultPanel` before download; used by every tool.
- `src/components/tools/FileInfoCard.tsx` — post-upload metadata (name, size, format, resolution for images, orientation, estimated output).
- `src/components/tools/FavoriteButton.tsx` — star icon, syncs to `use-favorites`.
- `src/components/home/ToolCard.tsx` — extracted card with favorite star.
- Update `ResultPanel` to accept `defaultFilename` + `onFilenameChange` and render `FilenameField`.
- Update `ToolShell` to record recent-use on mount.

## 3. Homepage redesign (`src/routes/index.tsx`)

Keep hero styling. Replace the giant grid with:

- Hero: logo, tagline, prominent search bar (filters route to `/tools`), "Upload a file" button that opens a file picker and routes to the right tool by MIME.
- "Popular tools" — curated 8 (Merge/Split/Compress PDF, Image Compressor, Image→PDF, PDF→Word, Resize, Crop).
- "Favorites" — only when user has any.
- "Recently used" — only when non-empty.
- Trust strip: Secure Browser Processing / Files Never Leave Your Device / Fast Processing.
- `View all tools →` link.
- Keep existing FAQ + Contact sections; drop clutter/duplicates.

## 4. Tools index (`src/routes/tools.index.tsx`)

- Search, category tabs (PDF Tools, Image Tools, AI Tools, Converters, Favorites), star toggle on cards. Hide `status: hidden` tools, badge `beta`.

## 5. Request-a-tool

- `src/components/home/RequestToolSection.tsx` — form storing submissions to `localStorage` with a friendly confirmation and example chips (HEIC→JPG, Compress to 200 KB, PDF Password Remover, TIFF→PNG). No backend to avoid fake behavior; explicit "sent to the developer" is avoided — instead: "Thanks! Your request has been saved. Email the developer to escalate." with mailto link.

## 6. SEO routes per tool

Add thin file routes that redirect to `/tools/$tool` with proper `head()`:

- `src/routes/merge-pdf.tsx`, `split-pdf.tsx`, `compress-pdf.tsx`, `image-compressor.tsx`, `image-to-pdf.tsx`, `pdf-to-word.tsx`, `resize-image.tsx`, `crop-image.tsx`, `rotate-pdf.tsx`, `rotate-image.tsx`, `image-converter.tsx`, `remove-background.tsx`, `image-ocr.tsx`, `pdf-ocr.tsx`, `word-to-pdf.tsx`. Each renders the tool inline (import the impl) rather than redirecting so URLs are canonical and indexable, with unique title/description/og.

## 7. Image → PDF fixes

`src/components/tools/impl/ImagesToPdfTool.tsx` + `src/lib/tools/lib/images-to-pdf.ts`:

- Confirm EXIF via `createImageBitmap(file, { imageOrientation: "from-image" })` (already there) and stop applying auto page-orientation swaps that override the user (currently forces landscape when `imgW > imgH`) — instead respect the selected page size in portrait and center-fit.
- Replace `<object>` preview with a PDF.js canvas renderer (`src/components/tools/PdfPreview.tsx`) so preview matches the downloaded blob and works on mobile.
- Keep reorder/delete/rotate/zoom/margins/fit controls; polish mobile layout (stack controls, larger tap targets).

## 8. Image Cropper rebuild

`src/components/tools/impl/CropImageTool.tsx`:

- Switch to `react-easy-crop` (small, MIT). Adds drag/pinch zoom, wheel zoom, aspect presets (Free, Original, 1:1, 4:3, 3:4, 16:9, 9:16, A4), rotation, flip H/V, live preview.
- Output via existing canvas pipeline at native resolution to preserve quality.

## 9. Compressor polish

- `ImageCompressTool` + `CompressPdfTool`: add 50 KB preset to image compressor, show Original / Estimated Output / Estimated Quality live, keep "best possible" fallback message.
- Ensure JPG/PNG/WebP all honored in image compressor.

## 10. Per-tool universals

- Add Cancel: wire an `AbortController` through long-running ops (OCR, bg-remove, PDF compress loop) and expose a Cancel button in `ProgressPanel`.
- Every tool passes a default filename with the right suffix to `ResultPanel`.
- `FileInfoCard` shown after upload where applicable.

## 11. Footer + branding

`src/components/layout/Footer.tsx`:

- Bottom line: `© 2026 Doclify AI. All rights reserved.` + `Designed & Developed by Aayush Saini` + clickable `mailto:aayushsaini0153@gmail.com`.

## 12. Performance + mobile

- Lazy-load heavy tool components in `src/routes/tools.$tool.tsx` via `React.lazy` + `Suspense` (Tesseract, bg-removal, PDF.js only load when a tool opens).
- Audit tap targets, spacing, and column layouts at `sm:` breakpoints in Navbar, homepage, tools grid, and Images→PDF page controls.

## 13. Cleanup

- Remove any dead sections/buttons surfaced during the pass.
- If Word↔PDF quality is too weak to ship, mark hidden rather than beta.

## Out of scope / trade-offs

- No backend for Request-a-Tool (no auth, no DB in scope) — uses localStorage + mailto so nothing is fake.
- No fabricated stats/testimonials anywhere.
- I'll keep the current visual language; only structural/UX changes.

## Verification

- `tsgo --noEmit` after each major batch.
- Playwright pass on homepage, `/tools`, Image→PDF (EXIF + preview), Cropper (aspect + rotate), Image Compressor (target size), Compress PDF (target size) at 375px and 1280px viewports; screenshots stored under `/tmp/browser/`.
