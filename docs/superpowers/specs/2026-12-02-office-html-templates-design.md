# OFFICE templates for architectural practice

Design for approval · 2 December 2026

## What the skill should deliver

When a Hong Kong architectural project team asks for a standard office document, the skill selects the matching master, makes a working copy, and fills it with the information supplied. The user gets a standalone HTML file they can edit and print. For example, a bilingual minutes request should produce the bilingual minutes layout, with attendance, distribution, and an item table for description, action and due date. An address-label request should produce the original label arrangement at its physical print size.

## Approaches and decision

Rico selected all 38 masters. The 28 direct-practice documents cover project work from tender to closeout. The ten filing and dispatch documents add envelopes, address labels, file and disc labels, CD inserts, a complimentary slip and a summary sheet. The narrower 28-document option would have required separate layouts for these supporting tasks. The acknowledgement receipt is counted once, under correspondence.

Of the 55 source PDFs, 38 supply masters, two presentation guides explain slide layouts, two files in `SS` duplicate those guides, and 13 cover general office administration. Use the guides when interpreting their matching decks. Only the 38 rows below produce HTML masters.

## Library and selection

Proposed home within the distributed skill package: `hk-architect-master/references/office-templates/`. Put the masters and a single Markdown index there. Add a short entry in the master skill for producing an office document, and a link from the existing office IMS topic where it discusses controlled records. The index gives each master a task description, source language, page format and relative link. The library should work when the skill package is copied away from the source PDFs.

Choose by document purpose first, then requested language. Use the request language where a matching variant exists. Show the available language if the requested variant is missing and ask before substituting or translating it. Keep the standalone project registration and QMS Part 2 distinct. Use Part 2 when continuing the QMS tender record, and standalone registration for a new project number or variation order. Distinguish a fee-account closeout from a contractual certificate of practical completion. Where a user supplies a project-specific form, follow that explicit choice.

## Source-to-master schedule

The source filenames are relative to `hk_s_reference/Office_Template/MS Office Templates/`. The HTML filenames are relative to the proposed skill library.

| Task family | Source PDF | HTML master |
|---|---|---|
| Proposals and presentations | `A3_proposal.pdf` | `proposal-a3.html` |
| Proposals and presentations | `Expertise Profile R2.pdf` | `expertise-profile.html` |
| Proposals and presentations | `PowerPoint Presentation (English).pdf` | `presentation-en.html` |
| Proposals and presentations | `PowerPoint Presentation (Bilingual).pdf` | `presentation-bilingual.html` |
| Project setup and quality management | `Project Data Sheet.pdf` | `project-data-sheet.html` |
| Project setup and quality management | `Project Details R1.pdf` | `project-details.html` |
| Project setup and quality management | `ProjectRegistration.pdf` | `project-registration.html` |
| Project setup and quality management | `QMS Form-Part 1-Tender Form.pdf` | `qms-1-tender.html` |
| Project setup and quality management | `QMS Form-Part 2-Project Reg Form.pdf` | `qms-2-project-registration.html` |
| Project setup and quality management | `QMS Form-Part 3-Project Plan Form.pdf` | `qms-3-project-plan.html` |
| Meetings and correspondence | `Agenda.pdf` | `agenda.html` |
| Meetings and correspondence | `Minutes_Eng R2.pdf` | `minutes-en.html` |
| Meetings and correspondence | `Minutes_Bilingual R2.pdf` | `minutes-bilingual.html` |
| Meetings and correspondence | `Letterhead Eng R1.pdf` | `letterhead-en.html` |
| Meetings and correspondence | `Letterhead SChi R2.pdf` | `letterhead-zh.html` |
| Meetings and correspondence | `Fax Eng R2.pdf` | `fax-en.html` |
| Meetings and correspondence | `Fax SChi R3.pdf` | `fax-zh.html` |
| Meetings and correspondence | `Memo R2.pdf` | `memo.html` |
| Meetings and correspondence | `Acknowledgement Receipt.pdf` | `acknowledgement-receipt.html` |
| Fees, time and project administration | `Invoice R2.pdf` | `invoice-en.html` |
| Fees, time and project administration | `Invoice SChi R2.pdf` | `invoice-zh.html` |
| Fees, time and project administration | `Credit Note Eng R2.pdf` | `credit-note-en.html` |
| Fees, time and project administration | `Credit Note SChi R2.pdf` | `credit-note-zh.html` |
| Fees, time and project administration | `Time Sheet.pdf` | `monthly-timesheet.html` |
| Fees, time and project administration | `Local Transport R1.pdf` | `local-transport.html` |
| Fees, time and project administration | `OverseaTravel R1.pdf` | `site-visit-travel-and-expenses.html` |
| Fees, time and project administration | `FINF011 - Original Contract Borrow Form_H01.pdf` | `original-contract-loan.html` |
| Fees, time and project administration | `FINF008 - Job Completion Form_H01.pdf` | `job-completion.html` |
| Filing and dispatch | `Address Label R1.pdf` | `address-label-en.html` |
| Filing and dispatch | `Address Lavel SChi.pdf` | `address-label-zh.html` |
| Filing and dispatch | `Envelope_Eng.pdf` | `envelope-en.html` |
| Filing and dispatch | `Envelope_SChi.pdf` | `envelope-zh.html` |
| Filing and dispatch | `Box File Label.pdf` | `box-file-label.html` |
| Filing and dispatch | `CD Case Insert - General.pdf` | `cd-case-general.html` |
| Filing and dispatch | `CD Case Insert - Project.pdf` | `cd-case-project.html` |
| Filing and dispatch | `CD Label.pdf` | `cd-label.html` |
| Filing and dispatch | `Complimentary Slip.pdf` | `complimentary-slip.html` |
| Filing and dispatch | `Summary.pdf` | `summary-sheet.html` |

