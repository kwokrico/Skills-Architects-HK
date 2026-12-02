/* Check the published atlas directly from disk, including narrow offline use. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const model = require("../../hk_s_reference/statutory-document-relationships.canonical.json");
const root = path.join(__dirname, "../public");

async function checkGesture(page, touch, viewer, fit) {
  const origin = {x: Math.round(fit.x + fit.width * .63), y: Math.round(fit.y + fit.height * .42)};
  const fx = (origin.x - fit.x) / fit.width;
  const fy = (origin.y - fit.y) / fit.height;
  const checkPoint = async (target, factor) => {
    // Chrome can deliver coalesced touch moves on the next frame.
    await page.waitForFunction(({target, factor, width, fx, fy}) => {
      const rect = document.querySelector(".map-sheet img").getBoundingClientRect();
      return Math.abs(rect.width / width - factor) < .03 &&
        Math.abs(rect.x + fx * rect.width - target.x) < 3 &&
        Math.abs(rect.y + fy * rect.height - target.y) < 3;
    }, {target, factor, width: fit.width, fx, fy}, {timeout: 5000}).catch(async error => {
      const box = await viewer.locator("img").boundingBox();
      throw new Error(JSON.stringify({title: await viewer.locator("h2").textContent(), target, fit, factor, box, fx, fy}), {cause: error});
    });
  };
  if (touch) {
    const dispatch = (type, points) => touch.send("Input.dispatchTouchEvent", {type, touchPoints: points});
    const fingers = (p, half) => [{x: p.x - half, y: p.y, id: 1}, {x: p.x + half, y: p.y, id: 2}];
    const moved = {x: origin.x - 12, y: origin.y + 9};
    await dispatch("touchStart", fingers(origin, 24));
    await dispatch("touchMove", fingers(moved, 48));
    await checkPoint(moved, 2);
    await dispatch("touchMove", fingers(origin, 36));
    await checkPoint(origin, 1.5);
    await dispatch("touchEnd", []);
    await dispatch("touchStart", [{...origin, id: 1}]);
    await dispatch("touchMove", [{...moved, id: 1}]);
    await dispatch("touchEnd", []);
    await checkPoint(moved, 1.5);
  } else {
    await page.mouse.move(origin.x, origin.y);
    await page.mouse.wheel(0, -220);
    await checkPoint(origin, Math.exp(220 / 400));
    await page.mouse.wheel(0, 100);
    await checkPoint(origin, Math.exp(120 / 400));
  }
  await viewer.locator('[data-zoom="fit"]').click();
}

async function position(page) {
  return page.evaluate(() => {
    const viewport = document.querySelector(".map-viewport");
    return [scrollX, scrollY, viewport.scrollLeft, viewport.scrollTop,
      document.querySelector(".map-sheet img").getBoundingClientRect().width];
  });
}

async function checkEvidence(page, graph, lang, mobile, viewer) {
  const scope = viewer || page.locator("section#" + graph.id);
  const panel = page.locator("#map-evidence");
  const edge = graph.data.edges[0];
  const id = graph.id + "-" + edge.id;
  const links = scope.locator('[data-map-edge="' + id + '"]');
  const label = links.locator("rect");
  await label.scrollIntoViewIfNeeded();
  // Choose a point on the stroke itself for the desktop fullscreen check.
  const point = await links.locator("path").evaluate((path, onStroke) => {
    const shape = onStroke ? path : path.closest("svg").querySelector("rect");
    const box = shape.getBoundingClientRect();
    if (!onStroke) return {x: box.left + box.width / 2, y: box.top + box.height / 2};
    for (let n = 1; n < 100; n++) {
      const p = path.getPointAtLength(path.getTotalLength() * n / 100).matrixTransform(path.getScreenCTM());
      if (document.elementFromPoint(p.x, p.y) === path) return {x: p.x, y: p.y};
    }
    throw Error("No visible point on " + path.parentNode.dataset.mapEdge);
  }, !!viewer && !mobile);
  const before = await position(page);
  if (mobile) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
  await panel.waitFor({state: "visible", timeout: 3000});
  assert.equal(await panel.locator("p").innerText(), lang === "zh" ? edge.labelZh : edge.label);
  assert.deepEqual(await panel.locator("a").evaluateAll(anchors => anchors.map(a => a.href)),
    edge.sources.map(key => model.sources[key].url));
  if (viewer && graph === model.diagrams[0]) {
    const official = panel.locator("a").first();
    const url = await official.getAttribute("href");
    await page.context().route(url.split("#")[0], route => route.fulfill({body: "Test source tab", contentType: "text/plain"}));
    const [sourceTab] = await Promise.all([page.waitForEvent("popup"), official.click()]);
    await sourceTab.waitForURL(url);
    await sourceTab.close();
    await page.bringToFront();
  }
  if (mobile) await panel.locator("button").tap();
  else await page.keyboard.press("Escape");
  await panel.waitFor({state: "hidden"});
  await page.waitForFunction(id => document.activeElement?.dataset.mapEdge === id, id);
  assert.deepEqual(await position(page), before, id + " should preserve zoom and pan");
  if (viewer && !mobile) {
    await links.locator("rect").locator("..").press("Enter");
    await panel.waitFor({state: "visible"});
    await panel.locator("button").click();
    await panel.waitFor({state: "hidden"});
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    await page.mouse.move(point.x + 20, point.y + 14, {steps: 3});
    await page.mouse.up();
    assert.equal(await panel.isVisible(), false, "Dragging an arrow should pan");
  }
}

async function checkBox(page, scope, graph, lang, mobile, fullscreen) {
  const nodes = graph.data.nodes;
  const boxes = scope.locator(".map-targets a[data-map-node]");
  assert.equal(await boxes.count(), nodes.length);
  const records = await boxes.evaluateAll(links => links.map(link => {
    const template = document.getElementById(link.dataset.mapNode).content;
    return [link.dataset.mapNode, link.getAttribute("aria-label"), template.querySelector("p").textContent,
      [...template.querySelectorAll("a")].map(a => [a.href, a.target])];
  }));
  assert.deepEqual(records, nodes.map(node => [graph.id + "-box-" + node.id,
    lang === "zh" ? node.labelZh : node.label, lang === "zh" ? node.descriptionZh : node.description,
    node.sources.map(key => [model.sources[key].url, "_blank"])]));
  const index = fullscreen ? nodes.length - 1 : 0;
  const box = boxes.nth(index);
  await box.scrollIntoViewIfNeeded();
  const before = await position(page);
  if (mobile) await box.tap();
  else await box.click();
  const panel = page.locator("#map-evidence");
  await panel.waitFor({state: "visible"});
  assert.equal(await panel.locator("h3").innerText(), records[index][1]);
  assert.equal(await panel.locator("p").innerText(), records[index][2]);
  assert.deepEqual(await panel.locator("a").evaluateAll(links => links.map(a => [a.href, a.target])), records[index][3]);
  if (fullscreen && graph === model.diagrams[0]) {
    const url = records[index][3][0][0];
    await page.context().route(url.split("#")[0], route => route.fulfill({body: "Test source tab", contentType: "text/plain"}));
    const [source] = await Promise.all([page.waitForEvent("popup"), panel.locator("a").first().click()]);
    await source.waitForURL(url);
    await source.close();
    await page.bringToFront();
  }
  if (mobile) await panel.locator("button").tap();
  else await page.keyboard.press("Escape");
  await page.waitForFunction(id => document.activeElement?.dataset.mapNode === id, records[index][0]);
  assert.deepEqual(await position(page), before, "Returning from a box must preserve zoom and position");
  if (!mobile && fullscreen) {
    await box.press("Enter");
    await panel.waitFor({state: "visible"});
    await panel.locator("button").click();
    await panel.waitFor({state: "hidden"});
  }
}

async function check(browser, lang, width) {
  const mobile = width === 390;
  const context = await browser.newContext({ viewport: { width, height: 850 }, offline: true, hasTouch: mobile, isMobile: mobile });
  try {
    const page = await context.newPage();
    const touch = mobile ? await context.newCDPSession(page) : null;
    const standalone = await context.newPage();
    await page.bringToFront();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const file = path.join(root, lang === "zh" ? "zh" : "", "explore/documents/index.html");
    await page.goto(pathToFileURL(file).href, {waitUntil: "domcontentloaded"});
    for (const graph of model.diagrams) {
      const section = page.locator("section#" + graph.id);
      await page.locator('nav.documents a[href="#' + graph.id + '"]').click();
      const figure = section.locator("img");
      await figure.scrollIntoViewIfNeeded();
      await figure.evaluate(image => image.decode());
      assert.ok(await figure.evaluate(image => image.naturalWidth > 0 && image.naturalHeight > 0));
      assert.ok(await figure.evaluate(image => {
        const frame = image.parentElement;
        const rect = image.getBoundingClientRect();
        return frame.scrollWidth <= frame.clientWidth + 1 && frame.scrollHeight <= frame.clientHeight + 1 &&
          rect.height <= innerHeight * 0.71 &&
          Math.abs(rect.width / rect.height - image.naturalWidth / image.naturalHeight) < 0.02;
      }), graph.id + " must fit without inner scrollbars or distortion");
      await standalone.goto(await figure.evaluate(image => image.src));
      const emphasis = await standalone.evaluate(() => {
        const weights = selector => Array.from(document.querySelectorAll(selector), el => Number(getComputedStyle(el).fontWeight));
        return { main: weights(".node.primary .text-inner-tspan, .node.decision .text-inner-tspan"),
          arrows: weights(".edgeLabel .text-inner-tspan") };
      });
      assert.ok(emphasis.main.length && emphasis.main.every(weight => weight >= 700), graph.id + " main labels");
      assert.ok(emphasis.arrows.length && emphasis.arrows.every(weight => weight <= 500), graph.id + " arrow labels");
      assert.equal(await section.locator("h2").innerText(), lang === "zh" ? graph.titleZh : graph.title);
      assert.equal(await section.locator(".statutory-edges > li").count(), graph.data.edges.length);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.bringToFront();
      const relationships = await section.locator(".map-targets a[data-map-edge]:has(rect)").evaluateAll(links =>
        links.map(link => {
          const record = document.getElementById(link.dataset.mapEdge).querySelector("template").content;
          return [link.dataset.mapEdge, record.querySelector("p").textContent,
            [...record.querySelectorAll("a")].map(source => source.href)];
        }));
      assert.deepEqual(relationships, graph.data.edges.map(edge => [graph.id + "-" + edge.id,
        lang === "zh" ? edge.labelZh : edge.label, edge.sources.map(key => model.sources[key].url)]));
      await checkEvidence(page, graph, lang, mobile, null);
      await checkBox(page, section, graph, lang, mobile, false);
      const trigger = section.locator(graph.id === "approval_path" ? "figcaption a" : "a.statutory-canvas");
      await trigger.scrollIntoViewIfNeeded();
      const start = await page.evaluate(() => ({ url: location.href, y: scrollY }));
      if (graph.id === "approval_path") await trigger.click();
      else await trigger.press("Enter");
      const viewer = page.locator("#map-viewer");
      await viewer.waitFor({state: "visible"});
      await page.waitForFunction(() => !document.fullscreenEnabled || document.fullscreenElement);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.equal(await viewer.locator("h2").textContent(), lang === "zh" ? graph.titleZh : graph.title);
      const fit = await viewer.locator("img").boundingBox();
      await checkGesture(page, touch, viewer, fit);
      await viewer.locator('[data-zoom="in"]').click();
      await page.keyboard.press("+");
      assert.ok((await viewer.locator("img").boundingBox()).width > 2 * fit.width);
      await checkEvidence(page, graph, lang, mobile, viewer);
      await checkBox(page, viewer, graph, lang, mobile, true);
      const panned = await viewer.locator(".map-viewport").evaluate(el => {
        el.scrollTo(el.scrollWidth, el.scrollHeight);
        return el.scrollLeft > 0 || el.scrollTop > 0;
      });
      assert.ok(panned);
      await viewer.locator('[data-zoom="out"]').click();
      await viewer.locator('[data-zoom="fit"]').click();
      assert.ok(Math.abs((await viewer.locator("img").boundingBox()).width - fit.width) <= 1);
      if (graph.id === "approval_path") await page.keyboard.press("Escape");
      else await viewer.locator("[data-close]").click();
      await viewer.waitFor({state: "hidden"});
      await page.waitForFunction(({y, url}) => !document.fullscreenElement && location.href === url &&
        Math.abs(scrollY - y) <= 1 && document.activeElement.matches("[data-view-map]"), start);
      assert.ok(await trigger.evaluate(el => document.activeElement === el));
    }
    await standalone.close();
    const op = page.locator("#approval_path");
    await op.locator("summary").focus();
    await page.keyboard.press("Enter");
    const anchor = "approval_path-fs-op";
    const edge = page.locator("#" + anchor);
    await edge.locator('a[href*="sources/document-map"]').click();
    assert.ok(page.url().includes("sources/document-map/index.html#" + anchor));
    assert.ok(await edge.locator('a[href*="hkfsd.gov.hk"]').isVisible());
    await edge.locator('a[href*="explore/documents"]').click();
    await edge.waitFor({state: "visible"});
    const translated = new URL(await page.locator(".lang").getAttribute("href"), page.url());
    translated.hash = anchor;
    await page.locator(".lang").click();
    await page.waitForURL(translated.href);
    await edge.waitFor({state: "visible"});
    for (const legacy of [0, 1, 2, 3]) {
      await page.goto(pathToFileURL(file).href + "#item-" + legacy);
      assert.equal(await page.locator(":target").count(), 1);
    }
    assert.deepEqual(errors, []);
    console.log(lang, width, "seven fullscreen viewers,", mobile ? "pinch and finger pan," : "cursor-anchored wheel,",
      "box and arrow sources, zoom controls, fit, focus/scroll return and navigation passed");
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    headless: true, ...(process.env.CHROME_BINARY ? { executablePath: process.env.CHROME_BINARY } : {})
  });
  try {
    for (const lang of ["en", "zh"]) {
      for (const width of [1280, 390]) await check(browser, lang, width);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
