# ADS drawing-package subskill for HK Architect Master

**Design for approval · 2 December 2026**

## Purpose and approach

Give the project architect one place to plan an architectural drawing set, present the relevant views to a particular audience and trace each item through coordinated construction information. A designer preparing a concept review and an architect checking tender drawings should be able to use the same underlying sheet references at different levels of detail.

Rico selected one subskill with linked trade references. This gives package-wide tasks a single entry point while letting a reviewer open only the guidance relevant to a wall, door or schedule. Separate trade subskills would give trade-by-trade requests direct entry points, but would divide the package sequence and repeat the conventions for marks, callouts and revisions.

## What the architect receives

The proposed topic is `hk-ads-drawing-package`, at `hk-architect-master/subskills/hk-ads-drawing-package/hk-ads-drawing-package.md`. It accepts a brief, stage, audience, decision or issue purpose, appointment scope, project drawing conventions and whatever sheets, register or schedules are available. A brief alone supports a **proposed storyboard**. A finding about an actual drawing requires an identifiable sheet and revision. The answer should give the requested output directly, selecting only the steps the task needs.

| Request | Output |
|---|---|
| Plan a set | A storyboard grouped into general arrangement (GA), scope definition, and construction details. Each row gives the sheet or proposed title, purpose, view and scale at sheet size, references to related sheets, and missing inputs. Choose scale for legibility and the information added at each step. |
| Develop the set | A flip book, meaning a working sequence of sheet mock-ups progressively replaced by coordinated drawings. Begin with key plans and sections at concept, add GA views at scheme stage, enlarged scope views in detailed design, and schedules and interface details for construction documentation. Record sheet numbers, revisions and the project’s mark conventions as the set develops. |
| Present a design decision | Identify the recipient and decision, select an orientation view and the enlarged plan, elevation or section needed to explain it. Retain the source sheet and revision, use a readable scale or scale bar on resized extracts, and label options and unresolved items. A client briefing can use two views even when the source set contains many more. |
| Check an element across documents | Trace its location, mark, scope view, schedule, construction detail and specification reference as applicable. Record each observed mismatch or missing document against the actual revisions and pass the finding into the existing technical review record. |

**Presentation output proposed for approval.** The subskill delivers a sheet-by-sheet brief in the response, ready for a drafter or presentation author to assemble. For each page, specify the view, source sheet and revision where available, crop or extent, annotation and decision sought. For a flip book, also specify its sequence and which pages are placeholders. Producing assembled sheets, CAD drawings or rendered slides from the source files would be a separate production step. Only report a visual or print-scale check as complete when the output was actually inspected.

**Worked example for the eventual skill.** A client asks which way a lobby door opens. The page brief calls for a GA extract locating the door, an enlarged lobby plan showing its swing, and a caption naming the decision sought. For tender coordination, follow that opening into the door schedule, leaf and frame detail, ironmongery set and relevant specification. If the plan and schedule disagree, record both references and the affected opening. Construction Documentation assigns and rechecks the discrepancy. Deliverables by Workstage uses the resulting status in its issue decision.

## Shared references and source treatment

Use a single folder at `hk-architect-master/references/ads/`. The names below are proposed. The index identifies source title, edition, language, section and PDF page for each convention. The short reference notes carry enough guidance to work with an installed copy of the skill. The office originals remain in the repository’s [ADS source folder](../../../hk_s_reference/Office_Template/ADS/).

| Reference | Contents and source |
|---|---|
| `index.md` | Source map and package conventions. ADS §§2–6 cover the storyboard and flip book, scale, callouts, drawing numbers and revisions, registers and transmittals, graphic legibility, review and specifications. Point to §7 sample drawings for visual examples. |
| `drawing-setup.md` | CDS 1. Establish the path from GA through an enlarged view to a detail. Use the façade and fit-out examples to show where a reader finds setting-out information and interface details. |
| `partitions.md` | CDS 2. Trace a wall mark to its type, grid-based setting out, schedule and junction details. Identify where project-specific fire and acoustic criteria need confirmation. |
| `doors-and-ironmongery.md` | CDS 3. Explain individual door marks and common door types. Show how the project’s chosen convention connects the opening, type or instance schedule, leaf and frame details and ironmongery set. |
| `schedules.md` | CDS 4. Trace finish sets and louvre, shutter and access-panel marks from their location to the corresponding schedule row and material or component reference. |
| `drawing-specification-links.md` | ADS §6 and the specification cross-referencing PDF. Show where geometry and location are drawn, where material and workmanship requirements are specified, and how a material code connects the two. Use the project’s specification system. |

