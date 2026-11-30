# Five-minute practice for the Hong Kong Architecture Revision Atlas

**CEO review · 30 November 2026 · Selective Expansion · reviewed at `a797743`**

**Decision:** Proceed with B as a product direction. A learner should be able to open the atlas, practise one architectural judgment, see feedback and reach a clear finish in a short break. Start with a single coherent lesson. Treat five minutes as a target until learners have completed the journey in English and Traditional Chinese.

## What the atlas can already deliver

The published bank contains 664 prompts across 250 lessons and interview cases. Of these, 50 lessons give two prompts each, 182 give three and 18 interview cases give one. The existing Occupation permits set asks for recall and then presents a scored scenario with source-linked feedback. It already reaches a useful stopping point. An illustrated lesson such as *Where does an offset column carry its load?* adds a third question about a drawing. These two sets make a practical timing comparison. An oral case with a single prompt can still take longer than either.

The first-visit homepage emphasizes topic and paper browsing. The general Practise link defaults to all 664 prompts. Nine of the 51 topic pages offer reading guidance without a dedicated lesson. The strongest opportunity is to make a small, coherent practice set visible at entry and preserve its boundary through results and retry.

| Review call | Basis | Consequence for B |
|---|---|---|
| Give the short set a direct homepage entry with a subject and count | A fresh desktop or mobile visit to Practise showed 664 questions. Existing lesson-specific links already narrow the set. | The learner can judge the commitment before starting. |
| Make the result belong to this attempt | The result screen offers every eligible historical miss. With a recall marked for review in each of two lessons, the model returned both in the retry set. | An action labelled “Retry this set’s misses” must select from this attempt. Keep the general backlog available in My revision. |
| Explain why a session cannot open | An unknown session opened the full picker. With the data bundle unavailable, the practice controls were empty. Both occurred in browser checks. | Give each failure a distinct explanation and an actionable recovery. |

## 1. Architecture

Reuse the generator, per-lesson practice links, shared bilingual question bank and current session model. The simplest publishable B is a homepage entry that names a lesson and links to its existing picker with a visible count. A learner deliberately starts a session there. An editorial choice at build time is sufficient for the pilot. Reusing the full lesson preserves its case, source and diagram context. A random slice of the global bank could split that context or repeatedly favour the first lessons.

```mermaid
flowchart LR
  Content[Bilingual lesson and source] --> Build[Static generator]
  Build --> Home[Homepage entry with topic and count]
  Build --> Bank[Shared bank of prompts and revisions]
  Home --> Picker[Confirm short set]
  Bank --> Picker
  Picker --> Snapshot[Save ordered prompt IDs and revisions]
  Snapshot --> Answer[Recall or scored scenario]
  Answer --> Feedback[Feedback and source]
  Feedback -->|Prompts remaining| Answer
  Feedback -->|Finished| Result[Result for this attempt]
  Result -->|Optional| Retry[Retry this attempt's misses]
  Snapshot -->|Reload or switch language| Answer
  Picker -->|Data unavailable| Reading[Recovery message and static lesson]
```

Publish the homepage, picker and compatible assets together. A rollback can restore the previous homepage entry while existing lesson-based session URLs continue to resolve. A separate timer, service or database would introduce dependencies without establishing whether the short session helps learners.

## 2. Error and recovery

| Trigger | Current behaviour | Release expectation |
|---|---|---|
| `data.js` fails to load while JavaScript is enabled | The study script exits when the bank is absent. The practice area is empty. The existing `noscript` message cannot cover this case. | Render a static link to the featured lesson and a readable explanation until controls are ready. Offer reload. |
| Session URL is opened in another profile or after storage is cleared | Session lookup misses and silently renders the default picker. | Explain that this session is unavailable in this browser. Offer the bounded starter. |
| Configured lesson is missing or resolves to zero prompts | The existing picker displays an empty-set message and omits Start. | Reject an invalid featured lesson at build time. Offer a usable reading route for a stale link. |
| Storage access or writes fail, including storage quota errors | The store catches the failure, retains state in memory and warns that progress may be lost. | Keep the current sitting usable. Acknowledge resume only when progress was saved. |
| Saved JSON cannot be decoded or fails the version/shape check | The store recovers and displays a notice. | Keep that notice reachable from the short-session entry. |
| A prompt is updated or withdrawn during a saved sitting | The old revision cannot be scored. The learner can continue past a retired item. | Identify it in results and exclude it from the retry count. |

## 3. Security and privacy

The site is a static, browser-local study tool. An attempt identifier refers to state in that browser profile. Sharing its URL does not transfer answers. A shared profile can expose past attempts to the next person using the same profile. Keep the recovery copy explicit about where to resume.

