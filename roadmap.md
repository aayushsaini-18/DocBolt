# Roadmap

- [x] 1. Remove the "PDF Extra Tools" folder/group UI; show every tool individually in All Tools
  - [x] Delete PdfExtraFolderCard, /tools/pdf-extra route, `extra` flags, folder exports
  - [x] Update tools.index.tsx / index.tsx / sitemap; verified no duplicates or broken links
- [x] 2. Fix Recently Used card rendering (card `<a>` was display:inline inside carousel `<li>`; added `block` to ToolCard)
- [x] 3. Subtle premium animations: card hover lift/border/glow + icon scale, button pressed feedback, one-shot scroll-in sections (reduced-motion aware), global focus-visible rings
- [x] 4. Verification: typecheck clean, build OK, lint run (pre-existing prettier findings only), routes 200, sitemap/robots clean, recents/favorites on mobile + desktop + light theme, reduced motion, focus, no overflow, no console errors