The English manual identifies itself as the **2017 edition (48 PDF pages)**. The bilingual manual is the **2022 edition (65 PDF pages)**. The proposed default is the 2022 manual for office practice, with the 2017 manual for explicit legacy requests and comparison. Record both citations if a difference affects an output. A project-mandated edition or convention governs that project within applicable requirements. The four CDS guides are 2022 companion publications. Verify the exact edition, page and visible drawing before relying on an illustrated example, including when supplying bilingual terminology. Cite examples as office practice. Establish statutory criteria through the relevant HK topic and applicable project evidence.

Inventory the sketch-label DWG and training WMV as companion assets. Identify their format and review status, and use the specification PDF for the written guidance. Treat the download manifest and feed XML as provenance. The design calls for original explanatory notes and hypothetical examples, with citations back to the office materials.

## How the existing HK skills use ADS

| Existing entry | Trigger and addition | Decision that stays with the existing entry |
|---|---|---|
| [Master router](../../../hk-architect-master/SKILL.md) | Add drawing-package planning, architectural drawing presentation, sheet setup and element tracing to its description and routes. A drawing-led request can reach ADS without naming the manual. | Classify the requested decision. A statutory submission, technical QA or release request still opens its existing lead topic, which calls ADS where useful. |
| [Concept Design](../../../hk-architect-master/subskills/hk-concept-design/hk-concept-design.md) | At concept review or freeze, use an ADS storyboard to identify key GA drawings, options, the decision each view supports and the outstanding information. | Owns design intent, options and the concept decision. |
| [Construction Documentation](../../../hk-architect-master/subskills/hk-construction-documentation/hk-construction-documentation.md) | Sections 6 and 6.1 use the ADS trade references when inspecting an opening, partition, schedule or detail. Feed findings into the existing QA record with document revisions, owner, status and closure evidence. | Owns statutory submission coordination, technical review, specialist referrals and recheck. A missing sheet is recorded as **Not checked**. |
| [Deliverables by Workstage](../../../hk-architect-master/subskills/hk-deliverables-workstages/hk-deliverables-workstages.md) | Use the ADS storyboard when defining a stage package, presentation extracts when briefing a client and the drawing register when reconciling the issue pack. | Owns audience, issue purpose, release decision, recipients and transmittal under the existing release procedure. |

Specialist decisions follow the existing master referrals. For example, ADS can identify the missing basis for a door rating or the missing scheduled louvre opening. The appointed reviewer supplies the required performance. BIM authoring, configuration and model production follow the BIM Manager referral. General presentation design outside architectural drawing and documentation tasks is outside this topic.

## Acceptance and delivery

- A request for a concept presentation yields a decision-led selection of views. A tender-package request yields a three-part storyboard with traceable references. A brief with no drawings produces a proposal with missing inputs identified.
- A door mismatch and a partition with a missing detail both produce evidence-specific findings in the existing QA format. A request to issue the package reaches the existing release procedure. A question about statutory adequacy reaches the appropriate HK topic.
- A trade-specific question can go directly from the ADS topic to the relevant note. The source map distinguishes the two manual editions and resolves each example against its cited page. An installed skill remains usable when the original PDFs are unavailable and identifies any check that requires the original drawing.
- Register the topic in the master Markdown router and the existing dispatcher’s supported IDs and reference list. Verify direct loading through the normal skill entry points, resolution of all internal links, and representative routing cases in the suite’s existing evaluation format.

The builder may choose the wording, grouping of examples within each note, and representative fictional sheet identifiers. The one-subskill structure, three existing workflow owners, source treatment and expected outputs above define the proposed scope. Implementation planning follows design approval.
