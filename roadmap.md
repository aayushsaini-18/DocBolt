# Roadmap

- [ ] 1. Remove the "PDF Extra Tools" folder/group UI; show every tool individually in All Tools
  - [x] Delete PdfExtraFolderCard, /tools/pdf-extra route, `extra` flags, folder exports
  - [ ] Update tools.index.tsx / index.tsx / sitemap to list all tools; verify no duplicates or broken links
- [ ] 2. Fix Recently Used card rendering (partial bubble shapes) — diagnose in browser first, then fix container/slide sizing
- [ ] 3. Add subtle premium animations (card hover lift/border/shadow/icon, button/link pressed feedback, scroll-in sections) with prefers-reduced-motion + touch-device safety
- [ ] 4. Verify: typecheck, All Tools listing, formerly grouped tool routes, recents/favorites on mobile + desktop, dark/light, reduced motion, focus, overflow, console errors, SEO unchanged
