/* Speech Contest Rulebook FAQ. No tracking, no cookies, no network calls except faqs.json. */
(() => {
  "use strict";

  const listEl = document.getElementById("list");
  const searchEl = document.getElementById("search");
  const catEl = document.getElementById("category");
  const statusEl = document.getElementById("status");
  const emptyEl = document.getElementById("empty");
  const countNote = document.getElementById("count-note");

  let DATA = null;
  let faqs = [];
  let pdfBase = "";

  const norm = (s) =>
    String(s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const pageLabel = (src) => {
    if (src.printed_page === null || src.printed_page === undefined) return "cover, no page number";
    if (src.printed_page === src.pdf_page) return `page ${src.printed_page}`;
    return `printed page ${src.printed_page}, PDF page ${src.pdf_page}`;
  };

  const pdfLink = (page) => `${pdfBase}#page=${page}`;

  /* ---------- render ---------- */
  function card(f) {
    const s = f.source;
    const id = esc(f.id);
    return `
      <article class="faq" id="${id}" data-id="${id}" aria-labelledby="q-${id}">
        <p class="faq-meta">
          <span class="tag">${esc(f.category)}</span>
          <span>${id}</span>
        </p>
        <h2 id="q-${id}">${esc(f.question)}</h2>
        <p class="answer">${esc(f.answer)}</p>
        <p class="source">
          <span>${esc(s.section)}</span>
          <span class="rule">Rule ${esc(s.rule)}</span>
          <span>${esc(pageLabel(s))}</span>
          <a href="${esc(pdfLink(s.pdf_page))}" target="_blank" rel="noopener noreferrer">Open PDF at this page</a>
          <button type="button" class="copy" data-copy="${id}">Copy link</button>
        </p>
      </article>`;
  }

  function render() {
    const q = norm(searchEl.value.trim());
    const terms = q.split(/\s+/).filter(Boolean);
    const cat = catEl.value;

    const shown = faqs.filter((f) => {
      if (cat && f.category !== cat) return false;
      if (!terms.length) return true;
      const hay = norm(
        [f.id, f.category, f.question, f.answer, f.source.section, f.source.rule, f.source.printed_page, f.source.pdf_page].join(" ")
      );
      return terms.every((t) => hay.includes(t));
    });

    listEl.innerHTML = shown.map(card).join("");
    emptyEl.hidden = shown.length !== 0;
    statusEl.textContent =
      terms.length || cat
        ? `Showing ${shown.length} of ${faqs.length} answers.`
        : `Showing all ${faqs.length} answers.`;
  }

  /* ---------- deep links ---------- */
  function targetIdFromHash() {
    const raw = location.hash.replace(/^#/, "");
    if (!raw) return "";
    const id = raw.replace(/^faq-/, "").toUpperCase();
    return faqs.some((f) => f.id === id) ? id : "";
  }

  function focusTarget(id, scroll) {
    document.querySelectorAll(".faq.is-target").forEach((n) => n.classList.remove("is-target"));
    const el = document.getElementById(id);
    if (!el) return false;
    el.classList.add("is-target");
    if (scroll) el.scrollIntoView({ block: "start" });
    return true;
  }

  function openFromHash() {
    const id = targetIdFromHash();
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) {
      // The answer is filtered out: clear the filters first.
      searchEl.value = "";
      catEl.value = "";
      render();
    }
    focusTarget(id, true);
  }

  /* ---------- CSV ---------- */
  function toCsv() {
    const rows = [["ID", "Category", "Question", "Answer", "Section", "Rule", "Printed page", "PDF page", "PDF link"]];
    for (const f of faqs) {
      rows.push([
        f.id,
        f.category,
        f.question,
        f.answer,
        f.source.section,
        f.source.rule,
        f.source.printed_page === null ? "" : f.source.printed_page,
        f.source.pdf_page,
        pdfLink(f.source.pdf_page)
      ]);
    }
    return rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
  }

  function downloadCsv() {
    const blob = new Blob(["\ufeff" + toCsv()], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "speech-contest-faq.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- share ---------- */
  async function copyLink(id) {
    const url = `${location.origin}${location.pathname}#${id}`;
    history.replaceState(null, "", `#${id}`);
    focusTarget(id, false);
    try {
      await navigator.clipboard.writeText(url);
      statusEl.textContent = `Link to ${id} copied.`;
    } catch {
      statusEl.textContent = `Link: ${url}`;
    }
  }

  /* ---------- start ---------- */
  async function init() {
    const res = await fetch("data/faqs.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("Cannot load data/faqs.json");
    DATA = await res.json();
    faqs = DATA.faqs;
    pdfBase = DATA.meta.pdf.url;

    for (const link of [document.getElementById("pdf-link"), document.getElementById("pdf-link-2")]) {
      link.href = pdfBase;
    }
    document.getElementById("edition").textContent = `${DATA.meta.title} · ${DATA.meta.edition} · Item ${DATA.meta.item}`;
    countNote.textContent = `${faqs.length} answers`;

    for (const c of DATA.meta.categories) {
      const o = document.createElement("option");
      o.value = c;
      o.textContent = c;
      catEl.appendChild(o);
    }

    render();
    openFromHash();

    searchEl.addEventListener("input", render);
    catEl.addEventListener("change", render);
    document.getElementById("csv").addEventListener("click", downloadCsv);
    document.getElementById("print").addEventListener("click", () => {
      searchEl.value = "";
      catEl.value = "";
      render();
      window.print();
    });
    document.getElementById("reset").addEventListener("click", () => {
      searchEl.value = "";
      catEl.value = "";
      history.replaceState(null, "", location.pathname);
      render();
      document.querySelectorAll(".faq.is-target").forEach((n) => n.classList.remove("is-target"));
      searchEl.focus();
    });

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("button.copy");
      if (btn) copyLink(btn.dataset.copy);
    });

    window.addEventListener("hashchange", openFromHash);
  }

  init().catch((err) => {
    listEl.innerHTML = `<p class="empty">The answer list did not load. ${esc(err.message)}</p>`;
  });
})();
