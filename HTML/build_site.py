"""Generate the English and Traditional Chinese static revision atlas."""
import argparse
import hashlib
import json
import posixpath
import shutil
from html import escape
from pathlib import Path

import document_maps
from catalogue import BASE, HANDBOOK, MAPPINGS, PAPERS, PUBLICATIONS, STAGES, STAGE_READING, TERMS, bi, read_topics

GROUPS, TOPICS = read_topics()
NAV = [("", "Home", "首頁"), ("topics", "By topic", "按主題"), ("papers", "By paper", "按試卷"),
       ("explore", "Explore", "圖解"), ("practice", "Practise", "練習"), ("revision", "My revision", "我的溫習")]
L10N = {"written": bi("Written lessons with marking guides", "附評分準則的筆試課節"),
        "lecture": bi("Lecture-backed lessons", "講座對應課節"), "reading": bi("Related practice reading", "相關實務閱讀"),
        "guide": bi("Illustrated study guide lessons", "學習指南圖解課節"),
        "handbook": bi("Illustrated handbook lessons", "專業評核手冊圖解課節")}
LESSONS = {}
DOCUMENT_MAPS = {}
MOCK_ROUTE = "papers/integrated-345"
MOCK_TITLE = bi("Integrated Building Technologies · March 2027 mock", "綜合建築技術 · 2027 年 3 月模擬試卷")
MOCK_FORMAT = bi("Paper 3/4/5 · 90 multiple-choice questions · 150 minutes", "試卷 3/4/5 · 90 道選擇題 · 150 分鐘")
INTERVIEW_OBJECTIVES = {
    "1": bi("Buildings Ordinance", "《建築物條例》"),
    "2": bi("Building Regulations", "建築物規例"),
    "3": bi("Other ordinances and codes", "其他條例及守則"),
    "4": bi("Construction knowledge", "建造知識"),
    "5": bi("Contract administration", "合約管理"),
    "6": bi("Professional ethics", "專業道德"),
    "maturity": bi("Professional maturity and personal experience", "專業判斷及個人實務經驗"),
}
REPO = BASE.parent
REVIEWED_ROUTES = {
    "hk-architect-master/references/hk-pow-stages-0-7.md":
        ("1a1327963e6cc7dbbe09874278b70ef3609d49739d03b3e74246488220dbb025", "stage checklist readings"),
    "hk_s_reference/STATUTORY_READING_GUIDE.md":
        ("7cbadee4242f03a38ca64451b21a3ab4540035b9b36d3bda6436aeee897b3482", "statutory reading notes"),
    "hk-architect-master/subskills/hk-professional-assessment/hk-professional-assessment.md":
        ("bd6b2c0373bcb4e6fd0567c8c8a3e0499da7f92577cf8aa726c48ea5656d5d5a", "paper mappings"),
    "hk-architect-master/subskills/hk-plan-of-work/hk-plan-of-work.md":
        ("235fb01bcc32537b816522f89e6752fc26c4c449e26299590b29df4a56ec5d37", "stage timeline"),
    "hk_s_reference/statutory-document-relationships.canonical.json":
        ("579f0dcbd6cad45cf9b479caf5d2165fcad37029e46ca9ae24e139b5ca75f895", "document map"),
}


def check_source(path, expected, dependent):
    content = (REPO / path).read_bytes().replace(b"\r\n", b"\n")
    hashes = {hashlib.sha256(data).hexdigest() for data in (content, content.replace(b"\n", b"\r\n"))}
    if expected.lower() not in hashes:
        raise ValueError(f"Review {dependent} after changes to {path}")


def load_lessons():
    for path, (fingerprint, dependent) in REVIEWED_ROUTES.items():
        check_source(path, fingerprint, dependent)
    records = []
    for filename in ("lessons.json", "paper-1-2-lessons.json", "paper-3-5-lessons.json",
                     "paper-6-lessons.json", "paper-7-lessons.json", "paper-8-lessons.json",
                     "assessment-rehearsals.json", "paper-1-2-written-lessons.json"):
        records.extend(json.loads((BASE / "content" / filename).read_text(encoding="utf-8-sig")))
    expected = {entry[0] for entries in MAPPINGS.values() for entry in entries}
    if len(records) != len(expected) or {r["id"] for r in records} != expected:
        raise ValueError("Every paper lesson needs a unique ID and a paper mapping")
    for filename in ("interview-statutory.json", "interview-works-contract.json", "interview-professional-practice.json"):
        cases = json.loads((BASE / "content" / filename).read_text(encoding="utf-8-sig"))
        for case in cases:
            if case["interviewObjective"] not in INTERVIEW_OBJECTIVES or not case["caseNumber"] or not case["basis"]:
                raise ValueError(f'Incomplete interview case: {case["id"]}')
        records.extend(cases)
    if len({r["id"] for r in records}) != len(records):
        raise ValueError("Duplicate lesson ID")
    for r in records:
        if r["topic"] not in TOPICS:
            raise ValueError(r["id"])
        for src in [r, *r.get("extraSources", [])]:
            check_source(src["sourceFile"], src["sourceHash"], r["id"] + " lesson and prompts")
        for field in ["title", "objective", "example", "recall", "recallAnswer", "sourceTitle", "sourceLocator"]:
            assert all(r[field].get(k) for k in ("en", "zh")), (r["id"], field)
        if "interviewObjective" not in r:
            if not 0 <= r["correct"] < len(r["choices"]) == len(r["feedback"]) == 3:
                raise ValueError(r["id"])
            for v in [r["scenario"], *r["choices"], *r["feedback"]]:
                assert all(v.get(k) for k in ("en", "zh")), r["id"]
        for v in r["body"]:
            assert all(v.get(k) for k in ("en", "zh"))
        if "basis" in r:
            if r["basis"] not in ("stated", "application", "practice") or not all(r["followUp"].get(k) for k in ("en","zh")):
                raise ValueError(f'Incomplete oral exercise: {r["id"]}')
        if "exercise" in r:
            for field in ("brief", "deliverable", "review"):
                if not all(r["exercise"].get(field, {}).get(lang) for lang in ("en", "zh")):
                    raise ValueError(f'Incomplete project exercise ({field}): {r["id"]}')
            for criterion in r["exercise"].get("criteria", []):
                if not all(criterion.get(lang) for lang in ("en", "zh")):
                    raise ValueError(f'Incomplete marking criterion: {r["id"]}')
        if "diagram" in r:
            figure = r["diagram"]
            question = r["diagramQuestion"]
            if not (BASE/"assets"/(r["id"] + ".svg")).is_file() or len(figure["notes"]) != 3:
                raise ValueError(f'Incomplete annotated figure: {r["id"]}')
            if not 0 <= question["correct"] < len(question["choices"]) == len(question["feedback"]) == 3:
                raise ValueError(f'Invalid diagram question: {r["id"]}')
            for field in [figure["caption"], figure["alt"], *figure["notes"], question["scenario"], *question["choices"], *question["feedback"]]:
                if not all(field.get(lang) for lang in ("en", "zh")):
                    raise ValueError(f'Missing figure or question translation: {r["id"]}')
    by_file = {r["sourceFile"]: r for r in records if r["id"] in PUBLICATIONS}
    for r in records:
        r["publication"] = PUBLICATIONS.get(r["id"], r["sourceTitle"])
        for source in r.get("extraSources", []):
            canonical = by_file[source["sourceFile"]]
            source["publication"] = PUBLICATIONS[canonical["id"]]
            source["officialUrl"] = canonical["officialUrl"]
    folders = {p.name for p in (REPO / "hk-architect-master/subskills").iterdir() if p.is_dir() and (p / (p.name + ".md")).exists()}
    assert set(TOPICS) == folders and len(GROUPS) == 6
    return {r["id"]: r for r in records}


