// Decodes committed base64 asset files (*.b64) into their binary form.
// Why: the GitHub MCP push route only accepts UTF-8 text files, so the
// Barat artwork (.webp) and self-hosted fonts (.woff2) are stored in git as
// base64 text. This script regenerates the real binaries before dev/build.
// It is idempotent: re-running it rewrites identical bytes.
// Runs automatically via npm `predev` / `prebuild`.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(p)));
    else if (e.isFile() && e.name.endsWith(".b64")) files.push(p);
  }
  return files;
}

const b64files = await walk(join(root, "public"));
for (const src of b64files) {
  const dest = src.slice(0, -4); // strip ".b64"
  const text = await readFile(src, "utf8");
  await writeFile(dest, Buffer.from(text.replace(/\s/g, ""), "base64"));
  console.log(`decoded ${dest.replace(root + "/", "")}`);
}
if (b64files.length === 0) console.log("no .b64 assets found");
