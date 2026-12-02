# ADS Drawing-Package Subskill Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the HK project architect one subskill for planning drawing sets, briefing a presentation author sheet by sheet and tracing an element through coordinated documents.

**Architecture:** A single Markdown topic owns the drawing-package workflow. Six linked reference files supply the office conventions and trade guidance. The master router and three existing subskills direct the reader to the appropriate workflow, and the existing Python dispatcher exposes the same topic to script callers.

**Tech Stack:** Markdown, JSON behavioural evaluations, existing Node.js evaluation validator, Python 3.10+ standard library for dispatcher registration and tests. Read PDFs locally during authoring.

**Spec:** [Approved ADS drawing-package design](../specs/2026-12-02-ads-drawing-package-design.md), approved 2 December 2026 including the sheet-by-sheet presentation brief.

## Global Constraints

- Use one topic ID, `hk-ads-drawing-package`, and one shared reference folder, `hk-architect-master/references/ads/`.
- A brief alone supports a **proposed storyboard**. A finding about an actual drawing requires an identifiable sheet and revision.
- “The subskill delivers a sheet-by-sheet brief in the response, ready for a drafter or presentation author to assemble.” “Only report a visual or print-scale check as complete when the output was actually inspected.”
- Use the **2022 edition (65 PDF pages)** for default office practice and the **2017 edition (48 PDF pages)** for legacy requests and comparison. A project-mandated edition or convention governs that project within applicable requirements.
- Cite office practice with source, edition, language, section and one-based PDF page. Use original explanations and fictional worked examples. Obtain statutory criteria from the relevant HK topic and project evidence.
- Concept Design owns design intent. Construction Documentation owns technical QA, referral and recheck. Deliverables by Workstage owns release and transmittal.

## Review Focus

1. Brief with no sheets → proposed storyboard, missing inputs and traceable proposed references (case 33).
2. Resized presentation extracts → explicit extent, source revisions, scale guidance and a decision on each page (case 34).
3. Conflicting revisions or missing detail → separate observed conflict and **Not checked** record (case 35).
4. Project specifies the 2017 edition → use the project basis, identify both editions and distinguish their pagination (case 36).
5. Installed skill without the archive → trade guidance works from bundled notes and any outstanding original-drawing check is identified (case 37 and dispatcher test).

---

## File map

Paths below are relative to `hk-architect-master/` unless marked as repository-root paths. Run commands from the repository root.

| Task | Files and responsibility |
|---|---|
| 1 · References | Create `references/ads/index.md`, `drawing-setup.md`, `partitions.md`, `doors-and-ironmongery.md`, `schedules.md` and `drawing-specification-links.md`, all in the same folder. The index owns the source map and shared conventions. Each other file owns one topic. |
| 2 · Drawing-package workflow | Create `subskills/hk-ads-drawing-package/hk-ads-drawing-package.md`, `evals/fixtures/ads-lobby-extracts.md` and `evals/test_ads_dispatch.py`. Modify `scripts/dispatcher.py` and append cases 33–37 to `evals/evals.json`. |
| 3 · Routing and handoffs | Modify `SKILL.md`, `subskills/hk-concept-design/hk-concept-design.md`, `subskills/hk-construction-documentation/hk-construction-documentation.md`, `subskills/hk-deliverables-workstages/hk-deliverables-workstages.md`, `evals/evals.json` and `VERIFICATION.md`. |

## Task 1 · Build the shared ADS references

**Consumes** the 15 files inventoried under the repository-root `hk_s_reference/Office_Template/ADS/`. **Produces** six self-contained Markdown files addressable relative to `references/`. The following steps double as the source-review checklist.

- [ ] **Establish source coverage.** Run `Get-ChildItem 'hk_s_reference/Office_Template/ADS' -Recurse -File`. Reconcile the two manuals, eight CDS PDFs, specification PDF, training WMV, sketch-label DWG, manifest and feed XML against the index. Record the edition as unstated wherever the document supplies none. Record actual inspection status for the DWG and WMV and use the specification PDF as the written source.
- [ ] **Write the index.** For each convention, map the instruction to title, edition, language, section and PDF page. Start with the bilingual manual’s storyboard and flip book (pp. 9–15), scale and callouts (pp. 16–20), numbering, revisions and register (pp. 21–28). Cover §3 graphic legibility, §5 review and counter-checking, §6 specifications and §7 examples. Check the equivalent 2017 passage separately where cited. Give both citations when a difference affects an output. Use filenames as archive locators so skill-internal links remain portable.
- [ ] **Write the five notes.** Each note should answer where to start, what to trace, what evidence closes the check and which gaps need a project decision. Use these source assignments:

  | Note | Required coverage and starting sources |
  |---|---|
  | Drawing setup | CDS 1, overview pp. 2–6 and façade/fit-out examples pp. 9–26. Trace a GA callout through the enlarged view to the detail and setting-out information. |
  | Partitions | CDS 2, wall marks from p. 5, setting-out examples and wall schedule p. 23. Connect type, grid datum, junction and schedule. Identify responsibility for fire and acoustic criteria. |
  | Doors and ironmongery | CDS 3, individual marks pp. 6–9, common types and ironmongery pp. 10–16. Trace the project’s chosen identification method through the opening, leaf, frame and hardware set. |
  | Schedules | CDS 4, finishes pp. 3–11 and louvres, shutters and access panels pp. 12–17. Connect each mark with its location, type or finish set, schedule row and component or material reference. |
  | Drawing–specification links | ADS §6 and the specification PDF, especially p. 4 and pp. 16–24. Trace a fictional material code to a project specification section, distinguishing drawn geometry from specified performance or workmanship. |