## Reproducing the originals

- Inspect each page visually before authoring. Record its dimensions, orientation, section order, fields, table headings, repeated items and continuation-page treatment. Use the rendered page to resolve image-only elements, labels and Chinese characters. Preserve the language and script actually printed, including mixed-script passages in a source marked SChi.
- Rebuild text, lines, checkboxes, tables and image slots in editable HTML. Each master contains its own print styles and works offline. Use a local font stack with Chinese coverage. The two presentation masters each contain the complete 26-slide sequence, with one slide per printed page. Use neutral, replaceable image areas for sample project photographs. Retain captions and their relationship to the images.
- Use print dimensions taken from the PDF, including the A3 proposal, envelopes, label stock and CD inserts. Preserve the number and placement of slips or labels per sheet, folds, cut marks, and disc openings where present. Keep text within the printable area when printed at actual size, with browser headers and footers disabled.
- For a blank master, match the source pagination and table structure. For a completed narrative or table, support continuation sheets with repeated headings. For physically constrained items such as labels or slides, flag an overlong entry during preparation and adjust the working copy before issuing it. Never silently cut text to fit.
- Use literal `OFFICE` wherever the source identifies the practice, including Chinese and bilingual pages, signatures, issuer and payee names. Replace logos and wordmarks with plain `OFFICE` where an identifier belongs. Replace addresses, domains, telephone numbers, bank details, named staff, signatures, sample clients, projects and dates with editable fields. Keep role names, units, approval steps and meaningful form references. Turn office-specific system names, contacts and policy values into labelled fields where applicable. Check visible pages and HTML source, including metadata, comments, alternative text, links and image content.

## Editing a copy

Use ordinary UTF-8 HTML with consistent field identifiers and readable placeholder text in the source language. For example, an invoice has separate fields for office name, office address, project number, payment account and invoice amount. Populate text with HTML escaping. Repeated roles such as project number stay consistent across the working copy. Store the filled file at the task's output location. Editing the saved HTML and reopening it must reproduce the filled values. Browser-only autosave, an online form service and a template-management application are outside this design.

Keep blank amounts, checkboxes and signatures visibly available for completion. When preparing a filled copy, use only supplied or confirmed data. Calculate totals from supplied entries where the source has totals; leave the total open if necessary inputs are missing. Preserve the source role and meaning for financial and contract forms.

## Acceptance before adoption

1. Reconcile the index against the 38 rows above. Every link resolves to one standalone master. Both QMS and standalone registration must be selectable through the master skill.
2. Open and print every blank master locally. Compare every printed page with the corresponding source for content, language, dimensions, orientation, pagination, headings and alignment. For labels, slips and media stock, compare individual cell positions, repeat count and cut geometry at 100% scale. Record page and dimensional discrepancies and resolve them before adoption.
3. Review visible and hidden content for original branding in English or Chinese, including split text, logos, URLs and payment instructions. Use only neutral assets and verify that no master makes external requests. Confirm the literal office name on every language variant where it appears.
4. Exercise representative future tasks from the skill entry point: bilingual minutes with enough rows to continue, a Chinese invoice, QMS project registration, a bilingual presentation with a replacement image, and a sheet of address labels. Save and reopen each working copy, then print it. Check that the supplied values persist, the masters stay reusable, Chinese text renders, and rows or captions remain legible.

The builder may choose CSS, font fallbacks and visual comparison tools to suit the local environment. The approved scope, the original document structure and the literal OFFICE identity govern those choices.
