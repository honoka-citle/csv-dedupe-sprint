import { mkdirSync, writeFileSync } from 'node:fs';

// The entry text: a complete, lean Node program (main.mjs) that deduplicates
// CSV rows. Correctness first: header printed once unchanged, exact duplicate
// data rows removed keeping first occurrence and original order, rows compared
// as whole lines (so quoted commas need no field parsing), a single trailing
// empty line ignored, every output line newline-terminated. Speed: one read,
// one pass, one write; a Set gives O(1) whole-line lookups, and checking the
// set size after add() means a single hash probe per row instead of has+add.
const program = `// main.mjs - fastest CSV dedupe: one read, one pass, one write.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const id = readdirSync('/input').find((f) => f.endsWith('.in')).slice(0, -3);
const lines = readFileSync('/input/' + id + '.in', 'utf8').split('\\n');
if (lines[lines.length - 1] === '') lines.pop(); // single trailing empty line

const seen = new Set();
const out = [lines[0]]; // header: once, unchanged, never deduped against
for (let i = 1; i < lines.length; i++) {
  const before = seen.size;
  seen.add(lines[i]); // whole-line compare; size grows only on first sight
  if (seen.size !== before) out.push(lines[i]); // keep first, original order
}

mkdirSync('/output', { recursive: true });
writeFileSync('/output/' + id + '.out', out.join('\\n') + '\\n');
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/entry.txt', program);
