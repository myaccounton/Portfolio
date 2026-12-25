# Tejas Chaudhari — Portfolio

Run `npm ci` on a fresh checkout using Node 22.12+ and then `npm run dev`.
Use the local URL that Vite prints. Opening index.html directly from disk does not run the TypeScript app.

- `npm run build` checks TypeScript and produces the static site in dist/.
- `npm run preview` serves that build locally.
- Edit project and skill data in src/data.ts and personal details in src/Chapters.tsx.
- Replace public/resume.pdf to update both download links and the standalone PDF.
- The WebGL Skills scene loads on demand with a 2D fallback. The other worlds use Canvas.

The editable React project lives on the react-source branch. GitHub Pages serves the compiled contents of dist/ from the root of main at https://myaccounton.github.io/Portfolio/. Keep source changes on react-source and publish only a tested production build to main.
