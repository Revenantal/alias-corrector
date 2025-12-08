# Repository Guidelines

## Project Structure & Module Organization
- `app/`: App Router entry point; `layout.tsx` wires metadata and fonts, `page.tsx` holds the landing experience, `globals.css` sets Tailwind v4 layers and base styles.
- `public/`: Static assets served as-is (favicons, logos). Add shared images here and reference via `/asset-name.ext`.
- Config: `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, and `tailwind.config` defaults live in the root; adjust them before diverging from framework conventions.
- Sample artifacts: `template-data.json`, `sample-input.txt`, and `expected-output.txt` can be used as fixtures when prototyping alias-correction behavior.

## Build, Test, and Development Commands
- `npm run dev`: Start the local dev server on `http://localhost:3000` with hot reload.
- `npm run build`: Create an optimized production bundle in `.next/`.
- `npm run start`: Serve the production build locally (requires prior build).
- `npm run lint`: Run ESLint with the Next.js preset; fix or annotate findings before opening a PR.

## Coding Style & Naming Conventions
- TypeScript + React functional components by default; prefer typed props and early returns over deeply nested branches.
- Components live under `app/`; shared UI should be factored into `app/(components)/` or a dedicated folder with PascalCase filenames (`Button.tsx`). Route files remain lower-case (`page.tsx`, `layout.tsx`).
- Use 2-space indentation, double quotes (per existing files), and keep imports ordered from libs → internal. Avoid unused exports; let `npm run lint` be authoritative.
- Tailwind utilities are preferred for styling; keep any custom CSS in `globals.css` and co-locate component-scoped classes with the JSX they serve.

## Testing Guidelines
- No automated test suite is configured yet; run `npm run lint` as the minimum check.
- When adding tests, place `*.test.tsx` or `*.test.ts` beside the code under test and mock network or filesystem access. Keep fixtures small and deterministic; reuse `sample-input.txt`/`expected-output.txt` where it makes sense.
- For manual verification, run `npm run dev` and exercise key flows in the browser before shipping.

## Commit & Pull Request Guidelines
- History is minimal; follow clear, imperative commit subjects (e.g., `Add alias validation to form`) and keep bodies focused on rationale and side effects.
- PRs should state the problem, the approach, and testing performed; attach screenshots or recordings for UI changes and link any tracking issues.
- Update docs (README, AGENTS) when behavior or commands change, and keep new configuration files documented in this guide.

## Security & Configuration Tips
- Never commit secrets or tokens; rely on `.env.local` for private values and add new env keys to documentation rather than source.
- Keep generated artifacts (`.next/`, `node_modules/`) out of version control; verify `.gitignore` before committing.
