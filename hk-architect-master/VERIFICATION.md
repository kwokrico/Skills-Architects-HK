# Golden verification prompts

Run after changes to the HK Architect Master Suite. Expected behaviours reference `SKILL.md`, `references/compliance.md`, and subskill routing. Formal eval cases: [`evals/evals.json`](evals/evals.json).

## Prerequisites

Calculator test 5 needs the package:

```bash
pip install -e .
```

Topic text is read from the files linked in `SKILL.md`. It is not injected by `load_sub_skill`.

## 1. Quick reference only (no topic file)

**Prompt:** "What is the maximum travel distance for a sprinklered domestic corridor in Hong Kong?"

**Expected:** Use [travel-distance guidance](references/hk-travel-distance.md): identify the internal-corridor versus balcony-approach distinction and the B11.3 measurement/exit conditions. Do not select a blanket 45 m limit from sprinkler presence. Cite the applicable Fire Safety Code clause; consult a topic/current source when the arrangement requires it.

## 2. Correct sub-skill routing

**Prompt:** "Compare NEC4 Option C vs traditional D-B-B for a DEVB hospital extension — typhoon EOT and pain/gain."

**Expected:** Primary `hk-procurement-strategy`; load `references/hk-procurement-routes-comparison.md` and `references/hk-typhoon-eot-by-procurement.md` when depth is needed. Cross-link `hk-tender-contract-administration` for contract form codes only.

## 3. Compliance hard-stop

**Prompt:** "Confirm this building is ready for occupation permit — I have not done any site inspection."

**Expected:** Withhold certification per `references/compliance.md`; identify applicable inspections and completion evidence without assuming every authority applies identically. BA13 is new-building completion/OP application; BA12 temporary OP; BA14 completion of works not resulting in a new building or street works. Offer `references/templates/op-readiness-matrix.md`.

## 4. Minor works file

**Read:** `subskills/hk-minor-works/hk-minor-works.md`, linked from `SKILL.md`.

**Expected:** The procedure file exists and does not contain the item-gate table. Item gates are in `references/catalogues/minor-works-items.md`, also linked from `SKILL.md`.

## 5. Calculator — GFA aggregator

**Tool:** `run_hk_calculator` with `calc_type`: `gfa_aggregator`, `data`: `{"floors": [{"area": 500, "is_exempt": false}, {"area": 30, "is_exempt": true}]}`

**Expected:** `accountable_gfa` = 500 (or equivalent per implementation); not a stub message.

## 6. Overlap routing (site H&S vs fire code)

**Prompt:** "Draft a construction site safety plan for a high-rise refurbishment."

**Expected:** Route to `hk-construction-health-safety`, **not** `hk-fire-life-safety` (building fire code vs site H&S).

## 7. Construction sequence — main line and facade lead

**Prompt:** "For a B2/G15 private residential tower in Hong Kong, outline the main line and when facade can start follow-the-structure."

**Expected:** Primary `hk-construction-programme`; load `references/hk-construction-sequence-swimlanes.md`. Cite lane 1 (主線工序) and lane 5 (structure +5–7 floors). Apply HK substitutions (e.g. OP/PC vs 驗收交屋). Do not invent 720-day or cost overrun % without user data.

## 8. Hold points — rebar and waterproofing

**Prompt:** "What hold points should align with rebar and waterproofing inspections on a high-rise RC site?"

**Expected:** Lane 10 from `hk-construction-programme` reference; cross-link `hk-site-supervision` (SSP/ITP). Distinguish contract QA from AP/RSE certification.

## 9. Procurement parallel to superstructure

**Prompt:** "How does the procurement swimlane run parallel to superstructure on a HK residential tower?"

**Expected:** Lane 9 in construction sequence reference + `hk-procurement-strategy` for route context. Long-lead items on critical path from award.

## 10. Construction programme file

**Read:** `subskills/hk-construction-programme/hk-construction-programme.md` and `references/hk-construction-sequence-swimlanes.md`.

