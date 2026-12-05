import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { resolve } from "node:path";

const root = process.argv[2];
if (!root) throw new Error("Pass the reviewed Content OS checkout path.");
const source = await readFile(resolve(root, "scripts/robots/watch.ts"), "utf8");
const domain = await readFile(resolve(root, "src/domain/robots.ts"), "utf8");
const pattern = /^export const ROBOT_KEY = (\/.+\/);$/m.exec(domain)?.[1];
const imported = 'import { ROBOT_KEY } from "../../src/domain/robots.ts";';
if (!pattern || !source.includes(imported)) throw new Error("Unexpected public key contract.");
const sha = createHash("sha256").update(source).digest("hex");
const strip = (text) => stripTypeScriptTypes(text, {mode:"strip"}).replace(/[ \t]+$/gm, "");
const code = strip(source.replace(imported, `const ROBOT_KEY = ${pattern};`));
await writeFile(new URL("./queue.mjs", import.meta.url),
  `// Generated from Content OS scripts/robots/watch.ts. Source SHA-256: ${sha}\n${code}`);
const tests = await readFile(resolve(root, "scripts/robots/watch.test.ts"), "utf8");
await writeFile(new URL("./queue.test.mjs", import.meta.url),
  strip(tests.replace('"./watch.ts"','"./queue.mjs"')));
console.log(`Watcher exported from reviewed source SHA-256 ${sha}.`);
