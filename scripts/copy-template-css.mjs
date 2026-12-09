// Copies the per-page template stylesheets into public/css/ so the public
// invite page — which renders ONE template and cannot use the per-page
// layout imports (designs.css / barat.css / gold-envelope.css have
// colliding class names and must never load together) — can load exactly
// the stylesheet its template needs via a <link> tag.
// Generated files: never committed (see .gitignore).
// Runs automatically via npm `predev` / `prebuild`.
import { copyFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const files = [
  ["src/app/designs.css", "public/css/designs.css"],
  ["src/app/barat/barat.css", "public/css/barat.css"],
  ["src/app/gold-envelope/gold-envelope.css", "public/css/gold-envelope.css"],
];

await mkdir(join(root, "public/css"), { recursive: true });
for (const [from, to] of files) {
  await copyFile(join(root, from), join(root, to));
  console.log(`copied ${from} -> ${to}`);
}
