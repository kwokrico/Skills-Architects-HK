"""Bilingual atlas and evidence pages for the reviewed statutory diagrams."""
import json
import posixpath
from html import escape
from xml.etree import ElementTree

from prepare_document_maps import BASE, CANONICAL, MARKDOWN, localized, markdown, svg_name, svg_stamp


def load_maps(lessons):
    model = json.loads(CANONICAL.read_text(encoding="utf-8"))
    if markdown(model) != MARKDOWN.read_text(encoding="utf-8"):
        raise ValueError("Regenerate the statutory relationship Markdown from the canonical JSON")
    for graph in model["diagrams"]:
        nodes = {node["id"] for node in graph["data"]["nodes"]}
        for node in graph["data"]["nodes"]:
            if (not node.get("description") or not node.get("descriptionZh")
                    or not node.get("sources") or set(node["sources"]) - model["sources"].keys()):
                raise ValueError(f'Missing box definition or source: {graph["id"]}/{node["id"]}')
        for edge in graph["data"]["edges"]:
            if not {edge["from"], edge["to"]} <= nodes or not edge["sources"]:
                raise ValueError(f'Invalid statutory relationship: {edge["id"]}')
            for key in edge["sources"]:
                if key not in model["sources"]:
                    raise ValueError(f"Missing statutory source: {key}")
            if edge.get("lesson", graph["lesson"]) not in lessons:
                raise ValueError(f'Unknown lesson for {edge["id"]}')
        for lang in ("en", "zh"):
            asset = BASE / "assets" / svg_name(graph, lang)
            with asset.open(encoding="utf-8") as stream:
                if stream.readline().strip() != svg_stamp(graph, lang):
                    raise ValueError(f"Regenerate {asset.name} using prepare_document_maps.py")
    return model


def hit_rect(box, transform):
    bounds = " ".join(f'{k}="{box.attrib[k]}"' for k in ("x", "y", "width", "height"))
    return f'<rect transform="{transform}" {bounds}/>'


def diagram_overlay(page, graph, nodes, asset):
    """Use the rendered paths, label bounds and boxes in the SVG's own coordinates."""
    svg = ElementTree.parse(BASE / "assets" / asset).getroot()
    paths = {el.get("data-id"): el for el in svg.iter() if el.get("data-edge")}
    labels = {group[0].get("data-id"): group for group in svg.iter() if group.get("class") == "edgeLabel"}
    lines, captions = [], []
    for edge in graph["data"]["edges"]:
        key = f'L_{edge["from"]}_{edge["to"]}_0'
        eid = graph["id"] + "-" + edge["id"]
        url = page.url("sources/document-map#" + eid)
        relation = escape(localized(edge, "label", page.lang))
        name = f'{nodes[edge["from"]]} → {relation} → {nodes[edge["to"]]}'
        link = f'<a data-map-edge="{eid}" href="{url}" aria-label="{name}"'
        lines.append(f'{link} tabindex="-1"><path d="{paths[key].attrib["d"]}"/></a>')
        group = labels[key]
        label = group[0]
        box = label.find('.//{*}rect[@class="background"]')
        transform = group.get("transform", "") + " " + label.get("transform", "")
        captions.append(f'{link}>{hit_rect(box, transform)}</a>')
    boxes = []
    for group in svg.iter():
        if "node" not in group.get("class", "").split():
            continue
        node = group.attrib["id"].split("-flowchart-", 1)[1].rsplit("-", 1)[0]
        nid = f'{graph["id"]}-box-{node}'
        url = page.url("sources/document-map#" + nid)
        shape = group.find('{*}rect')
        boxes.append(f'<a data-map-node="{nid}" href="{url}" aria-label="{nodes[node]}">'
                     f'{hit_rect(shape, group.attrib["transform"])}</a>')
    return (f'<svg class="map-targets" viewBox="{svg.attrib["viewBox"]}" role="group" '
            f'aria-label="{page.t("Diagram details", "圖解詳情")}">{"".join(lines + captions + boxes)}</svg>')


def official_links(page, model, record, *, new_tab):
    target = ' target="_blank" rel="noopener"' if new_tab else ''
    links = []
    for key in record["sources"]:
        source = model["sources"][key]
        links.append(f'<a href="{escape(source["url"])}"{target}>'
                     f'{escape(localized(source, "title", page.lang))} ↗</a>')
    return links


