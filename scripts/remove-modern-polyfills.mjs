// Next.js 15 targets modern browsers by default, but still imports its built-in
// polyfills unconditionally. The default modern browser targets already provide
// these APIs. Leave the separate nomodule bundle for older browsers.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const nextDir = path.dirname(require.resolve("next/package.json"));
const replacement = "// Legacy polyfills omitted; see scripts/remove-modern-polyfills.mjs.";
const imports = new Set([
  "require(\"../build/polyfills/polyfill-module\");",
  "import '../build/polyfills/polyfill-module';",
]);

for (const file of [
  "dist/client/app-globals.js",
  "dist/client/index.js",
  "dist/esm/client/app-globals.js",
  "dist/esm/client/index.js",
]) {
  const full = path.join(nextDir, file);
  const source = fs.readFileSync(full, "utf8");
  if (source.includes(replacement)) continue;
  const lines = source.split(String.fromCharCode(10));
  const index = lines.findIndex((line) => imports.has(line.trim()));
  if (index === -1) {
    throw new Error("Could not find the Next.js polyfill import in " + file);
  }
  lines[index] = replacement;
  fs.writeFileSync(full, lines.join(String.fromCharCode(10)));
}
