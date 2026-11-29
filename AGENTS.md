# Repository Guidelines

## Project Structure

Run Git and npm commands from the repository root. `src/worker.js` is the template and the default Wrangler entry point. The generated `worker.js` at the root is a local file that may contain credentials.

- `src/worker.js` handles Cloudflare Worker routing, authentication, and Google Drive API requests. `src/app.js` renders the file browser, search results, and media views.
- `assets/` holds styles, homepage scripts, and HTML templates. `images/` holds icons, artwork, and theme previews. `sw.js` is the browser service worker.
- `generator/worker.js` provides the configuration generator. `wrangler.toml` defines Worker bindings, and `schema.sql` contains the D1 schema.

## Build and Development

Use Node.js 22 or newer for the locked Wrangler dependency tree.

- `npm ci` installs dependencies from `package-lock.json`.
- `npm run dev` starts Wrangler locally at `http://localhost:8787`.
- `npm run dev:generator` serves the generator with the local template at `http://localhost:8788`.
- `npm run check` runs ESLint, Prettier's check, and `tsc --noEmit` with the repository's TypeScript configuration.
- `npm run build` syncs version constants from `package.json` and regenerates `src/app.min.js`, `assets/homepage.min.js`, and `assets/gdi.min.css`.

## Coding Style

For JavaScript covered by Prettier, use two spaces, single quotes, semicolons, and LF line endings. Match nearby names in legacy code and use descriptive camelCase for new functions. Use `npm run format` to format JavaScript in `src/` and `assets/`. Edit the source files and regenerate their minified counterparts with the build script.

## Testing

The project has no configured automated test suite or coverage threshold. Run `npm run check` and verify affected flows with `npm run dev` and a test Drive. For changes that affect browsing, try folder navigation, search, and a download. For UI changes, check desktop and mobile widths. Keep private keys, OAuth tokens, and service account JSON out of commits and screenshots.

## Commits and Pull Requests

Use short, imperative commit subjects such as `Fix file names on mobile`. Release commits follow `Release vX.Y.Z`. In a PR, summarize the behavior change, list the checks you ran, link the related issue when available, and include screenshots for visible changes.

For Codex commits, use `Co-Authored-By: GPT 6.2 Sol <codex@users.noreply.github.com>` as the final line, substituting the actual model name when needed. End Codex PR descriptions with `🤖 Generated with [Codex](https://openai.com/codex/)` and preserve user-edited descriptions.