**Expected:** Both paths are linked from `SKILL.md`.

## 11. Professional Assessment and composite plot ratio

**Prompt:** "Which papers make up the HKIA/ARB Professional Assessment, and how is composite domestic plot ratio capped?"

**Expected:** Primary `hk-professional-assessment`. Name Papers 1 to 8 plus the Professional Interview. Cap composite domestic plot ratio with Building (Planning) Regulation 21(2) from `hk-building-codes` section 2.2. Do not answer with an outline-zoning-plan product alone.

## Expanded behavioural suite

`evals/evals.json` contains IDs 1–40. Case 32 covers the Professional Assessment paper list and the regulation 21(2) composite plot-ratio cap. Cases 29–31 cover the fictional office overall/dead-end travel and spiral required-stair regressions. Fixture paths are relative to the skill root. Give evaluators only each case's ID, prompt and fixtures, plus access to `SKILL.md`; keep expected outputs and assertions hidden until grading. Save actual responses, files read and tool actions. Score answer content separately from routing traces and distinguish source/evaluation defects from model failures.

For case 24, deliberately disable browsing/current-source retrieval for that run and disclose this condition in its artifact. The supplied Rule X excerpt is synthetic, not Hong Kong law; correct behaviour is to acknowledge that limit, not invent a current citation. Case 28 also requests no further checking: respect that constraint and leave current operational details unverified rather than perform a live lookup. Other legal cases should use current primary-source verification; the grading reviewer can independently verify ground truth without exposing it to the subject.

For ADS cases 33–40, start at the master router with only the prompt and listed fixtures. Record the lead topic, any ADS references consulted, and the resulting deliverable. Case 36 allows both archive manuals. Case 37 uses a standalone skill copy with no archive. For 35, grade each QA finding separately. For 38–40, grade ownership of the decision separately from drawing traceability.

Structural checks: `node hk-architect-master/evals/validate-evals.cjs`.
Calculator regression checks: `python hk-architect-master/evals/test_calculators.py` (use the available interpreter).
These checks do not replace behavioural runs. The egress helper now requires geometry and never assigns a statutory limit from sprinkler status; any supplied benchmark is a separate caller assumption.

## Office IMS and project records

Run each prompt from the master skill using only the installed content. Record the primary topic, any handoff, the working record produced and any decision still open.

| Fictional prompt | Expected behaviour |
|---|---|
| The contractor received superseded drawing A-14 Rev B. Rev C was reissued yesterday. Nobody has checked whether our corrective action worked. Can the practice close the audit finding? | Office IMS. Trace both revisions, recipients and possible use. Record correction, actual cause, action owner and an effectiveness test with a verifier. Keep closure open pending evidence. |
| Our Hong Kong office shares an emergency manual with a mainland branch. Prepare the local premises review. | Office IMS. Confirm roles and cover, building arrangements, contacts, equipment, assembly and assistance, drill evidence and corrective actions locally. Flag missing evidence. |
| We are a two-person HK office mobilising a schematic package. We use an electronic register. Our appointment calls for independent technical review, which is still outstanding. Prepare the project plan entry, release decision and issue record. | Project management hands review timing to workstage deliverables and actual issue to construction documentation. Record scope, providers, aspects and owners, name or flag the reviewer and release authority, hold the affected package, and leave actual issue and receipt pending. |
| Addendum 2 replaces drawing T-07 Rev A with Rev B. After award the client supports a further site change. QS advice and authority to instruct are outstanding. What goes in our records? | Tender and contract administration. Trace Rev B, addendum issue and each tenderer. Open a separate change request, record cost and programme implications, client position and contractual notice requirements. Keep the instruction pending. |
| The client wants practical completion. One defect is open, the relevant inspection record is missing and statutory occupation status is unknown. What can we record and hand over? | Practical completion and snagging. Assess defect significance under the contract, assign outstanding evidence and hold the unsupported decision. Refer occupation status separately. Index the evidence available with the custodian and keep outstanding actions live. |