def render(page, model, lessons, *, evidence=False):
    t = page.t
    title = (t("Sources for statutory relationships", "法定文件關係的依據") if evidence else
             t("How statutory documents relate", "法定文件之間的關係"))
    parts = [page.crumb(("explore", t("Explore", "圖解"))), f"<h1>{title}</h1>",
             f'<p>{t("Sources reviewed", "資料核對日期")} <time>{model["reviewed"]}</time></p>']
    nav = []
    sections = []
    # Previous bookmarks refer to four topics in the original summary.
    aliases = {"cap123_family": [0], "how_applied": [1, 2], "site_envelope": [3]}
    for graph in model["diagrams"]:
        gid = graph["id"]
        label = escape(localized(graph, "title", page.lang))
        nav.append(f'<a href="#{gid}">{label}</a>')
        sections.append(f'<section class="statutory-section" id="{gid}">')
        if not evidence:
            sections.extend(f'<span id="item-{i}"></span>' for i in aliases.get(gid, []))
        sections.append(f'<h2>{label}</h2>')
        nodes = {n["id"]: escape(localized(n, "label", page.lang)) for n in graph["data"]["nodes"]}
        if not evidence:
            desc = escape(localized(graph, "description", page.lang))
            asset = posixpath.relpath("assets/" + svg_name(graph, page.lang), page.directory)
            open_label = t("Open full screen", "全螢幕開啟")
            sections.append(
                f'<p>{desc}</p><figure class="statutory-figure">'
                '<div class="map-frame"><div class="map-picture">'
                f'<a class="statutory-canvas" data-view-map href="{asset}" aria-label="{open_label} · {label}">'
                f'<img src="{asset}" alt="{label}" loading="lazy"></a>'
                f'{diagram_overlay(page, graph, nodes, svg_name(graph, page.lang))}</div></div><figcaption>'
                f'<a data-view-map href="{asset}">{open_label}</a> · '
                f'{t("Select a box for its meaning, or an arrow for the relationship. Both include official sources.", "點選方框可查看其涵義，點選箭線或標籤可查看兩者的關係。兩者均附官方依據。")}</figcaption></figure>'
                f'<details><summary>{t("Read the relationships and inspect sources", "閱讀各項關係及查閱依據")}</summary>')
        sections.append('<ul class="statutory-edges">')
        for edge in graph["data"]["edges"]:
            eid = gid + "-" + edge["id"]
            relation = escape(localized(edge, "label", page.lang))
            sections.append(f'<li id="{eid}"><strong>{nodes[edge["from"]]}</strong> → '
                            f'{relation} → <strong>{nodes[edge["to"]]}</strong><div class="actions">')
            source_links = official_links(page, model, edge, new_tab=not evidence)
            if evidence:
                sections.extend(source_links)
                sections.append(page.a("explore/documents#" + eid, t("Return to this relationship", "返回此項關係")))
            else:
                sections.append(
                    f'<template><h3>{nodes[edge["from"]]} → {nodes[edge["to"]]}</h3><p>{relation}</p>'
                    f'<h4>{t("Official sources", "官方依據")}</h4><ul>'
                    + "".join(f'<li>{link}</li>' for link in source_links) + '</ul></template>')
                sections.append(page.a("sources/document-map#" + eid, t("Inspect source", "查閱依據")))
                lesson = edge.get("lesson", graph["lesson"])
                sections.append(page.a("lessons/" + lesson, page.v(lessons[lesson]["title"])))
            sections.append("</div></li>")
        sections.append("</ul>" + ("" if evidence else "</details>"))
        if evidence:
            sections.append(f'<h3>{t("Boxes in this diagram", "圖中各方框的涵義")}</h3>')
        for node in graph["data"]["nodes"]:
            nid = f'{gid}-box-{node["id"]}'
            tag = "article" if evidence else "template"
            links = official_links(page, model, node, new_tab=not evidence)
            sections.append(f'<{tag} id="{nid}"><h3>{nodes[node["id"]]}</h3>'
                            f'<p>{escape(localized(node, "description", page.lang))}</p>'
                            f'<h4>{t("Official sources", "官方依據")}</h4><ul>'
                            + "".join(f'<li>{link}</li>' for link in links) + '</ul>')
            if evidence:
                sections.append(page.a("explore/documents#" + gid, t("Return to diagram", "返回圖解")))
            sections.append(f'</{tag}>')
        sections.append("</section>")
    parts.append(f'<nav class="diagram documents" aria-label="{t("Select a diagram", "選擇圖解")}">{"".join(nav)}</nav>')
    if not evidence:
        script = posixpath.relpath("assets/map-viewer.js", page.directory)
        sections.append(
            '<dialog id="map-viewer" aria-labelledby="map-title"><div class="map-toolbar">'
            '<h2 id="map-title"></h2><div class="map-controls">'
            f'<button type="button" data-zoom="out" aria-label="{t("Zoom out", "縮小")}">−</button>'
            '<output aria-live="polite"></output>'
            f'<button type="button" data-zoom="in" aria-label="{t("Zoom in", "放大")}">+</button>'
            f'<button type="button" data-zoom="fit">{t("Fit diagram", "顯示全圖")}</button></div>'
            f'<button type="button" data-close autofocus>{t("Close", "關閉")}</button></div>'
            f'<div class="map-viewport" tabindex="0" role="region" aria-label="{t("Diagram", "圖解")}">'
            '<div class="map-sheet"><div class="map-picture"><img alt="" draggable="false"></div></div></div></dialog>'
            f'<dialog id="map-evidence" aria-labelledby="edge-title"><h2 id="edge-title">{t("Diagram details", "圖解詳情")}</h2>'
            '<div data-edge-content></div>'
            f'<form method="dialog"><button autofocus>{t("Return to diagram", "返回圖解")}</button></form></dialog>'
            f'<script defer src="{script}"></script>')
    return "".join(parts + sections)