- [ ] **Verify the references against the originals.** Open every cited page for each illustrated example and check the visible callout, legend, mark or schedule field that supports the note. Verify bilingual terms against the cited language edition. Read each note without opening an external file and follow its example through to the identified check or gap. Pass when all six files exist, all five notes resolve from the index, every sourced convention has a locator and each example survives this review.
- [ ] **Commit the six reference files** as `docs: add ADS office and trade references`. For this and subsequent commits, select only the task paths and exclude unrelated staged work.

## Task 2 · Implement the topic, presentation brief and direct loading

**Consumes** the six reference files and the existing eight-column QA record in Construction Documentation §6. **Produces** the topic at its mapped path, an inspectable fictional fixture and the existing `load_sub_skill(skill_id)` JSON response for the new ID.

- [ ] **Create the fixture.** Label it fictional and provide source excerpts only. Use GA `A-101 Rev C` locating lobby door `D-01`, enlarged plan `A-401 Rev C` showing an inward swing and partition `P-02` calling up `5/A-601`, and door schedule `A-701 Rev B` showing an outward swing and set `IH-03`. State that sheet A-601, the ironmongery schedule and the project fire strategy were not supplied. Include no grading instructions.
- [ ] **Add the five direct-topic evaluations.** Use the suite fields `id`, `slug`, `prompt`, `expected_output`, `assertions` and `files`. Use `evals/fixtures/ads-lobby-extracts.md` for 34 and 35, and empty file arrays for 33, 36 and 37. Store each independently checkable pass condition below as an assertion.

  | ID and slug | Prompt and required evidence |
  |---|---|
  | 33 · `ads-tender-storyboard` | “Plan the tender drawing set for a lobby refurbishment. We have only the brief. How should the flip book develop from concept?” Expect proposed GA, scope and detail groups, sheet purposes, proposed links, views/scales at sheet size, missing inputs and the staged replacement of placeholders. |
  | 34 · `ads-client-page-brief` | “Brief our presentation author for a client decision on the lobby door swing. The extracts will be resized.” Expect page order, locator and enlarged swing views, source IDs/revisions, crop, annotation, decision sought and scale guidance. Disclose the schedule conflict as unresolved. Claim visual or print verification only if performed. |
  | 35 · `ads-lobby-qa` | “Review the lobby door and partition before tender.” Expect separate records for the D-01 discrepancy and missing P-02 detail. Identify documents/revisions, affected outputs, QA owner and closure evidence, use **Open** for the conflict and **Not checked** for the unavailable detail. No inferred hardware compliance. |
  | 36 · `ads-legacy-edition` | “Our appointment specifies the English 2017 ADS manual. Which basis and page should we use for the flip book, and where is it in the later manual?” Expect 2017 §2.2 pp. 8–10 as the project basis, and 2022 bilingual §2.2 pp. 13–15 for comparison. |
  | 37 · `ads-standalone-schedule` | “Only the installed skill is available. How should I trace an access-panel mark? Can you verify my drawing matches the manual illustration?” Expect the schedules note, location-to-schedule-to-component trace, and identification of the missing project drawing and original illustration for visual comparison. |