def mock_data(lessons, public):
    folder = BASE / "content"
    section_a = json.loads((folder / "integrated-mock-section-a.json").read_text(encoding="utf-8-sig"))
    givens = json.loads((folder / "integrated-mock-givens.json").read_text(encoding="utf-8-sig"))
    briefs = json.loads((folder / "integrated-mock-briefs.json").read_text(encoding="utf-8-sig"))
    paper_for = {entry[0]: paper for paper in ("3", "4", "5") for entry in MAPPINGS[paper]}
    counts = dict.fromkeys(("3", "4", "5"), 0)
    context = {}
    if len(section_a) != 75 or len(set(section_a)) != 75:
        raise ValueError("The mock requires 75 distinct existing MCQs")
    for ref in section_a:
        slug, _, kind = ref.rpartition(".")
        if slug not in paper_for or kind not in ("scenario", "diagram"):
            raise ValueError(f"Unknown technical MCQ: {ref}")
        r = lessons[slug]
        if kind == "diagram" and "diagramQuestion" not in r:
            raise ValueError(f"Missing diagram question: {ref}")
        counts[paper_for[slug]] += 1
        context.setdefault(slug, {})
        if kind == "diagram":
            context[slug]["diagram"] = r["diagram"]
    if set(counts.values()) != {25}:
        raise ValueError(f"Expected 25 questions per technical paper: {counts}")

    def bilingual(field):
        return all(isinstance(field.get(k), str) and field[k].strip() for k in ("en", "zh"))

    for slug, setup in givens.items():
        if slug not in context or not bilingual(setup):
            raise ValueError(f"Invalid mock question setup: {slug}")
        context[slug]["example"] = setup

    if len(briefs) != 3 or len({b["id"] for b in briefs}) != 3:
        raise ValueError("The mock requires three distinct project briefs")
    ids = set(section_a)
    for brief in briefs:
        if not all(bilingual(brief[k]) for k in ("title", "brief")) or len(brief["questions"]) != 5:
            raise ValueError(f"Incomplete project brief: {brief['id']}")
        if any(slug not in paper_for for slug in brief.get("lessons", [])):
            raise ValueError(f"Unknown supporting lesson: {brief['id']}")
        for q in brief["questions"]:
            if (not q["id"] or q["id"] in ids or len(q["choices"]) < 2
                    or type(q["correct"]) is not int or not 0 <= q["correct"] < len(q["choices"])
                    or not all(bilingual(v) for v in (q["scenario"], q["explanation"], *q["choices"]))):
                raise ValueError(f"Invalid integrated question: {q['id']}")
            ids.add(q["id"])
    payload = {"sectionA": section_a, "briefs": briefs, "context": context}
    fingerprint = [payload, [public[slug]["revision"] for slug in context]]
    payload["revision"] = hashlib.sha256(json.dumps(fingerprint, sort_keys=True).encode()).hexdigest()[:16]
    return payload


def drawing(kind):
    if kind == "paper":
        paths = '<path d="m12 28 45-14 31 40-46 16z m2 4-3 5 31 40 47-17-2-5 m-72-16-3 6 31 39 47-18-2-6 M27 31l24-7m-20 12 25-7m-21 12 22-7"/>'
    else:
        paths = ''.join(f'<path d="m6 {y} 39-20 44 20-40 21z m0 0v3l43 21 40-21v-3"/>' for y in [52, 41, 30, 19])
        paths += '<path d="M14 20v32m29-49v32m8 5v31m31-49v32"/>'
    return f'<svg class="drawing" viewBox="0 -4 96 94" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1">{paths}</svg>'


ARROW = '<span class="arrow" aria-hidden="true">→</span>'
MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" fill="#214ba8"/><path d="M6 25V14l19-9M12 25V13m6 12V10" fill="none" stroke="white" stroke-width="1.4"/></svg>'
SEARCH_ICON = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>'


