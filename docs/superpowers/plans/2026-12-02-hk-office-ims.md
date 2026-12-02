# HK Office IMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Help a Hong Kong architectural practice run and audit its own office procedures and use the resulting records from appointment through project close-out.

**Architecture:** Route office-wide questions to one new topic. Keep project decisions in the five existing topics and link each to the relevant section of one portable Aedas source reference. Extend existing records wherever they already capture the required information.

**Tech Stack:** Markdown, the master skill’s relative file links, and its existing golden-prompt verification guide.

**Spec:** [Approved office IMS design](../specs/2026-12-02-hk-office-ims-design.md), commit `4448cb9`.

## Global Constraints

- The installed suite must work without access to the original Downloads folder.
- Use short, original guidance and blank record fields. Keep personnel names, approved-provider identities, project records, proprietary form copies and internal contact details out of the distributed suite.
- Label source office, jurisdiction and revision where these affect interpretation. State when a control comes from an office procedure, a project appointment, a contract or a separately verified Hong Kong statutory requirement.
- A missing appointment, approval or signature stays visible as an open item. Confirm any required independence against the practice’s arrangements and the project appointment.
- Deliver through the master Markdown router. The optional Python dispatcher has its own legacy allowlist. Adding a Python entry point would be a separate change.

## Review Focus

1. A scan exposes only its header, or a newer form supersedes the issue named in a procedure. Verify the body, label the versions and record evidence gaps. Check in Task 1.
2. A superseded drawing has been reissued but nobody has tested the corrective action. Keep the audit finding open. Check in Task 2.
3. The emergency file covers HK and PRC offices. Identify the premises and arrangements requiring local confirmation. Check in Task 2.
4. A two-person office has its own forms and one available reviewer. Establish who can check and release the package, and preserve any outstanding independent review. Check in Task 3.
5. A client supports a site change or wants handover while formal authority or inspection evidence is missing. Preserve the separate instruction, certificate and occupation decisions. Check in Task 4.

## Files and ownership

Paths below are relative to `hk-architect-master/`. Section numbers identify the existing insertion points.

| File | Change |
|---|---|
| `references/hk-office-ims-sources.md` | Create the procedure-to-decision map and supporting-source review. |
| `subskills/hk-office-ims/hk-office-ims.md` | Create the office workflow and reusable record fields. |
| `SKILL.md` | Extend the discovery description and add the office route beside project management. |
| `subskills/hk-project-management/hk-project-management.md` | Extend §§3–5 on appointments, mobilisation and the delivery plan. |
| `subskills/hk-deliverables-workstages/hk-deliverables-workstages.md` | Extend §7 on review timing and package release. |
| `subskills/hk-construction-documentation/hk-construction-documentation.md` | Extend §6 on issue and distribution evidence. |
| `subskills/hk-tender-contract-administration/hk-tender-contract-administration.md` | Extend §§5 and 7 on addenda and change control. |
| `subskills/hk-practical-completion-snagging/hk-practical-completion-snagging.md` | Extend §§10–11 on certificate evidence and archive handover. |
| `VERIFICATION.md` | Append the synthetic prompts and expected behaviours from Tasks 2–4 to the golden verification guide. |

## Task 1 — Establish the source reference

**Input:** Supplied local collection under `Aedas Standard Specifications/IMS/Hong Kong and PRC Offices`. **Output:** One reference with stable headings `Project control`, `Document control`, `Office management` and `Supporting material`.

- [ ] Reconcile the three procedure folders against the following inventory. Letters are issues observed in filenames. Check the printed issue and effective date on each document.

  | Family | Expected procedures and issues |
  |---|---|
  | Project control | OP1.1 F initiation and aspects, impacts and risks · OP1.2 I design · OP1.3 F tendering · OP1.4 C construction · OP1.5 B communication |
  | Document control | OP2.1 F controlled documents · OP2.2 E correspondence · OP2.3 D records archiving |
  | Office management | OP3.1 F resources · OP3.2 D internal audits · OP3.3 E continual improvement · OP3.4 D client satisfaction · OP3.5 B risks and opportunities · OP3.6 A safety |

- [ ] Read the procedure bodies and relevant forms locally. Trace each adopted control to an issue and page, section or named field. Verify scanned text against its page image. Where evidence is illegible, mark the specific gap and derive only what a readable source supports.
- [ ] Write one row per procedure with locator, relevant form or variant, decision, record and owning topic. Under supporting material, account for the policy and emergency manuals, forms, amendment history, environmental programmes and objectives, assessments and registers, rosters and provider lists, audit schedules and reports, certificates and training media. Identify what was examined substantively, sampled, inventoried or unreadable. Preserve office, language and historical distinctions where consequential.
- [ ] Check all 14 unique IDs against the local collection. Trace F1.2C, F2.2C and F3.2A/F3.3A from named field to decision. Compare the 2025 amendment history with the dated F3.1B form and record what changed at form level. A row backed only by a title may establish inventory coverage but cannot support a procedure instruction.