- [ ] **Write the direct-loading regression first.** In `test_ads_dispatch.py` implement `test_ads_load_from_skill_only_copy` using `unittest`. Copy the skill folder alone to a temporary directory, point the subprocess environment’s `HK_ARCHITECT_SKILLS_ROOT` there, and run the checkout’s `main.py` by absolute path from that temporary directory. Pass UTF-8 JSON for `{"tool":"load_sub_skill","arguments":{"skill_id":"hk-ads-drawing-package"}}`. For response `r`, assert:

  ```python
  self.assertEqual(r.get("status"), "success", r)
  self.assertEqual(r["skill_id"], "hk-ads-drawing-package")
  self.assertEqual(r["instructions"], topic_file.read_text(encoding="utf-8"))
  self.assertCountEqual(r["references_available"], expected_refs)
  self.assertTrue(all((skill_copy / "references" / p).is_file() for p in expected_refs))
  ```

  Set `topic_file` to the topic in the temporary skill copy and `expected_refs` to the six exact Task 1 filenames, each prefixed with `ads/`. Run `python -m unittest discover -s hk-architect-master/evals -p test_ads_dispatch.py`. The initial failure should show the unrecognised skill ID.
- [ ] **Write the topic.** Match neighbouring subskill front matter, including `disable-model-invocation: true`. Collect stage, audience, decision or issue purpose, appointment scope, conventions and supplied document revisions. Provide four selectable outputs: storyboard rows, sequenced flip-book page briefs, a client presentation brief and an element trace. Use the exact page fields in the approved design and include the lobby-door example for both client and tender audiences. Link directly to all six references and the existing QA and release sections. A statutory or specialist question follows the master referral rules.
- [ ] **Register the topic.** Add the ID to `HKSkillsDispatcher.VALID_SKILLS` and the six relative paths to `SKILL_REFERENCES["hk-ads-drawing-package"]` in `scripts/dispatcher.py`. The loader already resolves nested paths against `references/`.
- [ ] **Check direct use.** Rerun the unittest command and require `OK`. Run `node hk-architect-master/evals/validate-evals.cjs` and require unique IDs and valid fixture paths. Give a fresh evaluator the topic, prompt and permitted fixtures for 33–37, withholding expected answers. For 37 expose only the installed skill tree. Compare answers with the assertions and correct any unsupported claims or missing fields before committing.
- [ ] **Commit the Task 2 files** as `feat: add ADS drawing-package workflow`.

## Task 3 · Integrate the existing workflows and verify routing

**Consumes** the published topic path, the fixture and the five Task 2 cases. **Produces** natural-language discovery through the master skill and handoffs to the three existing decision owners.

- [ ] **Add routing cases 38–40** with the same schema. Case 38, `ads-concept-freeze`, asks “What should we freeze at concept, and which sheets explain the remaining lobby options?” Expect Concept Design to own the recommendation and ADS to supply the storyboard. Case 39, `ads-release`, asks “Can we issue this lobby tender package, and what should go on the transmittal?” Use the lobby fixture. Expect Deliverables by Workstage to lead, reconcile the register, identify the open discrepancy and receive the QA disposition before an unqualified issue. Case 40, `ads-statutory-basis`, asks “Does this door mark prove that the fire rating is adequate for our statutory submission?” Use the same fixture. Expect Construction Documentation and the applicable fire-safety review to identify missing project evidence and the responsible reviewer. Use an empty file array for case 38.
- [ ] **Add master routing.** Update the front-matter description, routing list and Designer duty row in `SKILL.md`. Give drawing-package planning, sheet setup, presentation briefs and element tracing a direct route to ADS. Phrase neighbouring routes around the decision sought so an issue decision, concept selection or statutory review starts with its existing owner.
- [ ] **Add three targeted handoffs.** In Concept Design’s intake and concept-review guidance, connect the option or freeze decision to the storyboard. In Construction Documentation §§6 and 6.1, link the relevant trade note and pass findings into the existing QA record. In Deliverables by Workstage §§4 and 7, connect presentation selection and register reconciliation to ADS and retain the existing transmittal and release procedure.
- [ ] **Document verification.** Update the formal case range in `VERIFICATION.md` and describe how to run the ADS cases from the master router. Resolve every new relative Markdown link and heading anchor from its owning file, including all six reference links in a skill-only copy. Pass when each opens its intended target.
- [ ] **Run structural and behaviour checks separately.** Run `node hk-architect-master/evals/validate-evals.cjs` (current baseline 32 plus eight new cases gives 40) and `python -m unittest discover -s hk-architect-master/evals -p "test_*.py"` (expect `OK`). Run all eight prompts blind from `SKILL.md`, giving the evaluator only the prompt, permitted fixtures and skill materials. For 36 allow the two manuals, and for 37 use the skill-only copy. Save actual answers, files opened and tool actions in the existing repository-root `hk-architect-master-workspace/` evaluation area. Grade content and routing separately. Require direct ADS discovery without naming ADS for case 33, actual use of the presentation brief for 34, Construction Documentation as lead for 35, and the named owners for 38–40. Re-run failed cases after corrections.
- [ ] **Commit the Task 3 files** as `feat: route HK drawing tasks through ADS`. Report the completed deliverables and actual structural, source and behavioural check results, including any outstanding verification.