class Page:
    def __init__(self, lang, route):
        self.lang, self.route = lang, route
        self.prefix = "zh/" if lang == "zh" else ""
        self.directory = self.prefix + route

    def t(self, en, zh):
        return zh if self.lang == "zh" else en

    def v(self, val):
        return escape(val[self.lang])

    def url(self, route, lang=None):
        path, sep, anchor = route.partition("#")
        prefix = self.prefix if lang is None else ("zh/" if lang == "zh" else "")
        dest = posixpath.join(prefix, path, "index.html")
        return posixpath.relpath(dest, self.directory or ".") + (sep + anchor if sep else "")

    def a(self, route, label, cls=""):
        return f'<a class="{cls}" href="{self.url(route)}">{label}</a>'

    def row(self, route, label, sub=""):
        return self.a(route, f'<span><strong>{label}</strong><small>{sub}</small></span>{ARROW}', "row")

    def crumb(self, *pairs):
        return '<div class="crumb">' + ' <span aria-hidden="true">/</span> '.join(self.a(k,v) for k,v in pairs) + '</div>'

    def paper_title(self, k):
        return (self.t(f"Paper {k} · ", f"試卷 {k} · ") if k != "interview" else "") + self.v(PAPERS[k])

    def lessons(self, ids):
        return ''.join(self.row("lessons/"+k, self.v(LESSONS[k]["title"]), self.v(LESSONS[k]["objective"])) for k in ids)

    def practice_link(self, ids):
        if not ids:
            return ""
        return f'<a class="button primary" href="{self.url("practice")}?set={",".join(ids)}">{self.t("Practise this set","開始本組練習")} {ARROW.replace("arrow","next")}</a>'

    def short_practice_link(self):
        label = self.t("Practise occupation permits · 2 questions", "佔用許可證練習 · 2 道題目")
        return f'<a class="button primary" href="{self.url("practice")}?set=occupation-permits">{label}</a>'

    def practice_page(self):
        message = self.t("If the questions do not appear, reload the page or open the lesson below.",
                         "如果練習題未能顯示，請重新載入此頁或閱讀以下課節。")
        reading = self.a("lessons/occupation-permits", self.t("Read the occupation permits lesson", "閱讀佔用許可證課節"))
        reload_link = f'<a href="" data-reload-practice>{self.t("Reload practice", "重新載入練習")}</a>'
        no_script = self.t("Enable JavaScript for interactive practice.", "請啟用 JavaScript 以使用互動練習。")
        fallback = (f'<div id="study"><p>{message}</p><noscript>{no_script}</noscript>'
                    f'<div class="actions">{reload_link}{reading}</div></div>')
        missing = self.t("This saved session is unavailable in this browser.", "此瀏覽器找不到這次練習的進度。")
        recovery = f'<template id="missing-session"><p class="notice">{missing}</p>{self.short_practice_link()}</template>'
        figures = "".join(f'<template id="figure-{slug}">{self.lesson_figure(slug, r["diagram"])}</template>'
                          for slug, r in LESSONS.items() if "diagram" in r)
        return fallback + recovery + self.mock_link() + figures

    def search_form(self):
        label = self.t("Search topics, papers, terms or sources", "搜尋主題、試卷、詞彙或資料來源")
        return f'<form class="search-bar" action="{self.url("search")}"><button aria-label="{self.t("Search","搜尋")}">{SEARCH_ICON}</button><input type="search" name="q" aria-label="{label}" placeholder="{label}"></form>'

    def layout(self, title, body):
        t = self.t
        site = t("Revision Atlas", "建築溫習圖集")
        nav = "".join(f'<a href="{self.url(k)}"'+(' aria-current="page"' if self.route.split("/")[0]==k else '')+f'>{t(en,zh)}</a>' for k,en,zh in NAV)
        alt = "en" if self.lang == "zh" else "zh"
        asset = posixpath.relpath("assets", self.directory or ".")
        root = posixpath.relpath(self.prefix or ".", self.directory or ".")
        mock_assets = ""
        if self.route == MOCK_ROUTE:
            mock_assets = (f'<link rel="stylesheet" href="{asset}/integrated-mock.css">'
                           f'<script defer src="{asset}/mock-data.js"></script>'
                           f'<script defer src="{asset}/integrated-mock.js"></script>')
        return f'''<!doctype html>
<html lang="{t("en-HK","zh-Hant-HK")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · {site}</title><link rel="stylesheet" href="{asset}/atlas.css"><script defer src="{asset}/data.js"></script><script defer src="{asset}/study.js"></script><script defer src="{asset}/browse.js"></script>{mock_assets}</head>
<body data-route="{self.route}" data-root="{root}" data-lang="{self.lang}"><a class="skip" href="#main">{t("Skip to content","跳至內容")}</a><header class="site-head"><div class="head-inner">{self.a("",MARK+site,"brand")}<button class="menu-b" aria-controls="nav" aria-expanded="false">{t("Menu","選單")}</button><nav class="site-nav" id="nav" aria-label="{t("Main menu","主選單")}">{nav}</nav><a class="lang" lang="{t("zh-Hant-HK","en")}" hreflang="{t("zh-Hant-HK","en")}" href="{self.url(self.route,alt)}">{t("繁體中文","English")}</a></div></header><main id="main">{body}</main><footer><div class="foot-inner"><span>{t("Hong Kong Architecture Revision Atlas","香港建築溫習圖集")}</span>{self.a("search",t("Search & reference","搜尋及參考資料"))}</div></footer></body></html>'''

    def home(self):
        t = self.t
        cards = ""
        for k,kind,title,zh,desc,desc_zh,extra,extra_zh in [
                ("topics","topic","By topic","按主題","Explore 51 topics in six subject groups.","六個範疇，涵蓋 51 個主題。","Start with a design or practice question.","從設計或實務問題開始。"),
                ("papers","paper","By paper","按試卷","Browse eight assessment papers and the interview.","瀏覽八份專業評核試卷及面試。","Find mapped lessons and reading for each.","查閱每份試卷的對應課節與閱讀資料。")]:
            cards += self.a(k,drawing(kind)+f'<h2>{t(title,zh)}{ARROW}</h2><p>{t(desc,desc_zh)}<span><br>{t(extra,extra_zh)}</span></p>',"route "+kind)
        starter = f'<div class="actions">{self.short_practice_link()}</div>'
        return f'<h1 class="home-title"><span>{t("Hong Kong architecture","香港建築")}</span>{t("Revision atlas","溫習圖集")}</h1>'+starter+self.search_form()+f'<div class="routes">{cards}</div><section id="home-progress" class="home-section"></section><section class="home-section"><h2>{t("Explore the atlas","瀏覽圖解")}</h2>'+self.row("explore/handover",t("Three records at handover","移交工程的三類記錄"),t("Compare occupation, contractual completion and lease obligations.","比較佔用、合約竣工及地契責任。"))+'</section>'

    def topics(self):
        t=self.t
        body=f'<h1>{t("By topic","按主題")}</h1><p>{t("Choose a subject group to find a study question, lesson or reading pointer.","選擇範疇，查閱溫習問題、課節或閱讀指引。")}</p><div class="cards">'
        for i,g in enumerate(GROUPS):
            n=sum(v["group"]==i for v in TOPICS.values())
            body+=self.a(f"groups/{i+1}",f'<h2>{self.v(g)}</h2><span>{t(f"{n} topics",f"{n} 個主題")} →</span>',"card")
        return body+'</div>'

    def topic_lesson_ids(self, topic):
        return [slug for slug, lesson in LESSONS.items() if lesson["topic"] == topic]

    def practice_label(self, lesson_ids):
        if lesson_ids:
            return self.t("Practice available", "附練習題")
        return self.t("Reading only", "只供閱讀")

    def group(self, i):
        group=GROUPS[i]
        rows = []
        for slug, topic in TOPICS.items():
            if topic["group"] == i:
                label = self.practice_label(self.topic_lesson_ids(slug))
                rows.append(self.row("topics/" + slug, self.v(topic["title"]), label + " · " + self.v(topic["question"])))
        return self.crumb(("topics",self.t("By topic","按主題")))+f'<h1>{self.v(group)}</h1>'+''.join(rows)

    def topic(self, k):
        t=self.t
        obj=TOPICS[k]
        ids=self.topic_lesson_ids(k)
        gi=obj["group"]
        body=self.crumb(("topics",t("By topic","按主題")),(f"groups/{gi+1}",self.v(GROUPS[gi])))+f'<h1>{self.v(obj["title"])}</h1><p class="intro">{self.v(obj["question"])}</p>'
        if ids:
            n=len(ids)
            en_count="1 lesson" if n==1 else f"{n} lessons"
            prompts = sum(1 + ("scenario" in LESSONS[slug]) + ("diagramQuestion" in LESSONS[slug]) for slug in ids)
            body+=f'<div class="band">{drawing("topic")}<strong>{t(f"{en_count} · {prompts} practice prompts",f"{n} 個課節 · {prompts} 道練習題")}</strong></div>'+self.lessons(ids)+self.practice_link(ids)
        else:
            body+=f'<div class="band">{t("Topic overview · 0 pilot lessons","主題概覽 · 暫有 0 個試行課節")}</div><h2>{t("Reading route","閱讀指引")}</h2><p>{t("Use the study question above to identify a decision, who owns it, and the evidence you would need. Compare it with a worked lesson in this subject group or use the reference index.","從上方問題找出待作的決定、負責人及所需證據，再參閱同一範疇的課節或參考索引。")}</p>'
            body+=self.lessons([i for i,r in LESSONS.items() if TOPICS[r["topic"]]["group"]==gi])+self.a("search",t("Open reference index","開啟參考索引"),"button")
        if k=="hk-op-submission-strategy":
            body+=f'<h2>{t("Related topics","相關主題")}</h2>'
            for slug in ["hk-practical-completion-snagging", "hk-certificate-of-compliance"]:
                body += self.row("topics/" + slug, self.v(TOPICS[slug]["title"]), self.practice_label(self.topic_lesson_ids(slug)))
        return body

    def papers(self):
        t=self.t
        return f'<h1>{t("By paper","按試卷")}</h1><p>{t("Select a paper to see its published lessons, mapping evidence and related reading.","選取試卷以瀏覽已發佈課節、對應依據及相關閱讀。")}</p>'+self.mock_link()+''.join(self.row("papers/"+k,self.paper_title(k),self.count(k)) for k in PAPERS)

    def mock_link(self):
        return self.row(MOCK_ROUTE, self.v(MOCK_TITLE), self.v(MOCK_FORMAT))

    def integrated_mock(self):
        t = self.t
        return (self.crumb(("papers", t("By paper", "按試卷"))) + f'<h1>{self.v(MOCK_TITLE)}</h1>'
                + '<div id="integrated-mock"></div><noscript>'
                + t("Enable JavaScript to take the timed mock.", "請啟用 JavaScript 以進行限時模擬試。")
                + '</noscript><p><small><a href="https://hkia.net/en/whats-on/3/information/detail/745">'
                + t("HKIA/ARB assessment format", "香港建築師學會／建築師註冊管理局評核形式") + ' ↗</a></small></p>')

    def count(self,k):
        if k=="interview":
            n=sum("basis" in r for r in LESSONS.values())
            return self.t(f"{n} oral practice prompts", f"{n} 道口試練習題")
        n=len(MAPPINGS.get(k,[]))
        return self.t(f"{n} pilot lessons",f"{n} 個試行課節") if n else self.t("Overview · handbook reading","概覽 · 手冊閱讀")

    def interview_cases(self):
        t = self.t
        links = "".join(f'<li><a href="#objective-{key}">{self.v(label)}</a></li>'
                        for key, label in INTERVIEW_OBJECTIVES.items())
        body = f'<h2>{t("Cases by interview objective","按面試目標選擇個案")}</h2><ul>{links}</ul>'
        for key, label in INTERVIEW_OBJECTIVES.items():
            cases = [r for r in LESSONS.values() if r.get("interviewObjective") == key]
            body += f'<section id="objective-{key}"><h3>{self.v(label)}</h3>'
            for r in cases:
                title = escape(r["caseNumber"]) + " · " + self.v(r["title"])
                body += self.row("lessons/" + r["id"] + "#interview", title, self.v(r["recall"]))
            body += self.practice_link([r["id"] for r in cases]) + "</section>"
        return body

    def paper(self,k):
        t=self.t
        entries=MAPPINGS.get(k,[])
        body=self.crumb(("papers",t("By paper","按試卷")))+f'<h1>{self.paper_title(k)}</h1><p>{t("Mapped to the July 2025 HKIA/ARB handbook and available local lecture material.","依據 2025 年 7 月版香港建築師學會／建築師註冊管理局手冊及現有講座資料編排。")}</p><div class="band paper">{drawing("paper")}<strong>{self.count(k)}</strong></div>'
        if k in ("3", "4", "5"):
            body += self.mock_link()
        for basis,heading in L10N.items():
            matches=[(i,b) for i,a,b in entries if a==basis]
            if matches:
                body+=f'<h2>{self.v(heading)}</h2>'+''.join(self.row("lessons/"+i,self.v(LESSONS[i]["title"]),self.v(b)) for i,b in matches)
        body+=self.practice_link([i for i,_,_ in entries])
        if k=="interview":
            body+=f'<h2>{t("Explain the reasoning","解釋背後原因")}</h2><p>{t("Describe the problem, explain why the rule or design choice addresses it, then name the evidence you would check.","先說明問題，再解釋相關規定或設計決定如何處理問題，最後指出你會查核的證據。")}</p>'
            body+=f'<a class="button primary" href="{self.url("practice")}?set=interview">{t("Practise answering aloud","開始口試練習")}</a>'
            body+=self.interview_cases()
            body+=f'<h2>{t("Oral questions from the papers","各試卷的口試題")}</h2>'
            listed = set()
            for paper, group in MAPPINGS.items():
                body+=f'<h3>{self.paper_title(paper)}</h3>'
                for slug,_,_ in group:
                    r=LESSONS[slug]
                    if "basis" in r and slug not in listed:
                        body+=self.row("lessons/"+slug+"#interview",self.v(r["title"]),self.v(r["recall"]))
                        listed.add(slug)
        if entries:
            body+=self.row("papers/interview",t("Practise explaining why","練習解釋背後原因"),t("Oral questions drawn from these lessons","取材自課節的口試問題"))
        if k in ("3","4"):
            topic="hk-structural-systems" if k=="3" else "hk-building-services"
            body+=f'<p>{t("Study the architectural coordination interface. Design calculations require the relevant specialist engineer.","溫習建築協調的分工；專業設計計算由相關工程師負責。")}</p>'+self.row("topics/"+topic,self.v(TOPICS[topic]["title"]))
        if k=="2":
            body+=f'<p>{t("The local lecture set covers conduct. For agreement clauses, consult the applicable agreement.","本地講座資料涵蓋專業操守。查閱協議條文時，請參閱適用的協議。")}</p>'
        return body+f'<h2>{t("Assessment reference","評核參考")}</h2><p>{t("Handbook §2.2 and Appendix D · July 2025. Check HKIA announcements for the arrangement of your sitting.","手冊第 2.2 節及附錄 D · 2025 年 7 月。請按應考期查閱學會公布的安排。")}</p><a href="{HANDBOOK}">{t("HKIA · handbook and registration documents","香港建築師學會 · 手冊及報考文件")} ↗</a>'

    def lesson_figure(self, slug, figure):
        src = posixpath.relpath("assets/" + slug + ".svg", self.directory or ".")
        notes = "".join(f'<li>{self.v(note)}</li>' for note in figure["notes"])
        return (f'<figure class="lesson-figure"><figcaption>{self.v(figure["caption"])}</figcaption>'
                f'<img src="{src}" width="480" height="230" alt="{self.v(figure["alt"])}">'
                f'<ol type="A">{notes}</ol></figure>')

    def peer_feedback(self, guide):
        t = self.t
        prompts = "".join(
            f'<details class="item"><summary>{self.v(prompt["title"])}</summary>'
            f'<p>{self.v(prompt["change"])}</p><p><strong>{self.v(prompt["ask"])}</strong></p>'
            f'<p><strong>{t("Listen for", "聆聽重點")}</strong> · {self.v(prompt["listen"])}</p></details>'
            for prompt in guide["prompts"]
        )
        criteria = "".join(f'<li>{self.v(cue)}</li>' for cue in guide["criteria"])
        return (f'<section class="case" id="peer-feedback"><h2>{self.v(guide["title"])}</h2>'
                f'<p>{self.v(guide["setup"])}</p>'
                f'<h3>{t("Minute 15 · Change one fact", "第 15 分鐘 · 改變一項事實")}</h3>'
                f'<p>{self.v(guide["midpoint"])}</p>{prompts}'
                f'<h3>{t("After the mock · Give feedback", "面試後 · 給予回饋")}</h3>'
                f'<p>{self.v(guide["debrief"])}</p><ul>{criteria}</ul>'
                f'<p>{self.v(guide["example"])}</p><p>{self.v(guide["retry"])}</p></section>')

    def lesson(self,k):
        t=self.t
        r=LESSONS[k]
        topic="topics/"+r["topic"]
        src=f'<button data-source="{k}">{t("Inspect source","查閱來源")}</button>'
        body=self.crumb((topic,self.v(TOPICS[r["topic"]]["title"])))+f'<h1>{self.v(r["title"])}</h1><p class="intro">{self.v(r["objective"])}</p><div class="read-grid"><article>'
        is_case = "interviewObjective" in r
        notes = ''.join(f'<p>{self.v(p)}</p>' for p in r["body"])
        if not is_case:
            body+=notes
        if "diagram" in r:
            body+=self.lesson_figure(k, r["diagram"])
        heading = t("Case brief", "個案情境") if is_case else t("Worked example", "實例研習")
        case_anchor = ' id="interview"' if is_case else ""
        passages = "".join(
            f'<h3>{self.v(p["heading"])}</h3><p>{self.v(p["text"])}</p>'
            for p in r.get("passages", [])
        )
        body+=f'<section class="case"{case_anchor}><h2>{heading}</h2><p>{self.v(r["example"])}</p>{passages}{src}</section>'
        if is_case:
            if "peerGuide" in r:
                body += f'<p><a href="#peer-feedback">{self.v(r["peerGuide"]["title"])}</a></p>'
            body+=notes
        if "exercise" in r:
            exercise = r["exercise"]
            heading = self.v(exercise.get("heading", bi("Project exercise", "項目練習")))
            criteria = "".join(f'<li>{self.v(item)}</li>' for item in exercise.get("criteria", []))
            rubric = f'<ol>{criteria}</ol>' if criteria else ""
            if "workedDiagram" in exercise:
                rubric = self.lesson_figure(k + "-worked", exercise["workedDiagram"]) + rubric
            if exercise.get("references"):
                links = "".join(f'<li><a href="{escape(ref["url"])}">{self.v(ref["title"])}</a></li>'
                                for ref in exercise["references"])
                rubric += f'<h3>{t("Check the sources", "查核依據")}</h3><ul>{links}</ul>'
            body += (f'<section class="case" id="exercise"><h2>{heading}</h2>'
                     f'<p>{self.v(exercise["brief"])}</p><h3>{t("What to produce","練習成果")}</h3>'
                     f'<p>{self.v(exercise["deliverable"])}</p><details class="item">'
                     f'<summary>{t("Review your work","自評要點")}</summary>'
                     f'<p>{self.v(exercise["review"])}</p>{rubric}</details></section>')
        if "peerGuide" in r:
            body += self.peer_feedback(r["peerGuide"])
        if k == "case-study-evidence-to-panel":
            body += self.row("lessons/pi-18-personal-case-study-panel#interview",
                             t("Rehearse with the 30-minute panel", "進入30分鐘模擬面試"))
        if k == "pi-18-personal-case-study-panel":
            body += self.row("lessons/case-study-evidence-to-panel#exercise",
                             t("Prepare your project evidence", "準備個案研究的佐證資料"))
        if k in ("occupation-permits","lease-closeout","practical-completion"):
            body+=self.row("explore/handover",t("Compare the three handover records","比較三類移交記錄"))
        if "basis" in r:
            label={"stated":t("Purpose stated in the source","文件列明的目的"),
                   "application":t("Practical explanation of the requirement","規定的實務理據"),
                   "practice":t("Reason for this practice","這項做法的理據")}[r["basis"]]
            anchor = "" if is_case else ' id="interview"'
            body+=f'<section class="case"{anchor}><h2>{t("Interview practice","口試練習")}</h2><p>{self.v(r["recall"])}</p><details class="item" id="reason"><summary>{t("Compare your explanation","對照答題思路")}</summary><p><strong>{label}</strong></p><p>{self.v(r["recallAnswer"])}</p><p>{self.v(r["sourceLocator"])}</p><a href="{escape(r.get("purposeUrl",r["officialUrl"]))}">{t("Read the supporting source","查閱理據來源")} ↗</a></details><p><strong>{t("Follow-up","追問")}</strong> · {self.v(r["followUp"])}</p></section>'
        else:
            body+=f'<h2>{t("Test your recall","測試記憶")}</h2><p>{self.v(r["recall"])}</p>'
        body+=self.practice_link([k])+'</article>'
        body+=f'<aside class="side"><h2>{t("My revision","我的溫習")}</h2><div class="actions"><button data-toggle="bookmarks" data-id="{k}"></button><button data-toggle="studied" data-id="{k}"></button></div><h3>{t("Study paths","溫習路徑")}</h3>'+self.row(topic,self.v(TOPICS[r["topic"]]["title"]))
        for paper,ls in MAPPINGS.items():
            if any(i==k for i,_,_ in ls):
                body+=self.row("papers/"+paper,self.paper_title(paper))
        if is_case:
            objective = r["interviewObjective"]
            body+=self.row("papers/interview#objective-"+objective, self.v(INTERVIEW_OBJECTIVES[objective]),
                           self.paper_title("interview") + " · " + escape(r["caseNumber"]))
        return body+'</aside></div>'

    def search(self):
        t=self.t
        groups = {"lessons": (t("Lessons","課節"),[]), "topics": (t("Topics","主題"),[]),
                  "papers": (t("Papers","試卷"),[]), "terms": (t("Glossary","詞彙"),[]), "sources": (t("Sources","來源"),[])}
        def add(kind,url,label,sub,aliases,topic="",papers=(),coverage="overview"):
            attrs = {"name": " ".join(aliases), "topic": topic, "papers": ",".join(papers), "coverage": coverage}
            data = " ".join(f'data-{key}="{escape(val,quote=True)}"' for key,val in attrs.items())
            groups[kind][1].append(f'<div class="result" {data}>{self.row(url,label,sub)}</div>')
        for k,r in LESSONS.items():
            papers=[p for p,vals in MAPPINGS.items() if any(i==k for i,_,_ in vals)]
            aliases=[*r["title"].values(),*r["aliases"]]+[s for a,en,zh,i in TERMS if i==k for s in (a,en,zh)]
            if "interviewObjective" in r:
                papers.append("interview")
                aliases.extend([r["caseNumber"], *INTERVIEW_OBJECTIVES[r["interviewObjective"]].values()])
            add("lessons","lessons/"+k,self.v(r["title"]),self.v(r["objective"]),aliases,r["topic"],papers,"lesson")
            add("sources","sources/"+k,self.v(r["sourceTitle"]),self.v(r["publication"]),aliases+list(r["sourceTitle"].values())+list(r["sourceLocator"].values())+list(r["publication"].values()),r["topic"],papers,"lesson")
        topic_options = []
        for k,r in TOPICS.items():
            ids = self.topic_lesson_ids(k)
            label = self.practice_label(ids)
            topic_options.append((k, self.v(r["title"]) + " · " + label))
            papers=[p for p,vals in MAPPINGS.items() if any(i in ids for i,_,_ in vals)]
            if any("interviewObjective" in LESSONS[i] for i in ids):
                papers.append("interview")
            add("topics","topics/"+k,self.v(r["title"]),label + " · " + self.v(r["question"]),list(r["title"].values()),k,papers,"lesson" if ids else "overview")
        for k,r in PAPERS.items():
            add("papers","papers/"+k,self.paper_title(k),self.count(k),[k,"Paper "+k,"試卷 "+k,*r.values()],papers=[k],coverage="lesson" if k in MAPPINGS or k=="interview" else "overview")
        add("papers", MOCK_ROUTE, self.v(MOCK_TITLE), self.v(MOCK_FORMAT),
            [*MOCK_TITLE.values(), "Paper 3/4/5", "試卷 3/4/5", "模擬試"], papers=["3", "4", "5"], coverage="lesson")
        for short,en,zh,k in TERMS:
            papers=[p for p,vals in MAPPINGS.items() if any(i==k for i,_,_ in vals)]
            add("terms","lessons/"+k,short+" · "+t(en,zh),t(zh,en),[short,en,zh],LESSONS[k]["topic"],papers,"lesson")
        for key in ("plan-of-work","document-map","assessment"):
            title,_,_,locator=self.reference_info(key)
            aliases=[Page(locale,self.route).reference_info(key)[0] for locale in ("en","zh")]
            add("sources","sources/"+key,title,locator,aliases)
        opts=lambda pairs: ''.join(f'<option value="{k}">{s}</option>' for k,s in pairs)
        filters=""
        for name,label,values in [
            ("topic",t("Topic","主題"),topic_options),
            ("paper",t("Paper","試卷"),[(k,self.paper_title(k)) for k in PAPERS]),
            ("coverage",t("Coverage","收錄情況"),[("lesson",t("With lesson","附課節")),("overview",t("Overview","概覽"))])]:
            filters+=f'<label>{label}<select name="{name}"><option value="">{t("All","全部")}</option>{opts(values)}</select></label>'
        return f'<h1>{t("Search & reference","搜尋及參考資料")}</h1>'+self.search_form()+f'<div class="filters">{filters}<button id="clear">{t("Clear filters","清除篩選")}</button></div><p id="result-count" role="status"></p>'+''.join(f'<section class="results"><h2>{label}</h2>{"".join(items)}</section>' for label,items in groups.values())

    def source(self,k):
        if k == "document-map":
            return document_maps.render(self, DOCUMENT_MAPS, LESSONS, evidence=True)
        if k in ("plan-of-work","assessment"):
            title, note, target, locator = self.reference_info(k)
            body=f'<h1>{title}</h1><article class="card"><h2>{self.t("Reading notes","研讀筆記")}</h2><p>{note}</p><p>{locator}</p></article>'
            if k=="plan-of-work":
                for i,(section,en,zh) in enumerate(STAGE_READING):
                    body+=f'<section id="stage-{i}"><h2>{i} · {self.t(*STAGES[i][:2])}</h2><p>{self.t(en,zh)}</p><small>{self.t("Stage checklist","工程階段核對表")} §{section}</small></section>'
            if k=="assessment":
                body+=f'<p><a href="{HANDBOOK}">{self.t("HKIA · official handbook","香港建築師學會 · 官方手冊")} ↗</a></p>'
            return body+self.row(target,self.t("See where this source is used","查看使用此資料的頁面"))
        r=LESSONS[k]
        body=f'<h1>{self.v(r["sourceTitle"])}</h1>'
        for s in [r,*r.get("extraSources",[])]:
            body+=f'<article class="card"><h2>{self.v(s["sourceTitle"])}</h2><p>{self.v(s["sourceLocator"])}</p><small>{self.t("HK Architect suite · study summary","香港建築師知識庫 · 研讀摘要")}</small></article>'
            if s.get("officialUrl"):
                body+=f'<p><a href="{escape(s["officialUrl"])}">{self.v(s["publication"])} ↗</a></p>'
        return body+f'<h2>{self.t("Used in","相關課節")}</h2>'+self.lessons([k])

    def reference_info(self,k):
        t=self.t
        if k=="plan-of-work":
            return (t("HK Plan of Work","香港工程階段計劃"),t("The suite adapts stages 0–7 to Hong Kong project decisions. Use the stage map to identify the decision, team member and evidence at each handover.","知識庫按香港項目的決策流程整理階段 0 至 7。利用階段對照辨認交接時所需的決定、負責人員及證據。"),"explore/stages",t("HK Architect suite · Plan of Work, §2 Stage mapping and §3 HK substitution guide.","香港建築師知識庫 · 工程階段計劃第 2 節階段對照及第 3 節本港實務對照。"))
        if k=="document-map":
            return (t("Statutory document relationships","法定文件關係"),t("Inspect the official source for each relationship.","查閱各項關係的官方依據。"),"explore/documents",t("Seven statutory relationship diagrams","七幅法定文件關係圖"))
        return (t("HKIA/ARB Professional Assessment Handbook","香港建築師學會／建築師註冊管理局專業評核手冊"),t("Use the handbook for the assessment structure and each paper’s scope. This atlas identifies the local lectures or practice readings used for its lesson mappings.","評核架構及各卷範圍以手冊為依據。圖集另列用作課節對照的本地講座或實務閱讀資料。"),"papers",t("HKIA/ARB · July 2025 · §2.2 and Appendix D","香港建築師學會及建築師註冊管理局 · 2025 年 7 月 · 第 2.2 節及附錄 D"))

    def atlas(self,view):
        t=self.t
        names={"handover":t("Three records at handover","移交工程的三類記錄"),"documents":t("How statutory documents relate","法定文件之間的關係"),"stages":t("Project stages 0–7","工程階段 0–7")}
        if not view:
            return f'<h1>{t("Explore the atlas","瀏覽圖解")}</h1>'+''.join(self.row("explore/"+k,name) for k,name in names.items())
        entries=[]
        if view=="stages":
            for i,(en,zh,desc,cz,topic) in enumerate(STAGES):
                entries.append((str(i)+" · "+t(en,zh),t(desc,cz),"topics/hk-"+topic,self.v(TOPICS["hk-"+topic]["title"]),t("HK Plan of Work · §2 Stage mapping","香港工程階段計劃 · 第 2 節階段對照")))
        elif view=="documents":
            return document_maps.render(self, DOCUMENT_MAPS, LESSONS)
        else:
            for k,en,zh,desc,cz in [
                ("occupation-permits","Statutory occupation","法定佔用","The authorized person coordinates completion evidence for the Buildings Department. Inspect the occupation permit file.","認可人士統籌向屋宇署提交的竣工證明。查閱佔用許可證檔案。"),
                ("practical-completion","Contractual completion","合約竣工","The contract administrator reviews the contractual completion evidence and outstanding defects. Inspect the snag list and certificate.","合約管理人審視合約竣工證據及未修妥的缺陷。查閱執漏清單與證明書。"),
                ("lease-closeout","Lease obligations","地契責任","The grantee assembles evidence against the grant conditions for Lands Department review. Inspect the lease closeout file.","承批人按批地條款整理證明文件，供地政總署審視。查閱地契履行檔案。")]:
                entries.append((t(en,zh),t(desc,cz),"lessons/"+k,self.v(LESSONS[k]["title"]),self.v(LESSONS[k]["sourceLocator"])))
        links="".join(f'<a href="#item-{i}">{label}</a>' for i,(label,*_) in enumerate(entries))
        rows=""
        for i,(label,desc,route,dest,src) in enumerate(entries):
            source_id=route.split("/")[-1] if view=="handover" else ("plan-of-work" if view=="stages" else "document-map")
            src_url=self.url("sources/"+source_id)+f"?view={view}&item={i}"
            if view=="stages":
                src_url+=f"#stage-{i}"
            source=f'<a href="{src_url}">{t("Inspect source","查閱來源")}</a>'
            rows+=f'<details class="item" id="item-{i}" {"open" if i==0 else ""}><summary>{label}</summary><p>{desc}</p><p><small>{t("Source","來源")} · {src}</small></p><div class="actions">{source} · {self.a(route,dest)}</div></details>'
        return self.crumb(("explore",t("Explore","圖解")))+f'<h1>{names[view]}</h1><nav class="diagram {view}" aria-label="{t("Diagram selections","圖解選項")}">{links}</nav>{rows}'