## Task 2 — Make the office IMS usable from the master skill

**Input:** Task 1 source reference. **Output:** A routed office subskill that produces a usable record for the specific question.

- [ ] Add two golden prompts to the verification guide and run them against the current router to capture what it already covers. Use a fictional superseded drawing sent to a contractor, reissued yesterday with no effectiveness check. For the second prompt, ask a Hong Kong branch to prepare a premises emergency review using a manual shared with a mainland office.
- [ ] Create the office topic following neighbouring subskill frontmatter and file naming. Organise it around actual decisions: issue or amend a controlled document, file correspondence and archive a record, assess competence and resources, audit and close a finding, act on client feedback, review risks and environmental objectives, and review office safety and emergency arrangements. Give each a trigger, responsible function, evidence or blank fields, and follow-up decision. Link OP2 and OP3 source sections. Route live project decisions to the relevant project topic.
- [ ] Extend the master description and routing list. For office audit, internal corrective action or premises preparedness, the primary topic is `hk-office-ims`. For a live drawing issue or contract instruction, retain the project route.
- [ ] Rerun both prompts from the master. The drawing answer identifies the recipient and revision, immediate correction, cause, corrective action to prevent recurrence, owner, verifier and open status. The emergency answer identifies local responsibilities, premises arrangements and review evidence still needed. Check both answers for unsupported certification claims, imported branch contacts or unverified legal duties.

## Task 3 — Carry the project plan through review and issue

**Input:** OP1.1, OP1.2, OP1.5 and OP2.2 rows. **Output:** Three complementary project records linked by the same package ID and revision where applicable.

- [ ] Add a golden prompt for a two-person HK office mobilising a schematic package, using its own electronic register and awaiting a required independent technical review. Ask for the project plan, release decision and issue record. Run it once before editing the topics.
- [ ] In project management, add scope and departures, provider selection evidence, named review functions, environmental aspects and risks, and action ownership to the existing delivery plan. Use F1.1A/B/C as examples after checking their fields. A practice nominates its own reviewers and records outstanding appointments.
- [ ] In workstage deliverables, extend the existing release record with scheduled design and technical reviews, evidence examined, action owner and recheck. Explain the selected-stage Aedas endorsement and invoicing link only in the source reference. Keep the release decision with the authorised project role.
- [ ] In construction documentation, use the existing QA-to-release handoff. Add actual issue date, authorised revision and purpose, distribution, acknowledgement where required and supersession trail. Allow a single electronic register to serve these functions. Link F2.2C in the reference.
- [ ] Rerun the prompt. The answer produces a mobilisation record, identifies the outstanding review and its effect on the proposed release, and leaves actual issue and receipt fields unfilled until evidenced. It works with two staff and their existing register.

## Task 4 — Trace tender issue, change and close-out

**Input:** OP1.3, OP1.4 and OP2.3 rows. **Output:** Traceable tender, instruction and handover decisions in their existing topics.

- [ ] Add two golden prompts and capture the baseline. First, an addendum changes a tender drawing and the client later supports a site change while cost advice and instruction authority are outstanding. Second, the client requests practical completion with an open defect, missing inspection evidence and unknown occupation status.
- [ ] In tender and contract administration, connect reviewed tender revisions to the addendum and its distribution. For the site change, connect origin, scope, cost advice, programme implications and client decision to the separately authorised instruction and its recipients. Use F1.4I as the source example. Preserve contract-specific notice and authority checks.
- [ ] In practical completion and snagging, extend the existing certificate and aftercare records with the inspection reference, open defects and owners, outstanding evidence, certificate decision, archive index and custodian. Use the completion forms and F2.3A as references. Assess contractual completion under the actual contract and refer statutory occupation questions to the existing occupation-permit topic.
- [ ] Rerun both prompts. Trace the tender recipient to the revised drawing. The site change stays pending until authority and instruction are established. The completion response records the evidence gap, assesses the defect under the contract, distinguishes the occupation decision, and identifies what passes to the archive.

## Final verification and handoff

- [ ] Copy only `hk-architect-master/` to a temporary location. Start each of the five prompts at the copied `SKILL.md` without access to the source collection. Record the primary topic, links followed, output and outstanding evidence. Check each new relative link and fragment against the copied target. All six topics and the source reference must be reachable.
- [ ] Review the changed Markdown against the 14-row reference and all five prompt results. Check for embedded original forms, identifiable records, private paths, unsupported certification claims and examples phrased as compulsory office policy. Check the changed files with `git diff --check`; if staged, also run `git diff --cached --check`. Expected output is empty.
- [ ] Record the source review limits and observed prompt outcomes. Keep source extracts and trial outputs local. When committing each completed task, inspect its diff and include only its intended changes. Preserve unrelated staged and working-tree changes.
