// The generic UI primitives are edited in ai-resume-screening first, then copied here.
//   node scripts/sync-ui.mjs ../ai-resume-screening          copy the synced primitives
//   node scripts/sync-ui.mjs ../ai-resume-screening --check  only report differences (exit 1 if any)
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";

const SYNCED = [
  "breadcrumb.tsx",
  "button.tsx",
  "confirmation-modal.tsx",
  "separator.tsx",
  "sort-button.tsx",
  "switch.tsx",
  "tab-button.tsx",
  "table-container.tsx",
  "tag.tsx",
  "title.tsx",
];

// Not synced yet, each for a reason (see architecture-docs shared-files.md): input and filter-dropdown have different
// props in each app, page-tabs has an admin-only "Ranking" rule, status-badge colours CLOSED differently.

const admin = path.resolve(process.argv[2] ?? "");
const check = process.argv.includes("--check");
if (!process.argv[2] || !existsSync(path.join(admin, "src/components/ui"))) {
  console.error("Pass the path to the ai-resume-screening checkout, e.g. ../ai-resume-screening");
  process.exit(2);
}

const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
let different = 0;
for (const name of SYNCED) {
  const from = path.join(admin, "src/components/ui", name);
  const to = path.join(process.cwd(), "src/components/ui", name);
  if (existsSync(to) && read(from) === read(to)) {
    console.log(`same      ${name}`);
  } else if (check) {
    console.log(`DIFFERENT ${name}`);
    different += 1;
  } else {
    copyFileSync(from, to);
    console.log(`copied    ${name}`);
  }
}
process.exit(check && different ? 1 : 0);
