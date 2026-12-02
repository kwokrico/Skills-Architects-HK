# Hong Kong Architecture Revision Atlas · 香港建築溫習圖集

Open the [pilot homepage](public/index.html) or [繁體中文版](public/zh/index.html). To use a consistent browser origin for saved revision sessions, serve the generated directory locally. From this folder run:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory public
```

Open [the local site](http://127.0.0.1:8765/). Use the language link in the header at any point. Bookmarks, self-ratings and scored answers belong to the browser profile and site address.

For a short session, choose **Practise occupation permits · 2 questions** or **佔用許可證練習 · 2 道題目** on the homepage. After the recall and scenario questions, you can retry outstanding misses from that attempt. **My revision** keeps the backlog across all sets.

The [five-minute timing pilot](outputs/five-minute-timing-pilot/Facilitator-guide.md) compares this set with the illustrated offset-column session in English and Traditional Chinese. The facilitator guide includes the four study conditions and a blank timing scorecard.

## Site map · 網站導覽

Follow either revision path to the same lesson. The language switch opens the corresponding page in English or Traditional Chinese and keeps your place during practice.

```mermaid
flowchart LR
    home["Home · 首頁"] --> topics["By topic · 按主題"]
    topics --> groups["Subject groups"] --> topic["Topic"] --> lesson["Lesson and worked example"]

    home --> papers["By paper · 按試卷"]
    papers --> taught["Papers 1–8"] --> lesson
    papers --> mock["March 2027 integrated Paper 3/4/5 mock"]
    mock --> examresult["Timed result and answer review"]
    lesson --> exercise["Papers 6–8 · Drawing or case study exercise and self-review"]
    papers --> interview["Professional Interview · 專業面試"]
    interview -->|Why this rule or practice exists| lesson
    interview --> objective["Interview objectives"] --> oral["18 dedicated cases"]
    topic --> oral
    oral --> practise
    interview -->|Answer aloud| practise["Practise · 練習"]

    lesson --> source["Supporting source"]
    lesson -->|Recall and scenario questions| practise
    practise --> results["Results and feedback"] --> revision["My revision · 我的溫習"]
    revision -->|Resume a set or retry questions| practise

    home --> search["Search and reference · 搜尋及參考資料"]
    search --> lesson
    search --> source
    home --> explore["Explore · 圖解"]
    explore --> maps["Project stages, statutory documents, handover records"]
```

The atlas has **249 distinct paper lessons and 18 dedicated interview cases** in English and Traditional Chinese. Paper 1 has 32 lessons and Paper 2 has 29. The technical papers cover structures (50), services and environmental controls (57), and materials and technology (56). Papers 4 and 5 share the podium rainwater tank lesson. Every illustrated lesson includes an annotated diagram, two scored questions with feedback and a “why” interview prompt. The [Professional Interview](public/papers/interview/index.html) and [專業面試](public/zh/papers/interview/index.html) pages offer all 267 oral prompts. Students can also open the dedicated cases from their subject topics or practise them in sets by interview objective.

[Paper 6 · Site Design](public/papers/6/index.html) has seven lessons including two four-hour site-design briefs. [Paper 7 · Building Design](public/papers/7/index.html) has eight including two six-hour building-design briefs. [Paper 8 · Case Study](public/papers/8/index.html) has eleven covering project selection, research, appraisal, report editing, a candidate-led panel rehearsal and a worked comparison of descriptive and analytical writing. Each includes a practical brief, a defined drawing or written output, and self-review criteria. 繁體中文入口：[場地設計](public/zh/papers/6/index.html) · [建築設計](public/zh/papers/7/index.html) · [個案研究](public/zh/papers/8/index.html)。

Open **Written lessons with marking guides** on [Paper 1](public/papers/1/index.html) for four essays and [Paper 2](public/papers/2/index.html) for seven. Each includes an original case, a written deliverable and a ten-point self-marking guide. [試卷一](public/zh/papers/1/index.html) · [試卷二](public/zh/papers/2/index.html)

The March 2027 integrated Paper 3/4/5 mock uses 75 existing MCQs and 15 new questions across three project briefs. Its 150-minute clock continues through reloads and language changes. [Start in English](public/papers/integrated-345/index.html) · [開啟繁體中文模擬試卷](public/zh/papers/integrated-345/index.html)

The [assessment coverage review](ASSESSMENT-COVERAGE-REVIEW.md) compares all eight papers and the Professional Interview with HKIA objectives and records the status of the integrated mock and written practice.

The [Papers 3–5 coverage map](PAPERS-3-5-COVERAGE.md) links all 162 distinct published lessons across these papers to study-guide sections and handbook objectives.

The [Papers 6–8 coverage map](PAPERS-6-8-COVERAGE.md) links all 25 bilingual cases to handbook objectives, related material from Papers 1–5 and the work students produce.

The [Professional Interview coverage map](PROFESSIONAL-INTERVIEW-COVERAGE.md) indexes all 267 bilingual “why” questions and links the 18 dedicated cases, including the logbook exercise and 30-minute personal case-study panel.

## Rebuild and check

```powershell
python -B build_site.py
python -B -m unittest discover -s tests
node --test tests/progress.test.cjs
```

For the browser checks, start the local server above and run `node tests/journeys.cjs` with Playwright and Chromium available. `PLAYWRIGHT_MODULE` can point to an existing Playwright installation, `CHROME_BINARY` can select a local Chrome executable, and `ATLAS_BASE` can select another site address. The checks follow both revision routes in both languages and switch languages during an active question.

Run `node tests/integrated-mock.cjs` against the same server to check the bilingual timed sitting, scoring and automatic submission.

Run `node --test tests/short-practice.cjs` with the same browser settings to check the homepage starter, attempt-specific retry and practice recovery in both languages.

The Python generator uses the standard library. Keep this folder alongside the original skill sources when rebuilding. Publish only `public/`. The build checks reviewed source fingerprints and emits separate, linked English and Traditional Chinese pages with shared lesson and question identifiers.

The [specification](SPEC.md), [implementation plan](PILOT-PLAN.md) and [mockups](mockups/) record the original pilot design. Both languages now cover the interface and study material.
