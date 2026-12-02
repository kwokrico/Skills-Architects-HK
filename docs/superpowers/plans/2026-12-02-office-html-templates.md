# OFFICE HTML templates implementation plan

> **For agentic workers:** Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task by task. Use the checkboxes to track work.

**Goal** — Give the HK Architect skill 38 reusable, editable and printable OFFICE documents covering architectural project work, filing and dispatch.

**Architecture** — Keep one standalone HTML master per approved source and one Markdown index inside the distributed skill. The master skill and the office IMS topic lead to the same index. A future task copies and fills a master at its output location.

**Tech stack** — UTF-8 HTML, embedded CSS and local fonts. Use a local Chromium browser for printing, Poppler for visual comparisons, and Python with pypdf for PDF page counts and dimensions. Authoring and verification tools run outside the distributed templates.

**Spec** — [Approved design and exact source-to-master schedule](../specs/2026-12-02-office-html-templates-design.md). Approved 2 December 2026. Match source filenames using this schedule, including original spellings.

## Global constraints

- Each master contains its own print styles and works offline. Copying a single HTML file to an empty directory must preserve its layout and field values.
- Use literal `OFFICE` wherever the source identifies the practice, in every language, including issuer, payee, footer, signature block and former logo positions. Use editable placeholders for private or sample data. Retain the original language, roles, units, form references, choices and approval sequence.
- Inspect every source page before authoring. Match the blank copy to its source dimensions, orientation, layout and page count. Permit continuation in filled text documents. Correct overflow in fixed-size items before issue.
- Keep blank amounts, checkboxes and signatures visibly available for completion. Use only supplied or confirmed data when filling a copy.
- Work from the local originals. Keep source PDFs, private source extracts, temporary prints and review images outside the distributed library. Commit only the files or hunks belonging to each completed task.

## Review focus

| Case | Expected result | Task |
|---|---|---|
| Bilingual action item continues past a page | Both scripts print legibly, headings repeat and the last item survives save and reopen. | 1 |
| New variation order, QMS registration or practical completion | The first two reach distinct registration masters. A certificate request reaches the relevant contract workflow. | 2, 6 |
| Partial fee data or old payee details | Missing inputs leave totals open. Supplied amounts reconcile, and only OFFICE appears as the practice. | 3 |
| Physical stock or a long addressee | Actual-size printing preserves label positions, disc geometry and window placement where present. Overset text is detected and corrected. | 4 |
| Image-based slide with a replacement picture | Image slot, caption and slide sequence survive in the saved bilingual deck without an external image request. | 5 |

## Files and working conventions

The source directory is `hk_s_reference/Office_Template/MS Office Templates/`. All HTML filenames in tasks 1–5 are under `hk-architect-master/references/office-templates/`. Tasks 1–5 each own their listed files. Task 6 owns the index and the two navigation edits.

Use an element with a stable `data-field` value, such as `project-number`, for each fillable value. Persist supplied text as escaped HTML text, including repeated fields. For a filled checkbox, persist its checked state in the saved markup. Give repeated independent items their own row or cell scope. Use source-language prompts and structural HTML tables. Fixed graphics such as the ring on a disc label may use locally defined geometry. Use neutral image placeholders and embed a user-supplied replacement image in the working copy. A whole-page PDF image cannot serve as an editable master.

## Verification cycle for each batch

1. Use the spec's schedule to pair each assigned filename with its PDF. Before creating it, record the expected source page count, page boxes, field checklist and any physical alignment landmarks in a local review worksheet. Mark missing masters as pending. Use `pdfinfo -box "source.pdf"` for page data and `pdftoppm -r 144 -png "source.pdf" "source-page"` to inspect layouts. Give each source its own temporary directory.
2. Open the finished master from a local file in a fresh browser context. Print using the CSS page size, scale 1, background graphics enabled and browser headers/footers disabled. With Playwright these PDF options are `preferCSSPageSize: true, scale: 1, printBackground: true, displayHeaderFooter: false`. Record any network requests. Expect zero requests to remote hosts.
3. Compare printed and source page counts, orientation and visible page-box dimensions. Use a 1 PDF point tolerance for browser page-size rounding. At 144 dpi inspect corresponding pages side by side for fields, Chinese glyphs, spacing, continuation headers and alignment. Compare stock landmarks by overlay at actual size with a 1 mm tolerance. Resolve or document any discrepancy before marking a batch accepted. These tolerances are implementation choices for comparing digital prints.
4. Inspect the HTML source, printed text and rendered graphics. Check headers, comments, metadata, alternative text, links, payee instructions and embedded artwork for source identities, including whitespace-split names, Chinese variants and contact domains. Confirm each original identity location now shows OFFICE. Verify private names, accounts, project identities and dates have become fields. Keep search terms derived from the local sources in review tooling only.
5. Save each batch's filled example outside the library. Reopen it from disk and print it. Check values, repeated fields, print legibility and unchanged master content. Record checks by filename and page. Commit the batch after these checks pass.

### Task 1 · Meetings and correspondence

**Create 9 masters** — `agenda.html`, `minutes-en.html`, `minutes-bilingual.html`, `letterhead-en.html`, `letterhead-zh.html`, `fax-en.html`, `fax-zh.html`, `memo.html`, `acknowledgement-receipt.html`.

