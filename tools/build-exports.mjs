// Writes data/faqs.csv and data/faqs.md from data/faqs.json.
// Usage: node tools/build-exports.mjs
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync("data/faqs.json", "utf8"));
const { meta, faqs } = data;
const link = (p) => `${meta.pdf.url}#page=${p}`;

// CSV
const head = ["ID", "Category", "Question", "Answer", "Section", "Rule", "Printed page", "PDF page", "PDF link"];
const rows = faqs.map((f) => [
  f.id,
  f.category,
  f.question,
  f.answer,
  f.source.section,
  f.source.rule,
  f.source.printed_page === null ? "" : f.source.printed_page,
  f.source.pdf_page,
  link(f.source.pdf_page)
]);
const csv = [head, ...rows]
  .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
  .join("\r\n");
writeFileSync("data/faqs.csv", "\ufeff" + csv + "\r\n", "utf8");

// Markdown
const out = [];
out.push(`# ${meta.title}`);
out.push("");
out.push(`Source: Toastmasters Speech Contest Rulebook, ${meta.edition} (Item ${meta.item}, ${meta.revision}).`);
out.push(`${faqs.length} answers. Printed page numbers equal PDF viewer pages for pages 4 to 32.`);
out.push("");
out.push(`> ${meta.disclaimer}`);
out.push("");
let cat = "";
for (const f of faqs) {
  if (f.category !== cat) {
    cat = f.category;
    out.push(`## ${cat}`);
    out.push("");
  }
  const printed = f.source.printed_page === null ? "cover" : `printed page ${f.source.printed_page}`;
  out.push(`### ${f.id} — ${f.question}`);
  out.push("");
  out.push(f.answer);
  out.push("");
  out.push(`*Source:* ${f.source.section}, rule ${f.source.rule}, ${printed}, PDF page ${f.source.pdf_page}. [Open the PDF at this page](${link(f.source.pdf_page)})`);
  out.push("");
}
writeFileSync("data/faqs.md", out.join("\n"), "utf8");

// Simple counts, for the coverage table.
const bySection = {};
for (const f of faqs) bySection[f.source.section] = (bySection[f.source.section] || 0) + 1;
console.log(`CSV rows: ${faqs.length}. Markdown headings: ${faqs.length}.`);
console.log(bySection);
