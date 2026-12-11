# HK Architect Skills

`Skills-Architects-HK` gives architects and project teams Hong Kong-specific guidance on statutory submissions, design, construction and contract administration. The master skill routes questions to topic files, statutory references and calculators. HKIA/ARB Professional Assessment candidates can also use the bilingual Revision Atlas.

---

- `hk-architect-master/`: Skill content root (`SKILL.md`, subskills, references, scripts, evals)
- `hk_architect_skills/`: Installable Python dispatcher (`HKSkillsDispatcher`, calculators)
- `hk-architect-master-workspace/`: Sibling eval run outputs (gitignored)

- [Quick Start](#quick-start)
- [What You Get](#what-you-get)
- [How It Works](#how-it-works)
- [Skill Map](#skill-map)
- [Calculators](#calculators)
- [Folder Structure](#folder-structure)
- [Verification](#verification)
- [Example Prompts](#example-prompts)
- [Standards and Frameworks](#standards-and-frameworks)
- [Credits](#credits)

---

## Quick Start

### Claude Code

From the repository root in Windows PowerShell, link the skill folder into Claude Code's project skills directory. Run these commands when the junction is missing.

```powershell
New-Item -ItemType Directory -Force -Path .claude/skills
New-Item -ItemType Junction -Path .claude/skills/hk-architect-master -Target (Resolve-Path ./hk-architect-master)
```

Open Claude Code in the repository and try `/hk-architect-master What OZP and lease constraints should I validate before concept massing?` Expect a checklist of controls to verify and project information to collect.

For a user-wide install, create the junction at `~/.claude/skills/hk-architect-master` with the same target. The entry point is [the master skill](hk-architect-master/SKILL.md).

### Cursor

Open the repository and ask Cursor to follow the [master skill](hk-architect-master/SKILL.md) for the same question. The project also includes an optional [Cursor activation rule](.cursor/rules/hk-architect-skills.mdc).

### Run a calculator

From the repository root in PowerShell with Python 3.10 or later, run the GFA example directly from the checkout.

```powershell
'{"tool":"run_hk_calculator","arguments":{"calc_type":"gfa_aggregator","data":{"floors":[{"area":500,"is_exempt":false}]}}}' | python hk-architect-master/main.py
```

The JSON response reports `accountable_gfa` as `500` and `exempt_gfa` as `0`. To install the `hk-architect-skills` command or import the package from another project, run `python -m pip install -e .` from the repository root. Set `HK_ARCHITECT_SKILLS_ROOT` if the content folder is stored elsewhere. Existing scripts can still use `load_sub_skill` to retrieve topic text.

### HKIA/ARB Professional Assessment

Start with the [Hong Kong Architecture Revision Atlas](HTML/README.md) for lessons, worked examples and practice questions in English and Traditional Chinese. Its quick start includes a two-question occupation permit exercise.

### Architect Desk-HK

Use the separate **Architect Desk-HK** application for the project vault, site facts and massing briefs. It uses this Python package as a dependency. With both repositories checked out, replace the example paths with their local paths.

```bash
pip install -e /path/to/Skills-Architects-HK
pip install -e /path/to/Architect-Desk-HK
```

---

## What You Get

- **Master router** for architectural practice and assessment questions in [`hk-architect-master/SKILL.md`](hk-architect-master/SKILL.md)
- **Built-in quick-reference layer** in `hk-architect-master/references/foundation.md`
- **Calculation support** via `hk-architect-master/scripts/calculators.py`
- **Routing by file link** from `SKILL.md` to one topic file and, when needed, one catalogue file

---

## How It Works

The system follows a progressive flow:

1. **Quick answer first**  
   The master skill reads `references/foundation.md` for a routine table (travel distances, baseline zoning, envelope rules).

2. **Open one topic file**  
   For a workflow or an edge case, it reads the `subskills/<slug>/<slug>.md` file linked from `SKILL.md`. Catalogue rows cover minor works, practice notes, Lands documents and Fire Services Department circulars. The agent opens a row as needed. `references/statutory/` holds copies of Critical Summaries from the `hk_s_reference/` archive. These copies are updated manually. See the [statutory reading guide](hk_s_reference/STATUTORY_READING_GUIDE.md) for the archive.

3. **Run computations for numeric checks**  
   For calculation tasks, it calls `run_hk_calculator`, implemented in `scripts/calculators.py`.

This keeps routine queries fast while preserving deep, domain-specific responses for complex work.

---

## Skill Map

Use the [master skill's routing table](hk-architect-master/SKILL.md#routing) to find a topic and its related references. For responsibilities by project role, use the [role coverage table](hk-architect-master/SKILL.md#role-coverage).

---

## Calculators

The calculator module supports (via `run_hk_calculator`):

- **Egress geometry** (`egress_1004_7`): requires positive `length` and `width`; optional caller-supplied `distance_limit`. No automatic FS Code limit or compliance Pass/Fail; legacy sprinkler status no longer chooses a limit.
- **GFA aggregation** (`gfa_aggregator`): accountable vs exempt GFA roll-up (`floors` array in JSON)
- **Layout sorting** (`layout_sort`): OCR/layout ordering helper by X/Y coordinates

OTTV, MOE exit width, and occupant load formulas live in `hk-architect-calculator` markdown only.

---

## Folder Structure

```text
Skills-Architects-HK/
├── hk-architect-master/           # Skill content
│   ├── SKILL.md                   # Master router: hk-architect-master
│   ├── main.py                    # JSON stdin entry point
│   ├── subskills/                 # specialist modules
│   ├── references/
│   │   ├── foundation.md          # Routine lookup tables
│   │   ├── compliance.md
│   │   ├── operational.md
│   │   ├── domain_terms.json
│   │   ├── config.json
│   │   ├── catalogues/            # Item, practice-note, and circular rows
│   │   ├── templates/
│   │   └── hk-*.md                # Module deep-dives
│   ├── scripts/
│   │   ├── calculators.py
│   │   └── dispatcher.py
│   ├── evals/
│   │   └── evals.json
│   └── VERIFICATION.md
├── hk_architect_skills/           # pip install -e .
│   ├── dispatcher.py
│   ├── paths.py
│   └── core/calculators.py        # Re-export shim → scripts/
├── hk-architect-master-workspace/ # Eval outputs (gitignored)
├── hk_s_reference/               # Statutory source archive
└── HTML/                         # Bilingual Revision Atlas
```

### Breaking change (v2.1 layout)

The skill folder was renamed from `Claude Desktop/` to `hk-architect-master/` to match `skill_metadata.name` in `references/config.json`. Update existing paths to the new folder.

---

## Verification

See the [verification prompts](hk-architect-master/VERIFICATION.md) and [formal eval cases](hk-architect-master/evals/evals.json).

---

## Example Prompts

- "Classify this mixed-use tower under BO/PNAP and flag key compliance risks."
- "Check egress strategy for a 28-storey composite building with two scissor stairs."
- "What OZP and lease constraints should I validate before concept massing?"
- "Compare OTTV/RTTV reduction options for a west-facing facade in Hong Kong."
- "Draft a submission sequence from general building plans to OP."
- "Evaluate whether this A&A scope falls under MWCS or full approval."
- "Build a consultant fee proposal with scope boundaries and additional-services triggers."
- "Use the calculator to aggregate GFA with exempt features and report accountable GFA."

---

## Standards and Frameworks

This suite is designed around Hong Kong practice and frequently references:

- Buildings Ordinance (Cap. 123) and related regulations
- PNAP series (including APP-2, APP-40, APP-130, APP-152, ADV-36, ADV-49)
- Code of Practice for Fire Safety in Buildings
- Design Manual: Barrier Free Access
- Town Planning Ordinance and OZP-driven planning controls
- BEAM Plus workflows and environmental performance expectations

Always verify project-specific conditions (OZP notes, lease clauses, and authority comments), since those can override rule-of-thumb guidance.

---

## Credits

This project is a Hong Kong localization and expansion of the original [Skills-Architects](https://github.com/Amanbh997/Skills-Architects) framework by Abhinav Bhardwaj, adapted for local regulations, workflow realities, and delivery practice.

The project uses the [MIT License](LICENSE).