The suggested starter reuses known lesson IDs and escaped display text. Validate a featured ID against the generated bank, handle an unknown ID explicitly, and keep external document URLs in the reviewed catalogue. Publish the existing public projection of the lesson data. The Python suite checks for private source paths and fingerprints in the public payload. Scores are self-study feedback, with answers already delivered to the client. This review examined the local data boundary and publication code. Hosting headers, production settings and the substantive currency of cited regulations were outside the local checks.

## 4. Data flow and interaction edges

| Input or interaction | Behaviour to preserve or specify |
|---|---|
| Fresh visit with a valid lesson | Render the topic and exact prompt count in both languages. Start once and store the selected prompt IDs, order and revisions. |
| No selection, blank selector, unknown ID or very long list | Today an absent or empty selector defaults to all. A wholly unknown selector resolves to zero. Use an explicit, validated short-set entry so these inputs cannot enlarge the pilot. Keep legitimate full-paper links working. |
| Empty bank, partial asset load or slow connection | Offer the static lesson immediately. Enable Start only when the promised set is available. Display a failure state if loading fails. |
| Repeated Start, Submit, Skip or Next | A repeated scored action is guarded in the model. Test rapid activation on the rendered controls as well. One gesture should create at most one session or advance one prompt. |
| Back, reload, navigation away or language switch | Restore the stored prompt, reveal, choice and submitted feedback. Return from results to the same attempt. Check both browser history and the file-view fallback. |
| A stale tab or a simultaneous edit | Storage events refresh the view and the store reads before writing. The whole-state write can still lose an overlapping edit. Test a same-session conflict before promising reliable multi-tab use. |
| Skip every item, retire an item or retry with no misses | Show skipped and retired items separately from correct answers. “Finished” describes reaching the end. Omit retry when this attempt has no eligible misses. |

## 5. Code quality

Keep selection, snapshotting and scoring in the existing model. `questionsFor` currently resolves selectors in bank order, and `start` snapshots the result. The picker independently calls the selector to display the count. Both must continue to agree. The lowest-risk first version can reuse `?set=<lesson-id>` throughout. If a later version picks a different subset of prompts, resolve it once and pass that ordered snapshot through to the session.

The existing retry helper is deliberately global and shared by Home, My revision and Results. Restrict the change to the result action. Globally narrowing the helper would silently remove access to earlier misses. Keep the generic picker, integrated mock and long paper sets independently addressable.

## 6. Tests and verification

**Passed:** 7 Python generator/site tests against a temporary rebuild and 8 JavaScript progress-model tests. Two focused headless Chrome journeys used the committed public files at a local test origin. One started in English at 375 px, the other in Traditional Chinese at 1440 px. Each confirmed the 664-question default, completed the two-prompt Occupation permits set across a language change and reload, reached the two-item result without horizontal overflow, and reproduced the missing-session and missing-bundle behaviours. A model check also confirmed that two separate lessons contribute to the same retry backlog.

| Flow from the diagram | Existing evidence | B-specific acceptance check |
|---|---|---|
| Publish → homepage → picker | Generator validates lesson sources and local routes in both languages. | A fresh visitor sees the featured subject and count. Its link resolves to the same bounded set in both languages. |
| Start → answer → feedback | Model tests cover duplicate submissions, skips, rating, feedback and revisions. Focused browser journeys exercised the current two-question route. | Rapid activation, keyboard-only completion, a drawing on a narrow phone, and the bilingual result for the proposed entry. |
| Save → leave → resume | Model tests exercise bad or blocked storage. Focused journeys exercised reload and language changes. | Back/Forward, simultaneous tabs and an unavailable session with a bounded recovery action. |
| Finish → scoped retry | Global retry and score history have model coverage. | Seed an older miss, finish a new set and verify that the new result retries only its own eligible misses. |
| Slow or failed load → fallback | Browser check reproduced empty controls on a failed payload. | The static fallback works with scripts disabled, missing or delayed. |

The full repository browser suites, a real mobile device, assistive technology and a learner timing trial were not run. Browser automation establishes behaviour, not the duration of study or whether a learner understood the material.

## 7. Observability and learning evidence

The product measure is whether a learner reaches feedback and can explain the decision within the available break. A completion counter alone would count someone who skips every prompt. For a small pilot, record time from homepage to first question and to results, answered versus skipped items, and whether the learner can explain one takeaway. Observe English and Traditional Chinese sessions separately, starting with the two-question and illustrated three-question examples. Keep content reading, diagram inspection and feedback reading inside the measured interval.

For release operations, run a fresh-browser smoke check after publishing the static bundle. A missing control, count mismatch or failed data asset should fail the check. First inspect the published HTML and asset paths together, then restore the last compatible bundle if necessary. The site currently provides local notices, with no verified production monitoring in this review. A hosted analytics pipeline is a separate decision. The pilot can collect the evidence directly.

## 8. Database and state management

