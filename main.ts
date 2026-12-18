// Writes the entry: a complete main.mjs CSV deduper (judged as text).
import { writeFileSync, mkdirSync, chmodSync } from "node:fs";

const entry = `// CSV dedupe in one pass: read once, split once, Set-filter, write once.
// Whole-line compare (quoted commas untouched); header once, unchanged.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const name = readdirSync("/input").find(f => f.endsWith(".in"));
const input = "/input/" + name, output = "/output/" + name.replace(/\\.in$/, ".out");
let text = readFileSync(input, "utf8");
if (text[text.indexOf("\\n") - 1] === "\\r") text = text.replaceAll("\\r\\n", "\\n"); // CRLF -> LF
const lines = text.split("\\n");
if (lines.at(-1) === "") lines.pop(); // trailing newline is not an empty row
const seen = new Set(), kept = lines.length ? [lines[0]] : [];
for (let i = 1; i < lines.length; i++) {
  const n = seen.size; // single Set lookup per row, not has() + add()
  seen.add(lines[i]);
  if (seen.size !== n) kept.push(lines[i]); // first occurrence, original order
}
writeFileSync(output, kept.length ? kept.join("\\n") + "\\n" : "");
`;

const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(dir, { recursive: true });
const path = dir + "/entry.txt";
writeFileSync(path, entry);
chmodSync(path, 0o644);
console.log(`entry.txt: ${entry.length} chars`);
