# Tejas Chaudhari · Developer portfolio

[View the live portfolio](https://myaccounton.github.io/Portfolio/) · [Open the résumé](https://myaccounton.github.io/Portfolio/resume.pdf) · [Deployment history](https://github.com/myaccounton/Portfolio/actions/workflows/pages.yml)

A six-chapter portfolio built with React, TypeScript and Vite. Scroll through the black hole to explore project case studies, technical skills, experience, education and contact details.

## Selected projects

| Project | What it does |
| --- | --- |
| [Vidly](https://github.com/myaccounton/Vidly-Project) | Tracks movie rentals, stock and returns. |
| [ExamEdge](https://github.com/myaccounton/ExamEdge-Competitive-Exam-Test-Preparation-Platform) | Supports timed exams, question management and performance analytics. |
| [AirSense-AI](https://github.com/myaccounton/AirSense-AI) | Analyzes air quality scenarios with Groq and Llama 3. |

## Run locally

Use Node.js 22.12 or later in the 22.x series and npm.

```sh
git clone https://github.com/myaccounton/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to type-check and build the site, then `npm run preview` to review the production build.

## Implementation

- [Project and skill data](src/data.ts) feeds reusable React cards, galleries and case studies.
- [Portfolio chapters](src/Chapters.tsx) contain the introduction, experience, résumé and contact details.
- [Canvas scenes](src/worlds.ts) use scroll position and pointer movement. The [Three.js skills scene](src/OrbitalLab.tsx) loads on demand through React Three Fiber, with a Canvas fallback.
- Tailwind CSS, custom CSS and Framer Motion handle layout and transitions. Visitors can navigate by keyboard, pause motion or use their system reduced-motion preference.
- [Public assets](public/) include the original screenshots and the PDF used by both résumé links.

## Publishing

Push changes to `main`. [GitHub Actions](.github/workflows/pages.yml) installs the locked dependencies, checks TypeScript, builds the site and publishes only `dist/` to GitHub Pages. A failed build leaves the last successful deployment online.
