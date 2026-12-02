"""Prepare the statutory Mermaid Markdown and offline SVGs from the reviewed JSON.

Use --markdown-only to refresh the skill, or supply --mmdc and optionally
--puppeteer-config to render both languages (Mermaid CLI 11.12.0).
The normal atlas build reads the prepared assets and needs only Python.
"""
import argparse
import base64
import hashlib
import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from xml.etree import ElementTree


BASE = Path(__file__).resolve().parent
REFERENCE = BASE.parent / "hk_s_reference"
CANONICAL = REFERENCE / "statutory-document-relationships.canonical.json"
MARKDOWN = REFERENCE / "STATUTORY_DOCUMENT_RELATIONSHIPS.md"
RENDER_CONFIG = {
    "theme": "neutral", "htmlLabels": False, "deterministicIds": True,
    "fontFamily": "Arial, Microsoft JhengHei, sans-serif",
    "themeCSS": ".edgeLabel text {font-size:14px; fill:#405450;} .edgeLabel .background {fill:#fff; opacity:1;}",
    "flowchart": {"htmlLabels": False, "curve": "linear", "useMaxWidth": False},
}


def localized(record, key, lang):
    return record[key + ("Zh" if lang == "zh" else "")]


def mermaid(graph, lang):
    data = graph["data"]
    lines = [
        "flowchart " + data["direction"],
        "  accTitle: " + localized(graph, "title", lang),
        "  accDescr: " + localized(graph, "accessibility", lang),
    ]
    for node in data["nodes"]:
        label = localized(node, "label", lang).replace('"', "#quot;")
        if node["class"] in {"primary", "decision"}:
            label = f"`**{label}**`"
        lines.extend([f'  {node["id"]}["{label}"]', f'  class {node["id"]} {node["class"]}'])
    for edge in data["edges"]:
        label = localized(edge, "label", lang).replace('"', "#quot;")
        lines.append(f'  {edge["from"]} -->|"{label}"| {edge["to"]}')
    lines.extend(f'classDef {s["name"]} {s["definition"]}' for s in graph["styles"])
    return "\n".join(lines) + "\n"


def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def svg_name(graph, lang):
    return f'statutory-{graph["id"]}-{lang}.svg'


def svg_stamp(graph, lang):
    return "<!-- mermaid-source-sha256: " + digest(mermaid(graph, lang)) + " -->"


def markdown(model):
    sections = ["# " + model["title"], model["description"], "Sources reviewed " + model["reviewed"] + "."]
    for graph in model["diagrams"]:
        source = mermaid(graph, "en")
        payload = {**graph, "version": 1, "sourceSha256": digest(source)}
        packed = json.dumps(payload, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode()
        token = base64.urlsafe_b64encode(packed).decode().rstrip("=")
        sections.extend(["## " + graph["title"], graph["description"],
                         f'<!-- mermaid:id={graph["id"]} -->\n```mermaid\n{source}%% portable-canonical-v2:{token}\n```'])
        records = graph["data"]["edges"] + graph["data"]["nodes"]
        keys = dict.fromkeys(key for record in records for key in record["sources"])
        sections.append(" · ".join(f'[{model["sources"][k]["title"]}]({model["sources"][k]["url"]})' for k in keys))
    return "\n\n".join(sections) + "\n"


def prepare(model, executable, puppeteer_config):
    with tempfile.TemporaryDirectory() as folder:
        work = Path(folder)
        config = work / "config.json"
        config.write_text(json.dumps(RENDER_CONFIG), encoding="utf-8")
        graphs = [(g, lang) for g in model["diagrams"] for lang in ("en", "zh")]
        source = work / "maps.md"
        source.write_text("\n".join(f'```mermaid\n{mermaid(g, lang)}```\n' for g, lang in graphs), encoding="utf-8")
        cli = ["node", executable] if executable.endswith(".js") else [executable]
        command = [*cli, "-i", str(source), "-o", str(work / "rendered.md"),
                   "-c", str(config), "-b", "transparent"]
        if puppeteer_config:
            command += ["-p", str(puppeteer_config)]
        subprocess.run(command, check=True)
        for index, (graph, lang) in enumerate(graphs, 1):
            svg = (work / f"rendered-{index}.svg").read_text(encoding="utf-8")
            root = ElementTree.fromstring(svg)
            node_count = sum("node" in el.get("class", "").split() for el in root.iter())
            if node_count != len(graph["data"]["nodes"]):
                raise ValueError(f'Unexpected SVG node count for {graph["id"]} ({lang})')
            # Standalone SVGs use the intrinsic viewBox when the HTML figure scales them.
            (work / svg_name(graph, lang)).write_text(svg_stamp(graph, lang) + "\n" + svg, encoding="utf-8")
        for graph, lang in graphs:
            shutil.copyfile(work / svg_name(graph, lang), BASE / "assets" / svg_name(graph, lang))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--markdown-only", action="store_true")
    parser.add_argument("--mmdc", default="mmdc")
    parser.add_argument("--puppeteer-config", type=Path)
    args = parser.parse_args()
    document = json.loads(CANONICAL.read_text(encoding="utf-8"))
    if not args.markdown_only:
        prepare(document, args.mmdc, args.puppeteer_config)
    MARKDOWN.write_text(markdown(document), encoding="utf-8", newline="\n")
