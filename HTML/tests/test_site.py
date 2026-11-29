import hashlib
import sys
import tempfile
import unittest
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build_site


class PageLinks(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.urls, self.ids = [], set()
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        for key in ("href", "src"):
            if a.get(key):
                self.urls.append(a[key])


class AtlasTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.root = build_site.build_site(Path(cls.temp.name))
        cls.pages = {p: PageLinks(p) for p in cls.root.rglob("*.html")}

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def destinations(self, page):
        return {(page.parent / urlsplit(link).path).resolve()
                for link in self.pages[page].urls if not urlsplit(link).scheme}

    def test_routes_converge_in_both_languages(self):
        for prefix in ("", "zh"):
            base = self.root / prefix
            for chain in (["", "topics", "groups/4", "topics/hk-op-submission-strategy", "lessons/occupation-permits"],
                          ["", "papers", "papers/1", "lessons/occupation-permits"],
                          ["papers/2", "lessons/professional-conduct"]):
                for start, end in zip(chain, chain[1:]):
                    self.assertIn((base/end/"index.html").resolve(), self.destinations(base/start/"index.html"))
            for r in build_site.LESSONS:
                self.assertIn((base/"practice/index.html").resolve(), self.destinations(base/f"lessons/{r}/index.html"))
            for paper, entries in build_site.MAPPINGS.items():
                for slug, _, _ in entries:
                    lesson = build_site.LESSONS[slug]
                    target = (base/"lessons"/slug/"index.html").resolve()
                    for index in [f"topics/{lesson['topic']}", f"papers/{paper}"]:
                        self.assertIn(target, self.destinations(base/index/"index.html"), (prefix, index, slug))
                    self.assertIn("interview", self.pages[target].ids)
                    self.assertIn(target, self.destinations(base/"papers/interview/index.html"))

    def test_local_urls_assets_anchors_and_language_counterparts(self):
        for page, parsed in self.pages.items():
            relative = page.relative_to(self.root)
            alt = self.root / (Path(*relative.parts[1:]) if relative.parts[0] == "zh" else Path("zh") / relative)
            self.assertIn(alt.resolve(), self.destinations(page), page)
            for link in parsed.urls:
                url = urlsplit(link)
                if url.scheme:
                    self.assertEqual(url.scheme, "https", link)
                    continue
                target = (page.parent / unquote(url.path)).resolve() if url.path else page
                self.assertTrue(target.is_relative_to(self.root) and target.is_file(), (page, link))
                if url.fragment:
                    self.assertIn(url.fragment, self.pages[target].ids, (page, link))

    def test_public_payload(self):
        text = (self.root/"assets/data.js").read_text(encoding="utf-8")
        for private in ("sourceFile", "sourceHash", "PycharmProjects", "hk_s_reference/"):
            self.assertNotIn(private, text)
        self.assertEqual(len(build_site.TOPICS),51)
        self.assertEqual(len(build_site.PAPERS),9)
        self.assertEqual(len(list((self.root/"zh/lessons").glob("*/index.html"))),len(build_site.LESSONS))
        self.assertTrue(all(p.suffix in (".html",".css",".js",".svg") for p in self.root.rglob("*") if p.is_file()))

    def test_integrated_paper_entry_points(self):
        for prefix in ("", "zh"):
            base = self.root / prefix
            mock = (base / build_site.MOCK_ROUTE / "index.html").resolve()
            self.assertIn("integrated-mock", self.pages[mock].ids)
            for route in ("papers", "papers/3", "papers/4", "papers/5", "practice", "search"):
                self.assertIn(mock, self.destinations(base / route / "index.html"), (prefix, route))
            for asset in ("mock-data.js", "integrated-mock.js", "integrated-mock.css"):
                self.assertIn((self.root / "assets" / asset).resolve(), self.destinations(mock))

    def test_design_and_case_study_exercises(self):
        for paper, count in (("6", 6), ("7", 7), ("8", 9)):
            entries = build_site.MAPPINGS[paper]
            self.assertEqual(len(entries), count)
            for number, (slug, _, label) in enumerate(entries, 1):
                lesson = build_site.LESSONS[slug]
                for lang, prefix in (("en", ""), ("zh", "zh")):
                    self.assertTrue(label[lang].startswith(f"{paper}.{number:02d}"))
                    page = self.root / prefix / "lessons" / slug / "index.html"
                    self.assertIn("exercise", self.pages[page].ids)
                    html = page.read_text(encoding="utf-8")
                    for field in ("brief", "deliverable", "review"):
                        self.assertIn(escape(lesson["exercise"][field][lang]), html)

    def test_interview_cases_by_topic_and_objective(self):
        cases = [r for r in build_site.LESSONS.values() if "interviewObjective" in r]
        self.assertEqual([r["caseNumber"] for r in cases], [f"PI.{n:02d}" for n in range(1, 19)])
        for lang, prefix in (("en", ""), ("zh", "zh")):
            base = self.root / prefix
            index = base / "papers/interview/index.html"
            for r in cases:
                case = base / "lessons" / r["id"] / "index.html"
                group = "objective-" + r["interviewObjective"]
                self.assertIn(group, self.pages[index].ids)
                self.assertIn(case, self.destinations(index))
                self.assertIn(case, self.destinations(base / "topics" / r["topic"] / "index.html"))
                self.assertTrue(any(link.endswith("/papers/interview/index.html#" + group) for link in self.pages[case].urls))
                html = case.read_text(encoding="utf-8")
                for field in ("example", "recall", "recallAnswer", "followUp"):
                    self.assertIn(escape(r[field][lang]), html)

    def test_fingerprint_detects_content_changes(self):
        with tempfile.TemporaryDirectory() as d:
            source = Path(d) / "source.md"
            source.write_bytes(b"content\r\n")
            fingerprint = hashlib.sha256(b"content\n").hexdigest()
            build_site.check_source(source, fingerprint, "example")
            source.write_bytes(b"revised")
            with self.assertRaisesRegex(ValueError, "example"):
                build_site.check_source(source, fingerprint, "example")


if __name__ == "__main__":
    unittest.main()
