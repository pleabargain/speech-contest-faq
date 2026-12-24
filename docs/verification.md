# Verification log

Date: 24 December 2026.
Source PDF: 33 pages, 504,112 bytes, obtained from toastmasters127.org (link in `data/faqs.json`).

## Method

1. I took the text of each of the 33 pages from the PDF file, one file per page.
2. I wrote each answer from the page it cites.
3. I ran `node tools/verify.mjs <page-text-dir>`. For every answer the script checks:
   - the answer is present and long enough,
   - the ID is unique and the category is one of the nine,
   - the section and rule fields are filled,
   - the page is in the range 1 to 33,
   - the printed page equals the PDF page, except on pages 1 to 3, which carry no printed number,
   - every number of two or more digits in the answer appears on the cited page,
   - the categories follow the required order.
4. I read each answer again against its page for meaning, not only for numbers: conditions, time limits, who may act, and exceptions.

## Result

- 166 answers checked.
- 0 failures.
- 0 numeric warnings.

## Fixes made during verification

1. `G-32` said "25 percent". The page prints "Twenty-five percent". The answer now matches the page.
2. `MR-10` cited page 4 for edition dates that are printed on the cover. The source now points to PDF page 1, and the answer no longer claims the item number is on that page.
3. Seven answers had a printed page that did not equal the PDF page. Each one now points to the page that holds the main rule text, and the other page is named in the rule field.

## Limits

- This is a check against the PDF, not a legal review. A contest official makes the final call.
- The app does not copy the rulebook. It paraphrases and links.
- Judge scoring criteria are in the Judge's Guides, not in this rulebook, so they are out of scope.
- I did not open the four "Additional Resources" links; I only quoted them from page 32.
