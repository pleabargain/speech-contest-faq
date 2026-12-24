# Speech Contest Rulebook FAQ

A small public web app. Contest officials and contestants search the Toastmasters Speech Contest Rulebook and find the rule, the page, and a link that opens the PDF at that page.

**Live app:** <https://speech-contest-faq.vercel.app>
**Rulebook:** Speech Contest Rulebook, July 1, 2026 to June 30, 2027. Item 1171, Rev. 12/2025.
**Answers:** 166, in nine categories.

> Unofficial study aid. Not affiliated with or endorsed by Toastmasters International. The official rulebook prevails.

## Where the data lives

All answers are in `data/faqs.json`. The page code does not contain any rule text. Each answer has this shape:

```json
{
  "id": "G-65",
  "category": "General Rules",
  "question": "What is the time limit for International, Humorous, and Online speeches?",
  "answer": "Five to seven minutes ...",
  "source": { "section": "General Rules ...", "rule": "6.E.1", "printed_page": 15, "pdf_page": 15 }
}
```

`meta.pdf.url` holds the rulebook link. The app adds `#page=N` from `pdf_page`. `printed_page` may be `null` on pages 1 to 3, which carry no printed number.

The generated files `data/faqs.csv` and `data/faqs.md` come from the JSON. Do not edit them by hand.

## Run it locally

There is no build step and no dependencies.

```sh
cd speech-contest-faq
python -m http.server 8099
# open http://127.0.0.1:8099
```

Any static file server works. Opening `index.html` from disk will not work, because the browser blocks the JSON fetch on `file://`.

## Deploy

The site is plain static files: `index.html`, `assets/`, `data/`. 

- Vercel: `vercel deploy --prod` (the project has no settings; the root is the public folder).
- Or upload the folder to any static host, such as Netlify Drop or GitHub Pages.

## Checks

```sh
python tools/extract-pdf-pages.py "path/to/rulebook.pdf" /tmp/rb    # once, for verification (needs pypdf)
node tools/verify.mjs /tmp/rb                                     # answers against the cited pages
node tools/build-exports.mjs                                      # rebuild CSV and Markdown
```

`tools/verify.mjs` fails if an ID repeats, a category is unknown, a page is out of range, a printed page and PDF page disagree, or a number in an answer is not on the cited page.

## How to update for a new rulebook

1. Download the new edition (new Item 1171). Do not commit the PDF; it is copyrighted.
2. Update `meta` in `data/faqs.json`: `edition`, `revision`, `pdf.url`, `pdf.pages`.
3. Read the new PDF and compare each rule with the answers. Add, change, or delete answers. Keep the ID stable when the question stays the same, so shared links keep working.
4. Run the three checks above.
5. Deploy.

## Layout

| Path | Contents |
|---|---|
| `index.html` | Page shell and footer disclaimer |
| `assets/app.js` | Search, category filter, share links, CSV, print |
| `assets/styles.css` | Styles, including the print view |
| `data/faqs.json` | All answers and sources |
| `data/faqs.csv`, `data/faqs.md` | The same answers, for download |
| `docs/section-map.md` | Every section with page numbers |
| `docs/coverage.md` | Answers per section, and what the book leaves open |
| `docs/verification.md` | How each answer was checked |
| `tools/` | PDF page extractor, verifier, export builder |

## Privacy

No login. No cookies. No analytics. No data collection. The only network request is for `data/faqs.json` from this site, plus the PDF link when a reader clicks it.

## Copyright

The rulebook and its forms belong to Toastmasters International. This project links to the official PDF and does not copy it. There is no Toastmasters logo and no Toastmasters brand styling.
