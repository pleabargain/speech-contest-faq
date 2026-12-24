// Checks faqs.json against the page texts extracted from the rulebook.
// Usage: node tools/verify.mjs <page-text-dir>
// The page text directory holds p01.txt ... p33.txt (UTF-8), one file per PDF page.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const data = JSON.parse(readFileSync("data/faqs.json", "utf8"));
let problems = 0;
const fail = (msg) => {
  problems++;
  console.log("FAIL " + msg);
};

const norm = (s) =>
  s
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .toLowerCase();

const pageCache = new Map();
function pageText(n) {
  if (!pageCache.has(n)) {
    const f = join(process.argv[2] || "../rb", `p${String(n).padStart(2, "0")}.txt`);
    pageCache.set(n, existsSync(f) ? norm(readFileSync(f, "utf8").replace(/\r/g, " ")) : "");
  }
  return pageCache.get(n);
}

const ids = new Set();
const cats = new Set(data.meta.categories);

for (const f of data.faqs) {
  for (const k of ["id", "category", "question", "answer", "source"]) {
    if (!f[k]) fail(`${f.id}: missing ${k}`);
  }
  if (ids.has(f.id)) fail(`${f.id}: duplicate id`);
  ids.add(f.id);
  if (!cats.has(f.category)) fail(`${f.id}: unknown category ${f.category}`);
  const s = f.source;
  if (!s.section || !s.rule) fail(`${f.id}: source needs section and rule`);
  if (!(s.pdf_page >= 1 && s.pdf_page <= data.meta.pdf.pages)) fail(`${f.id}: bad pdf_page`);
  // Pages 1-3 carry no printed number, so printed_page may be null there.
  if (s.printed_page === null) {
    if (s.pdf_page > 3) fail(`${f.id}: printed_page is null but pdf_page is ${s.pdf_page}`);
  } else if (s.printed_page !== s.pdf_page) {
    fail(`${f.id}: printed page ${s.printed_page} differs from pdf page ${s.pdf_page}`);
  }
  if (f.answer.length < 40) fail(`${f.id}: answer too short`);

  const text = pageText(s.pdf_page);
  if (!text) {
    fail(`${f.id}: no page text for page ${s.pdf_page}`);
    continue;
  }
  // Every digit group in the answer should appear on the cited page.
  const nums = [...new Set(f.answer.match(/\d+(?::\d+)?/g) || [])];
  for (const n of nums) {
    if (n.length <= 1) continue; // ignore single digits used in lists
    if (!text.includes(n)) console.log(`  WARN ${f.id}: number "${n}" not found on page ${s.pdf_page}`);
  }
}

// Category order must follow meta.categories, then rule order.
const order = data.meta.categories;
let last = -1;
for (const f of data.faqs) {
  const i = order.indexOf(f.category);
  if (i < last) fail(`${f.id}: category out of order`);
  last = i;
}

console.log(`\n${data.faqs.length} FAQs checked, ${problems} failures.`);
process.exit(problems ? 1 : 0);
