# HK Architect Revision Atlas — pilot implementation plan

**Design draft · 28 November 2026.** Read alongside the [pilot specification](SPEC.md). The three mockups below are review artifacts. The file map, commands and tasks describe future implementation.

**Goal.** Let a student revise by subject or by HKIA/ARB paper, answer an original practice question, inspect the evidence, and resume later. Both routes lead to one published lesson and one revision history.

**Proposed architecture.** Generate ordinary linked pages from a small reviewed content catalogue. Reuse the repository's Python environment for generation. Use CSS for layout and small browser modules for filters, practice and local progress. This gives each lesson a direct URL that works under a project subdirectory and keeps the reading pages usable while scripts load. The pilot requires no account or server-side database.

## Design for review

| Mockup | Decision to review |
|---|---|
| [Home on desktop and phone](mockups/01-home.png) | A building section identifies **By topic**. A stack of papers identifies **By paper**. The cards have equal typographic weight and sit above personal revision history. On a 375 px phone both choices appear before the student scrolls. |
| [Topic and paper paths](mockups/02-two-paths.png) | A topic starts with a study question. A paper starts with the basis for its mapping and separates lecture-backed lessons from further reading. The lesson title **Occupation permits** is identical in both lists. |
| [Shared lesson and answer review](mockups/03-lesson-and-practice.png) | A wide screen accommodates the source beside the example. A phone keeps the answer and explanation together and opens the citation on demand. The selected record stays visible after the student answers. |

### Visual and interaction rules

- **Layout.** Use a light, editorial grid informed by UI UX Pro Max's *Minimalism & Swiss Style* and *Editorial Grid / Magazine* entries. Set a 72 rem maximum page width and a 60–70 character reading measure. Start with 16 px side gutters on phones and 32–48 px on desktop. Use 8, 16, 24, 32 and 48 px spacing. Switch the home cards to two equal columns when each can accommodate its title and description. Collapse the main navigation into a labelled Menu when it no longer fits.
- **Type.** Use **Georgia** for headings and **Source Sans 3** for controls and explanations, with Segoe UI as the local fallback shown in the mockups. Use Microsoft JhengHei or the available Traditional Chinese system face for glossary entries. Start at 16 px body with 1.5 line height, 24–32 px section headings and fluid 32–48 px page titles. Allow longer names and Chinese text to wrap.
- **Colour.** Use warm white `#FFFEFA`, ink `#18221F`, secondary text `#4E5E59` and cobalt actions `#214BA8`. Pale blue `#E7EDF8` and sage `#E7EEE6` identify the two entry cards. Pair success green `#245445` with “Correct” and review brown `#78482E` with “Review again”. Give actionable rows a text label and directional or selection cue. Thin rules divide content. Form controls need their own distinguishable boundaries.
- **Controls.** Provide a 2 px visible focus ring with offset, a comfortably sized hit area (target 44 CSS px), conventional links and native radio groups. Submit an answer explicitly. Announce submitted feedback once, then offer Inspect source and Continue. Support reduced motion, keyboard-only use and enlarged text. Every diagram has a labelled list or table offering the same selections.
- **Reading context.** A wide citation panel occupies reserved space beside the article. On narrow screens use an inline disclosure immediately after its trigger. Opening focuses the source heading. Closing returns focus to the exact originating control, with answer, scroll and diagram selection preserved. This focus-return behaviour is a project design choice. The skill search verified visible-focus guidance but did not supply a specific restoration pattern.
- **Other screens.** Search groups results under Lessons, Topics, Terms and Sources. Show the selected topic, paper and coverage filters with a clear action. Across the atlas use labelled relationships for document links, an eight-stop list for stages and three parallel rows for handover. My revision lists the current session, bookmarks, study marks and retry queue. On first use show both entry links. Only show Resume and Retry when a saved session or missed question exists.

### The two paths

| Starting point | Pilot journey | What persists |
|---|---|---|
| **By topic** | Home → By topic → Approvals, occupation and existing buildings → Occupation permit submissions → **Occupation permits** → handover scenario → source | The topic index's group and filters survive Back. The lesson keeps its bookmark and study mark. |
| **By paper** | Home → By paper → Paper 1 → Lecture-backed lessons → **Occupation permits** → the same scenario and source | Back restores Paper 1. A bookmark or missed question from the topic route is already present. |
| **Paper 2** | Home → By paper → Paper 2 → Professional conduct, or Related practice reading → Contract instructions and certificates → Practical completion | The mapping basis stays visible. Counts describe available pilot lessons. |

## Scope and file map

