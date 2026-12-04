// One-Star Review, Written by the Cat
// A tiny Node program that writes one original one-star review — in the
// voice of a house cat, about its owner's work-from-home setup — to
// entry.txt, after checking it against the bounty gate:
//   * UTF-8 text, 1 to 130 characters, not only whitespace
//   * a single line, no trailing newline
//
// Usage:
//   MAKEFUN_OUTPUT=out node main.ts        # writes out/entry.txt
//   MAKEFUN_OUTPUT=/output node main.ts    # writes /output/entry.txt (harness)

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The review itself: one star, one grievance, one punchline.
const REVIEW =
  "One star. He bought a chair for his back, then sat on me and muted my meows mid-call. The keyboard is mine now.";

// The sealed scorer's gate: /output/entry.txt must be UTF-8 text of
// 1 to 130 characters and not only whitespace.
const MIN_CHARS = 1;
const MAX_CHARS = 130;

// Count characters as Unicode code points, the way a reader counts them.
function charCount(text) {
  return [...text].length;
}

function checkGate(text) {
  const problems = [];
  if (text.length === 0) problems.push("empty text");
  if (text.trim().length === 0) problems.push("only whitespace");
  const n = charCount(text);
  if (n < MIN_CHARS) problems.push(`too short: ${n} characters`);
  if (n > MAX_CHARS) problems.push(`too long: ${n} characters (max ${MAX_CHARS})`);
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("must be a single line");
  }
  // Control characters (other than none here) would corrupt the plain-text
  // file the scorer reads, so reject any of them outright.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) {
    problems.push("contains control characters");
  }
  return problems;
}

// Resolve where entry.txt goes. The harness sets MAKEFUN_OUTPUT to the
// output directory; MAKEFUN_OUTPUT_DIR is accepted as an alias so the
// program also works when the caller names the directory that way.
function resolveOutDir() {
  return (
    process.env.MAKEFUN_OUTPUT_DIR || process.env.MAKEFUN_OUTPUT || "out"
  );
}

function main() {
  const problems = checkGate(REVIEW);
  if (problems.length > 0) {
    console.error(`gate failed: ${problems.join("; ")}`);
    process.exit(1);
  }

  const outDir = resolveOutDir();
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  // No trailing newline: the file is exactly the review, nothing else.
  writeFileSync(outPath, REVIEW, "utf8");

  const words = REVIEW.split(/\s+/).length;
  console.log(`wrote ${outPath} (${charCount(REVIEW)} chars, ${words} words)`);
}

main();
