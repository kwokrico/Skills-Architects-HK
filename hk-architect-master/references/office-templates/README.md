# OFFICE template library

Use these standalone, editable HTML masters for office documents. Follow the current project procedure and use any form the user supplies. Otherwise, select the master by purpose and then by the requested language and script. If the user leaves the language unstated, use the language of the request where a matching variant exists. If the requested language or bilingual combination is unavailable, name the available variants and ask before substituting or translating.

- Use QMS Part 2 to register a project continuing from the Part 1 tender record. For a request to open a new project number or register a new variation order, use the standalone project registration form. Part numbers, form references and historical editions such as ISO 9001:2000 and ISO 14001:1996 in Part 3 reproduce the source-form conventions. Apply the current project procedure.
- Use FINF008 for internal job and fee-account closeout. For a contractual Practical Completion Certificate, follow the [practical completion certificate workflow](../../subskills/hk-practical-completion-snagging/hk-practical-completion-snagging.md#102-practical-completion-certificate) and the executed contract.

## Choose a master

Page counts apply to blank copies. Dimensions are width × height.

### Proposals and presentations

| Master | Purpose | Language and script | Page format |
|---|---|---|---|
| [A3 proposal](proposal-a3.html) | Image-led proposal cover | English | A3 landscape, 2 pages |
| [Expertise profile](expertise-profile.html) | Record staff experience, skills and endorsements | English | A4 portrait, 4 pages |
| [English presentation](presentation-en.html) | Prepare an English design presentation | English | 10 × 7.5 in landscape, 26 slides |
| [Bilingual presentation](presentation-bilingual.html) | Prepare a bilingual design presentation | English and Chinese, with mixed-script source prompts | 10 × 7.5 in landscape, 26 slides |

### Project setup and quality management

| Master | Purpose | Language and script | Page format |
|---|---|---|---|
| [Project data sheet](project-data-sheet.html) | Describe the project, particulars and scope of services | English | A4 portrait, 2 pages |
| [Project details](project-details.html) | Collect project, client, team, area and fee particulars | English with English and Chinese name fields | A4 portrait, 1 page |
| [Standalone project registration](project-registration.html) | Request a new project number or register a variation order | English with English and Chinese name fields | A4 portrait, 3 pages |
| [QMS Part 1 tender](qms-1-tender.html) | Record tender particulars, scope, programme, manpower and fees | English | A4 portrait, 2 pages |
| [QMS Part 2 project registration](qms-2-project-registration.html) | Continue the Part 1 record with registration and fee terms | English | A4 portrait, 2 pages |
| [QMS Part 3 project plan](qms-3-project-plan.html) | Record project planning, roles, attachments and design reviews | English | A4 portrait, 2 pages |

### Meetings and correspondence

| Master | Purpose | Language and script | Page format |
|---|---|---|---|
| [Meeting agenda](agenda.html) | Set meeting particulars and agenda items | English | A4 portrait, 2 pages |
| [English minutes](minutes-en.html) | Record attendance, distribution and assigned actions | English | A4 portrait, 1 page |
| [Bilingual minutes](minutes-bilingual.html) | Record bilingual meeting particulars and actions | English and Simplified Chinese | A4 portrait, 2 pages |
| [English letterhead](letterhead-en.html) | Prepare external correspondence | English | A4 portrait, 1 page |
| [Chinese letterhead](letterhead-zh.html) | Prepare external correspondence | Simplified Chinese | A4 portrait, 1 page |
| [English fax](fax-en.html) | Send a facsimile with transmission details | English | A4 portrait, 1 page |
| [Chinese fax](fax-zh.html) | Send a facsimile with transmission details | Simplified Chinese with a Traditional Chinese confidentiality notice | A4 portrait, 2 pages |
| [Memo](memo.html) | Issue an internal memorandum | English | A4 portrait, 2 pages |
| [Acknowledgement receipt](acknowledgement-receipt.html) | Record document delivery, collection and acknowledgement | English | A4 portrait, 3 slips on 1 sheet |

### Fees, time and project administration

| Master | Purpose | Language and script | Page format |
|---|---|---|---|
| [English invoice](invoice-en.html) | Issue a fee invoice and payment instructions | English | A4 portrait, 1 page |
| [Chinese invoice](invoice-zh.html) | Issue a fee invoice and payment instructions | Simplified Chinese | A4 portrait, 1 page |
| [English credit note](credit-note-en.html) | Issue a fee credit against a referenced invoice | English | A4 portrait, 1 page |
| [Chinese credit note](credit-note-zh.html) | Issue a fee credit against a referenced invoice | Simplified Chinese with Traditional Chinese wording | A4 portrait, 1 page |
| [Monthly timesheet](monthly-timesheet.html) | Record working time, overtime and leave | English | A4 landscape, 1 page |
| [Local transport](local-transport.html) | Record local journeys and reimbursement | English | A4 portrait, 1 page |
| [Site visit, travel and expenses](site-visit-travel-and-expenses.html) | Record business travel, time charges and expenses | English | A4 portrait, 2 pages |
| [Original contract loan](original-contract-loan.html) | Record approved borrowing and return of original contracts | English | A4 portrait, 1 page |
| [Job completion](job-completion.html) | Record internal finalisation, fee balances and file closure | English | A4 portrait, 1 page |

### Filing and dispatch

| Master | Purpose | Language and script | Page format |
|---|---|---|---|
| [English address labels](address-label-en.html) | Print four separately addressed labels | English | A4 landscape, 4 labels on 1 sheet |
| [Chinese address labels](address-label-zh.html) | Print four separately addressed labels | Simplified Chinese | A4 landscape, 4 labels on 1 sheet |
| [English envelope](envelope-en.html) | Address an envelope | English | 220 × 110 mm landscape, 1 page |
| [Chinese envelope](envelope-zh.html) | Address an envelope | Chinese with Simplified and Traditional characters | 220 × 110 mm landscape, 1 page |
| [Box file labels](box-file-label.html) | Label box-file spines | English | A4 portrait, 1 sheet |
| [General CD case insert](cd-case-general.html) | Label general-purpose disc case panels and spines | English | 10 × 5 in landscape, 1 page |
| [Project CD case insert](cd-case-project.html) | Label project disc case panels and spines with a cover image | English | 10 × 5 in landscape, 1 page |
| [CD labels](cd-label.html) | Label discs on the source stock layout | English | A4 portrait, 1 sheet |
| [Complimentary slip](complimentary-slip.html) | Enclose a short complimentary note | English | A4 portrait, 1 sheet |
| [Summary sheet](summary-sheet.html) | Summarise a document or enclosure | English | A4 portrait, 1 page |

## Fill and save a working copy

1. Copy the chosen master to the task output location before editing. Open the copy or edit its UTF-8 HTML. Fill only supplied or confirmed information. Keep the field prompts, empty amount cells, unchecked boxes and signature spaces available where information is missing.
2. Write text into the corresponding `data-field` element with `textContent` or HTML-escape it before inserting it in markup. For example, type A & B in the browser or save `A &amp; B` in the HTML. Keep shared values such as the project number consistent across the copy. Scope independent entries to their own row, receipt, label or slide even when the field names match.
3. Keep totals open when any required input is missing. Calculate totals only from supplied data in the stated units and currencies. Keep payment and approval fields visible for completion and preserve OFFICE as the practice name.
4. Save the filled values in the HTML file. In a browser, use **Save filled copy** where offered. Otherwise, serialize the edited HTML to the working file or edit that file directly. In serialized markup, store a selected checkbox with the `checked` attribute and remove it when cleared. Reopen the saved file and verify the entered values and choices before printing.
5. Use the master’s page size, actual size (100%), background graphics on and browser headers and footers off. For fixed stock, run **Check text fit** where offered. Shorten or reflow the reported value and repeat until the check passes. For the acknowledgement receipt, inspect the signature, return details and every populated cell at actual size and correct any overlap before issue. Use the correct stock and check alignment on the intended printer before issuing a batch.

For the project CD case, use an approved local PNG or JPEG. In the working HTML, find the element with `data-field="cover-image"` and append `background-image:url(data:image/png;base64,BASE64_DATA);` to its `style` attribute. Replace `BASE64_DATA` with the full base64 encoding of the image file and use `image/jpeg` for a JPEG. Save and reopen the working copy offline. Print with background graphics on and check the crop within the square frame.

For the proposal and slide decks, select the image slot and choose the supplied local image, then use **Save filled copy** to retain it in the working HTML. If editing the HTML directly, embed the image as a data URL in the slot so it survives offline. Keep captions with their images and retain slide order. Check any text-fit warnings, then verify the printed slide and its caption. Divider slide numbers accept one digit from 1 to 9.

## Continue long documents and tables

For letters, memos, meeting records and other narrative documents, split long content into individually editable paragraphs or table rows. Add as many intentional continuation sections as needed. Copy the relevant heading, reference, date and table column headings to each section and update the page numbers. In a letter, keep the closing and signature block with the final part. If a section prints across two pages, move whole paragraphs or rows into an additional headed section and print again. Confirm that every printed page has a heading and that all content survived.

For a correspondence master with `section + section { break-before: page }`, this pattern can follow the first section. Retain the master’s print CSS, use its type and spacing, and repeat the heading and project details in the source language.

```html
<section aria-labelledby="letter-page-2">
  <h2 id="letter-page-2">Letter continued</h2>
  <p>Ref <span data-field="reference" contenteditable="plaintext-only">PR-018</span></p>
  <p>Date <span data-field="date" contenteditable="plaintext-only">2 December 2026</span></p>
  <p>Page <span data-field="page-number" contenteditable="plaintext-only">2 of 3</span></p>
  <p data-field="body-paragraph" contenteditable="plaintext-only">A &amp; B confirmed the revised drawing list.</p>
  <p data-field="body-paragraph" contenteditable="plaintext-only">The updated issue schedule follows.</p>
</section>
```

For the registration and QMS masters, clone the matching `template[data-continuation]` section after the fixed pages. Populate `project-number`, `phase-reference` and `continuation-sequence` wherever shown. Clone `tbody tr[data-repeat]` with distinct `data-row` identifiers and fill fields within each row. Use `design-review-programme` for the Part 3 review programme. Carry the supplied `building-cost-estimate` from Part 2 into Part 3 consistently. Print the saved copy and verify that the identifiers and column headings appear on every continuation page.