Browser storage already holds stable question IDs, revisions, outcomes and cursor positions shared across language views. Existing lesson-based sessions fit the proposed pilot without a data migration. Snapshot the chosen set at Start so tomorrow’s featured lesson cannot change today’s saved sitting. A retry should have its own attempt and leave the original result intact.

Every answer serializes the full progress object. Completed sessions accumulate, and a full-bank session allocates all 664 item records at Start. These are relevant limits for frequent learners and browsers with little storage. Preserve old attempts when deploying B. Measure growth before choosing a retention policy that would discard study history.

## 9. API and navigation contracts

The public contract comprises static URLs and the browser-state format. Existing selectors include all lessons, interview, missed prompts, a single lesson and comma-separated lesson IDs. An attempt URL uses a session ID. The language switch carries the query and fragment to the corresponding page. No server endpoint, authorization service or rate limit is needed for B.

Use the same bilingual lesson ID for the first short entry. If a dedicated quick selector becomes necessary, explicitly recognize it in the picker, selector and displayed set title. Today an unrecognized selector is treated as a lesson list and can render an unavailable set. A stale session needs a distinct recovery route. Keep existing bookmarked paper, topic and interview URLs compatible.

## 10. Performance and scale

The 3,391-byte English homepage includes the shared 1,004,186-byte question bundle. The English practice page is 131,723 bytes and includes 182 diagram templates before a learner chooses a question. These are on-disk sizes. Transfer compression, cache hits, network latency and device parsing time were not measured. The templates add markup even when the chosen lesson needs no illustration.

At 10× traffic a static host can cache shared assets. At 10× content every cold client would still pay for a larger shared bank under the present design. At 100× history the synchronous browser-state read/write is the more relevant per-learner risk. Measure a cold mobile visit and a returning profile with substantial history separately. Consider splitting the bank or loading figure markup on demand if measurements justify the complexity. Check direct-file compatibility before changing asset loading.

## 11. Design and learner experience

Place a first-visit action alongside the two main revision routes. For the pilot, wording such as **“Practise occupation permits · 2 questions”** makes a concrete promise. On a return visit, show the active short set and its position with a clear Resume action. Keep paper browsing and the timed integrated mock recognizable as different commitments.

Preserve keyboard focus on the new question and on feedback, visible progress, source inspection, the language switch and separate treatment of self-rated recall and scored scenarios. Show the takeaway before inviting another attempt. For a result with older misses in the profile, name the two destinations clearly: retry this attempt’s misses, or open the full backlog in My revision. Use “about five minutes” only after timed observations support it in both languages.

## CEO review summary

**Mode:** Selective Expansion. **Status:** DONE_WITH_CONCERNS. All 11 areas reviewed. The proposed B experience has not been built or timed.

**Strongest challenges:** The default entry opens a 664-question set. The result’s retry can expand into unrelated work. A missing session or failed data bundle can silently break the intended path.

**Recommended sequence:** First use the existing two-question Occupation permits set to verify homepage entry, feedback, a bounded retry and recovery. Compare it with the illustrated offset-column lesson in a timed bilingual pilot. Over the next year, the useful outcome is a learner who can start, finish and revisit one well-evidenced architectural judgment whenever a short break is available.

**Accepted scope:** Review of a bounded five-minute practice direction with a visible count, feedback and a clear finish. The particular pilot lesson, result wording and release checks above are recommendations. Implementation requires a separate request.

**Decisions for implementation:** Choose the pilot lesson before building the entry. Define retry membership before connecting results. Verify saved-session and bilingual behaviour during integration. Choose the duration label after the timing trial.

**Optional expansion for a separate decision:** Label reading-only topics in topic lists. It could prevent a learner from opening one of nine topics expecting a practice set. It can ship independently.

**Deferred:** Editorial rotation until repeat-use feedback supports it. Adaptive selection until there is evidence a fixed starter underserves returning learners. Asset splitting until a cold-device measurement identifies a bottleneck. Hosted analytics until there is a need beyond the pilot.

**Outside this review’s implementation scope:** Changes to website code, account sync, exam simulation, curriculum expansion, and verification of statutory or examination guidance.

## Evidence in the repository

- [Homepage and topic generation](../HTML/build_site.py) and [published homepage](../HTML/public/index.html)
- [Occupation permits lesson](../HTML/public/lessons/occupation-permits/index.html) and [offset-column lesson](../HTML/public/lessons/offset-column-load-path/index.html)
- [Practice selection, persistence, scoring, retries and rendering](../HTML/assets/study.js)
- [Language switching, source inspection and focus restoration](../HTML/assets/browse.js)
- [Generator tests](../HTML/tests/test_site.py), [progress tests](../HTML/tests/progress.test.cjs) and [existing browser journeys](../HTML/tests/journeys.cjs)