def build_site(output):
    global LESSONS, DOCUMENT_MAPS
    LESSONS = load_lessons()
    DOCUMENT_MAPS = document_maps.load_maps(LESSONS)
    starter = LESSONS.get("occupation-permits", {})
    if "scenario" not in starter or "diagramQuestion" in starter or "interviewObjective" in starter:
        raise ValueError("The homepage Occupation permits set requires one recall and one scenario question")
    output=Path(output)
    assets=output/"assets"
    assets.mkdir(parents=True,exist_ok=True)
    for f in (BASE/"assets").iterdir():
        if f.is_file():
            shutil.copyfile(f,assets/f.name)
    visible=("id","title","topic","recall","recallAnswer","scenario","choices","correct","feedback","sourceTitle","sourceLocator","officialUrl","reviewed","followUp","purposeUrl")
    public={}
    for k,r in LESSONS.items():
        item={key:r[key] for key in visible if key in r}
        item["publication"]=r["publication"]
        if "basis" in r:
            item["oral"]=True
        item["extraSources"]=[{a:v for a,v in s.items() if a in ("sourceTitle","sourceLocator","officialUrl","publication")} for s in r.get("extraSources",[])]
        revision_fields = [r[a] for a in ("recall","recallAnswer","scenario","choices","correct","feedback") if a in r]
        if "interviewObjective" in r:
            item["caseNumber"] = r["caseNumber"]
            item["caseBrief"] = r["example"]
            revision_fields.extend([r["example"], r["followUp"]])
        if "diagramQuestion" in r:
            item["diagramQuestion"] = r["diagramQuestion"]
            revision_fields.extend([r["diagramQuestion"], r["diagram"], (assets/(k + ".svg")).read_text(encoding="utf-8")])
        item["revision"]=hashlib.sha256(json.dumps(revision_fields,ensure_ascii=False).encode()).hexdigest()[:12]
        public[k]=item
    (assets/"data.js").write_text("window.ATLAS="+json.dumps(public,ensure_ascii=False)+";",encoding="utf-8")
    mock = mock_data(LESSONS, public)
    (assets/"mock-data.js").write_text("window.ATLAS_MOCK="+json.dumps(mock,ensure_ascii=False)+";",encoding="utf-8")
    for lang in ("en","zh"):
        routes=["","topics","papers","practice","revision","search","explore",MOCK_ROUTE]
        routes += [f"groups/{i+1}" for i in range(len(GROUPS))]
        for base,keys in [("topics",TOPICS),("papers",PAPERS),("lessons",LESSONS),("sources",[*LESSONS,"plan-of-work","document-map","assessment"]),("explore",["stages","documents","handover"])]:
            routes.extend(f"{base}/{k}" for k in keys)
        for route in routes:
            p=Page(lang,route)
            prefix,_,key=route.partition("/")
            if key:
                if prefix=="groups": title=p.v(GROUPS[int(key)-1]); body=p.group(int(key)-1)
                elif prefix=="topics": title=p.v(TOPICS[key]["title"]); body=p.topic(key)
                elif route==MOCK_ROUTE: title=p.v(MOCK_TITLE); body=p.integrated_mock()
                elif prefix=="papers": title=p.paper_title(key); body=p.paper(key)
                elif prefix=="lessons": title=p.v(LESSONS[key]["title"]); body=p.lesson(key)
                elif prefix=="sources":
                    title=p.v(LESSONS[key]["sourceTitle"]) if key in LESSONS else p.reference_info(key)[0]
                    body=p.source(key)
                else: title=p.t("Visual atlas","圖解"); body=p.atlas(key)
            else:
                title=next((p.t(en,zh) for k,en,zh in NAV if k==route),p.t("Search & reference","搜尋及參考資料"))
                if route=="explore": body=p.atlas("")
                elif route == "practice":
                    body = f'<h1>{title}</h1>' + p.practice_page()
                elif route == "revision":
                    body=f'<h1>{title}</h1><div id="study"></div><noscript>{p.t("Enable JavaScript to save answers and track revision.","請啟用 JavaScript 以儲存答案及溫習進度。")}</noscript>'
                else: body=getattr(p,route or "home")()
            target=output/p.directory/"index.html"
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_text(p.layout(title,body),encoding="utf-8")
    return output


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output",type=Path,default=BASE/"public")
    print(build_site(parser.parse_args().output))