- [ ] Record the baseline for 13 source pages. In the order above the counts are 2, 1, 2, 1, 1, 1, 2, 2 and 1. Inspect the repeated receipt positions on its single sheet.
- [ ] Build the masters using the field convention above. Retain the distinct English and bilingual minutes layouts, the Chinese fax continuation and the receipt acknowledgement/signature fields.
- [ ] Fill bilingual minutes with consecutive numbered actions until at least one new page is needed. Include Chinese and an ampersand in an action. Verify attendance, apologies, distribution, item, description, owner and due date, repeated headings and the final item. Check all nine blank masters with the batch cycle.

### Task 2 · Project setup and quality management

**Create 6 masters** — `project-data-sheet.html`, `project-details.html`, `project-registration.html`, `qms-1-tender.html`, `qms-2-project-registration.html`, `qms-3-project-plan.html`.

- [ ] Record the baseline of 12 pages, respectively 2, 1, 3, 2, 2 and 2. Identify fields carried forward between the three QMS parts.
- [ ] Reproduce the narrative prompts on the project data sheet, team and project fields on the details form, and new-project and variation-order options on standalone registration. Preserve QMS part numbers and field sequence.
- [ ] Fill a QMS Part 2 copy with a fictional project number and client supplied as test inputs. Verify carried-forward values at every occurrence and that unchecked options stay blank. Run the six-master batch cycle.

### Task 3 · Fees, time and project administration

**Create 9 masters** — `invoice-en.html`, `invoice-zh.html`, `credit-note-en.html`, `credit-note-zh.html`, `monthly-timesheet.html`, `local-transport.html`, `site-visit-travel-and-expenses.html`, `original-contract-loan.html`, `job-completion.html`.

- [ ] Record the ten-page baseline. The site-visit form has two pages. The monthly timesheet has one landscape page. Identify financial total fields and record their units or currencies.
- [ ] Build the masters. Preserve project and invoice references, billing and approval roles, timesheet day columns, original-contract custody fields and closeout confirmations. Replace payment coordinates and named system references with labelled values.
- [ ] Prepare a Chinese invoice with supplied test amounts of HK$100 and HK$250. Verify HK$350 where the source calls for a summed amount. Repeat with one required amount missing and verify the total remains open. Confirm OFFICE in the payee position and check the saved and printed payment block for legacy details. Run the batch cycle.

### Task 4 · Filing and dispatch

**Create 10 masters** — `address-label-en.html`, `address-label-zh.html`, `envelope-en.html`, `envelope-zh.html`, `box-file-label.html`, `cd-case-general.html`, `cd-case-project.html`, `cd-label.html`, `complimentary-slip.html`, `summary-sheet.html`.

- [ ] Measure each one-page original. The address-label sheets are landscape. The envelope page boxes measure about 623.6 × 311.9 points and both CD inserts measure 720 × 360 points. Take exact coordinates, repeated positions and disc or fold geometry from the respective original.
- [ ] Recreate the measured layouts. Inspect the CD label visually even if text extraction is empty. Preserve distinct general and project CD case inserts.
- [ ] Fill different cells on a label sheet with identifiable test recipients. Include a long Chinese address. Resolve overflow in the working copy, then check that adjacent cells, margins and any cut marks stay in position. Apply the stock overlay check to the physical items and run the batch cycle for all ten.

### Task 5 · Proposals and presentations

**Create 4 masters** — `proposal-a3.html`, `expertise-profile.html`, `presentation-en.html`, `presentation-bilingual.html`.

- [ ] Record the 58-page baseline. The proposal has two landscape A3 pages, the profile has four portrait pages, and each presentation has 26 pages at 720 × 540 points. Consult the English and bilingual presentation guides in the source root to interpret image-only slide layouts.
- [ ] Rebuild every page in order. Keep section breaks, profile matrices, image slots and captions associated with the correct panels. Use editable, locally rendered text even where the source flattened it.
- [ ] Replace one picture in a bilingual deck with a neutral local test image and add a long bilingual caption. Save, reopen offline and print. Verify image persistence, caption fit, OFFICE, glyphs, and one slide per page. Check all 52 blank slides against their corresponding originals as part of the batch cycle.

### Task 6 · Adopt the library in the skill

**Create** `hk-architect-master/references/office-templates/README.md`. **Modify** `hk-architect-master/SKILL.md` beside its office IMS routing entry, and `hk-architect-master/subskills/hk-office-ims/hk-office-ims.md` under “Control a procedure, issue or record”.

- [ ] Build the index with one row per approved master. Give its purpose, actual source language, physical page format and relative HTML link. Describe copying, filling, escaping text, keeping repeated fields consistent, calculating totals only with sufficient inputs, and saving the result to the task output.
- [ ] Link the master skill and the IMS topic to that index. Route by purpose and language, honour a supplied project form, and ask before using a different language or translating. Explain the choice between QMS Part 2 and standalone registration, and between fee closeout and a practical completion certificate.
- [ ] Reconcile the set of HTML links, the files in the library and the spec's scheduled masters. All three sets must match with 38 unique entries. The blank printed masters must account for 103 pages. Check both navigation links in a copy of the skill package without the source PDFs.
- [ ] Start at the master skill and deliver five working copies from sample prompts: overflowing bilingual minutes, a Chinese invoice, QMS Part 2 following tender, a bilingual deck with a supplied image, and address labels. Reopen and print each output. Confirm a request for a new variation order leads to standalone registration, a certificate request reaches the contract workflow, a supplied project form takes precedence, and a missing language variant prompts clarification.
- [ ] Record the outcome of each check, fix any failures and rerun the affected checks. Commit the index and the two scoped navigation edits. Report the master count, page count, routing outcomes and any limits on physical printer verification.