The pilot indexes **51 topics in six groups**, **eight papers** and the **Professional Interview**. It publishes **six lessons, six self-rated recall cards, six scored scenarios and three atlas views**. Use the exact six lesson subjects in the specification. Record the source edition for paper mappings. A local lecture reference illustrates historical coverage. Verify time-sensitive details against the applicable handbook before release. English is the pilot reading language, with Traditional Chinese glossary terms where supplied.

All paths in this table are proposed, relative to `HTML/`.

| Path | Responsibility |
|---|---|
| `content/index.json`, `content/lessons.json`, `content/questions.json` | The two indexes, their relationships, and reviewed study material |
| `content/sources.json`, `content/terms.json`, `content/atlas.json` | Source metadata and private review pointers, bilingual aliases, and authored diagram records |
| `build_site.py`, `render_pages.py` | Validate references, select public fields and generate the static pages and search data into `public/` |
| `assets/atlas.css`, `assets/browse.js` | Shared screen styles, filter state, navigation context, source and atlas selections |
| `assets/progress.mjs`, `assets/practice.mjs` | Versioned browser-local records, session actions, scoring and revision views |
| `tests/test_content.py`, `tests/test_site.py`, `tests/progress.test.mjs` | Integrity, generated links and public output, and deterministic practice-state checks |
| `public/` | Generated deployment unit. Contains only the reviewed public subset and site assets. Design files and the source archive stay in the project workspace. |

### Content and navigation contracts

- Give each topic its existing subskill slug and one group. Give each lesson an immutable ID, one primary topic, related topics, optional stages, and citation IDs. Store paper mappings as separate records with a paper ID, target ID, basis, source and edition. Generate counts from published records. For a paper with zero lessons, display its coverage and handbook or reviewed reading pointer.
- Generate relative links to `topics/<id>/index.html`, `papers/<id>/index.html` and `lessons/<id>/index.html`. Both indexes link to `lessons/occupation-permits/index.html`. Store the originating index URL and invoking row in the browser history entry. A fresh deep link offers both related index links. Use query parameters for index/search filters and fragments for addressable source or atlas selections.
- Give every prompt a lesson ID, stable ID, revision, type and reviewed citation. Scenarios have choices, one answer and feedback on plausible alternatives. Recall cards have a reveal and two self-ratings. Source records carry a title, issuer, type, edition/date and locator where known, plus an official link where recorded. Keep repository paths and source fingerprints in the private build inputs.
- Key progress by immutable IDs and version the storage format. A session keeps its ordered question IDs and revisions, cursor, committed outcomes and skips. Keep first results for session summaries and separate current retry status. A revised or retired prompt falls out of new sets and is labelled in an old session. Use in-memory state and a visible persistence notice if browser storage is unavailable.

## Review focus

Five cases merit an explicit check during the build: entering a lesson directly with no prior index, opening an overview-only paper, returning from a source with a keyboard, resuming after a question changes, and searching an acronym or Chinese term with restrictive filters. The tasks below assign each check.

## Implementation sequence

Run the commands below from `HTML/` during implementation. Use the available Python 3 interpreter for `python`. The proposed JavaScript unit checks use Node's built-in test runner. At each milestone, first exercise the check against the incomplete feature, then repeat it after implementation. Keep each reviewed milestone in its own change.

### 1. Establish the reviewed pilot catalogue

- [ ] In `tests/test_content.py`, assert 51 unique topic homes, eight paper records plus the interview, the six named lessons, one prompt of each type per lesson, and three atlas views. Compare the topic IDs to the actual subskill folders. Include failing fixtures for broken citations, duplicate IDs and unknown mapping bases.
- [ ] Author the six content files. Use the [assessment subskill](../hk-architect-master/subskills/hk-professional-assessment/hk-professional-assessment.md) for Papers 1 and 2. Keep separate overviews for Papers 3–8 and the interview. Record reviewed architectural coordination readings and role boundaries for Papers 3 and 4 where supported.
- [ ] Implement `validate_catalogue(content_dir)` in `build_site.py`. Resolve all references and require review state, review date, answer basis and locator for published questions. Build a dependency list from source to lesson, prompt and atlas selection. A changed source fingerprint flags affected records for review before a new build publishes them.
- [ ] Run `python -m unittest discover -s tests -p test_content.py`. Pass when the authentic pilot validates and each invalid fixture reports the affected record.

### 2. Deliver the two complete reading routes

- [ ] In `tests/test_site.py`, follow actual generated anchors from Home through each index to the occupation permit lesson. Assert the resolved target is identical. Also cover Paper 2's two mapping bases, a zero-lesson paper with a reading pointer, and the separate interview entry.
- [ ] Generate Home, both indexes, six group sections, topic detail, paper detail and lesson pages. Implement `build_site.py --output public` as the single build entry. Derive each lesson's objective, example, prompt links and citations from its record. Apply the layouts in mockups 1 and 2 and the shared lesson treatment in mockup 3.
- [ ] Use `browse.js` to preserve invoking row, filters and return context on navigation. With scripts disabled, ordinary links still expose the lesson and related indexes. With a fresh direct link, show both topic and paper links without inventing an origin.
- [ ] Run the build and `python -m unittest discover -s tests -p test_site.py`. In a browser, apply a topic filter, open the shared lesson and go Back. Repeat from Paper 1. Verify both restored lists, alongside a direct-open lesson in a fresh tab.

### 3. Add source lookup, glossary and search

- [ ] Extend generated-output checks to look up “OP”, “occupation permit”, a Chinese alias from the selected glossary and an indexed document identifier. The first two queries must reach the same lesson. Test combined filters with zero results and recovery by clearing them.
- [ ] Generate the Reference library, source and term entries, reverse links to lessons, and a public search index. Index only the pilot sources and glossary terms specified in the spec. Implement search group headings, filters, counts and the zero-results action in `browse.js`.
- [ ] Wire source controls for lessons, examples and questions. Display available metadata, summary attribution and the recorded official link. Keep the opener and selected record in view state. When an official link is unavailable, show the traceable publication details.
- [ ] Run the site tests. On a phone-sized viewport use only the keyboard to open and close an inline source. Verify focus returns to its trigger and the prior reading position survives. Repeat on the wide panel.

### 4. Add practice, retry and personal revision

- [ ] In `tests/progress.test.mjs`, model a missed scenario followed by a correct retry, a skip, a self-rated card, a reload and duplicate submission. Assert the original scored result survives, the missed queue clears on success, self-ratings stay distinct and a repeated submit counts once.
- [ ] Implement `applyAction(state, action)` in `progress.mjs` as the shared transition for bookmarks, study marks and session changes. Persist after each committed action. Exercise missing or unreadable stored data, blocked writes, and a stored question revision that has since changed.
- [ ] In `practice.mjs`, build sets from a topic, a paper or the missed queue. Provide reveal/rate, select/submit, skip, feedback, source and Continue. Resume at the next unanswered item. Show correct out of attempted, skipped separately, and self-ratings separately. Generate Practise and My revision entry pages and link them from the shared navigation.
- [ ] Run `node --test tests/progress.test.mjs`. In a browser, bookmark the lesson via By topic, reload it via Paper 1 and verify the bookmark. Answer incorrectly, inspect the source, resume, then retry correctly. Inspect both the first summary and the updated retry queue.

### 5. Connect the three visual atlas views

- [ ] Add checks for one labelled relationship with its source, stage IDs 0–7 with a reviewed destination each, and three distinct handover lanes. Verify every selectable element has a matching text entry and citation.
- [ ] Generate the statutory relationship view from reviewed edges in the [canonical diagram data](../hk_s_reference/statutory-document-relationships.canonical.json). Build the stage timeline from the [Plan of Work](../hk-architect-master/subskills/hk-plan-of-work/hk-plan-of-work.md). For each stage show decisions, parties, evidence and a lesson or reading. For handover use parallel rows for statutory occupation, contractual completion and lease obligations.
- [ ] Link the handover scenario to the diagram. Drive the graphic and the text list from the same selection ID. Opening a source and returning must preserve the active lane, relationship or stage.
- [ ] Run the content and site tests. Reach each view by keyboard, open a source and return to the same selection. Verify the text version works at phone width without dragging.

### 6. Verify and package the pilot

- [ ] Build into a clean output directory, crawl generated local links and fragments, and scan the bundle for local absolute paths, private content fields, PDFs, slides and forms. Preserve stable lesson URLs across a second build. Release only the generated directory.
- [ ] Run `python -m unittest discover -s tests` and `node --test tests/progress.test.mjs`. Serve with `python -m http.server 8000 --directory public`. Repeat the navigation checks from a subdirectory deployment to catch root-relative links.
- [ ] At 375, 768 and 1440 CSS px, then at 200% zoom, walk both full journeys. Check visible focus, long titles, Traditional Chinese terms, form boundaries, text feedback, reduced motion and the text alternatives. Verify normal text contrast of at least 4.5:1 and meaningful control boundaries of at least 3:1. Test a first visit, a returning learner and browser storage disabled.
- [ ] Cross-check all twelve prompts and their source locators, paper mapping bases and edition labels. Walk through each of the specification's pilot acceptance bullets and record the results. A successful handover ends with the student able to identify the relevant record, explain the choice and reopen the source from either revision path.

**Planning boundary.** The design boards illustrate sample content and one returning student's state. Final paper counts come from the reviewed catalogue. Framework choice, visual styling and use of a standard-library generator are proposed implementation decisions. The plan ends at a locally servable pilot bundle; selecting a public host is a separate decision.
