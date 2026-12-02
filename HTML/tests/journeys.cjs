/* Run against a served pilot with Playwright and its Chromium browser available. */
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = (process.env.ATLAS_BASE || "http://127.0.0.1:8765/").replace(/\/?$/, "/");

async function runJourney(browser, lang, path, width) {
  const context = await browser.newContext({viewport:{width,height:820},reducedMotion:"reduce"});
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.url().startsWith(base) && r.status()>=400) errors.push(r.status()+" "+r.url()); });
  await page.goto(base+(lang==="zh"?"zh/":"")+"index.html");
  const clickRoute = async (ending, selector="main") => {
    const links = page.locator(selector).getByRole("link");
    const index = await links.evaluateAll((nodes, target) => nodes.findIndex(a => new URL(a.href).pathname.endsWith("/"+target+"/index.html")), ending);
    assert.ok(index >= 0, "Link to "+ending+" from "+page.url());
    await links.nth(index).click();
  };
  const action = async name => page.locator('[data-action="'+name+'"]').click();
  const language = async () => {
    const switcher = page.locator(".lang");
    const target = new URL(await switcher.getAttribute("href"), page.url());
    await Promise.all([
      page.waitForURL(url => url.pathname === target.pathname, {waitUntil:"load"}),
      switcher.click()
    ]);
  };
  if (path==="topic") {
    await page.locator(".route.topic").click();
    await clickRoute("groups/4");await clickRoute("topics/hk-op-submission-strategy");
  } else {
    await page.locator(".route.paper").click();await clickRoute("papers/1");
  }
  await clickRoute("lessons/occupation-permits");
  assert.equal(await page.locator("body").getAttribute("data-route"),"lessons/occupation-permits");
  await page.locator("[data-toggle=bookmarks][aria-pressed]").click();
  await page.locator("[data-toggle=studied]").click();
  await language();
  assert.equal(await page.locator("[data-toggle=bookmarks]").getAttribute("aria-pressed"),"true");
  const lessonUrl = page.url();
  const prefix = await page.locator("body").getAttribute("data-lang")==="zh" ? "zh/" : "";
  for (const index of ["papers/1","topics/hk-op-submission-strategy"]) {
    await page.goto(base+prefix+index+"/index.html");
    const status = page.locator('a.row[href*="lessons/occupation-permits/"] .lesson-status');
    assert.match(await status.innerText(), /Bookmarked|已加入書籤/);
    assert.match(await status.innerText(), /Studied|已溫習/);
  }
  await page.goto(lessonUrl);
  await page.locator("article [data-source]").click();
  assert.equal(await page.locator("#source-title").evaluate(e=>e===document.activeElement),true);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("article [data-source]").evaluate(e=>e===document.activeElement),true);
  await page.locator('a[href*="practice/index.html?set="]').first().click();
  await action("start");await action("reveal");await language();
  assert.ok(await page.locator("[data-answer]").isVisible());
  await action("recalled");await action("next");
  await page.getByRole("radio").nth(0).check();await language();
  assert.equal(await page.getByRole("radio").nth(0).isChecked(),true);
  await action("submit");
  assert.ok(await page.locator(".feedback.miss").isVisible());
  await page.locator("[data-source]").click();
  assert.match(await page.locator("#source-panel a").first().getAttribute("href"), /landsd\.gov\.hk/);
  await language();await page.locator("#source-panel").waitFor({state:"visible"});
  await page.keyboard.press("Escape");await page.reload();
  assert.ok(await page.locator(".feedback.miss").isVisible());
  await action("next");
  await page.locator("details.item").nth(1).locator("summary").click();
  await page.locator("details.item").nth(1).locator("[data-source]").click();
  await language();await page.locator("#source-panel").waitFor({state:"visible"});
  await page.keyboard.press("Escape");
  const firstSession = page.url();
  await action("retry");
  await page.getByRole("radio").nth(2).check();await action("submit");await action("next");
  assert.equal(await page.locator('[data-action="retry"]').count(),0);
  await page.goto(firstSession);assert.match(await page.locator("#study").innerText(),/0 correct out of 1|已作答 1 題，答對 0 題/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(lang+" / "+path+" / "+width+" px: lesson, bookmark, source, switch, answer, retry and first result passed");
}

async function illustratedPaperSets(browser) {
  for (const lang of ["en", "zh"]) {
    const page = await browser.newPage({viewport:{width:375,height:820}});
    const root = base + (lang === "zh" ? "zh/" : "");
    const action = name => page.locator('[data-action="'+name+'"]').click();
    try {
      for (const paper of [3, 4, 5, 6, 7, 8]) {
        await page.goto(root + "papers/" + paper + "/index.html");
        const link = page.locator('a[href*="practice/index.html?set="]');
        const ids = new URL(await link.getAttribute("href"), page.url()).searchParams.get("set").split(",");
        assert.equal(ids.length, {3: 50, 4: 57, 5: 56, 6: 7, 7: 8, 8: 11}[paper]);
        assert.equal(new Set(ids).size, ids.length);
        // Practice follows question-bank order, including papers grouped by guide and handbook on the index.
        const practiceOrder = await page.evaluate(selected =>
          Object.keys(window.ATLAS).filter(id => selected.includes(id)), ids);
        assert.deepEqual([...practiceOrder].sort(), [...ids].sort());
        await link.click();
        await action("start");
        for (const id of practiceOrder) {
          const lesson = await page.evaluate(slug => window.ATLAS[slug], id);
          const drawing = page.locator("#study .lesson-figure");
          await drawing.locator("img").evaluate(img => img.decode());
          assert.equal(await drawing.locator("li").count(), 3);
          assert.ok((await drawing.locator("img").getAttribute("src")).endsWith("/"+id+".svg"));
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          assert.equal(await page.locator("#study h2[data-focus]").innerText(), lesson.recall[lang]);
          await action("reveal");
          assert.ok((await page.locator("#study").innerText()).includes(lesson.recallAnswer[lang]));
          await action("recalled");
          await action("next");
          for (const question of [lesson, lesson.diagramQuestion]) {
            assert.equal(await page.locator("#study h2[data-focus]").innerText(), question.scenario[lang]);
            assert.ok(await drawing.isVisible());
            await page.getByRole("radio").nth(question.correct).check();
            await action("submit");
            assert.ok((await page.locator(".feedback").innerText()).includes(question.feedback[question.correct][lang]));
            await action("next");
          }
        }
        const scored = ids.length * 2;
        const expectedScore = lang === "en" ? `${scored} correct out of ${scored}` : `已作答 ${scored} 題，答對 ${scored} 題`;
        assert.ok((await page.locator("#study").innerText()).includes(expectedScore));
      }
    } finally { await page.close(); }
  }
  console.log("Completed the illustrated practice sets for Papers 3–8 in both languages.");
}

async function interviewObjectiveSets(browser) {
  for (const [lang, prefix] of [["en", ""], ["zh", "zh/"]]) {
    const page = await browser.newPage({viewport:{width:375,height:820}});
    try {
      for (const [key, count] of Object.entries({"1":3, "2":2, "3":3, "4":2, "5":3, "6":3, maturity:2})) {
        await page.goto(base + prefix + "papers/interview/index.html#objective-" + key);
        const group = page.locator("#objective-" + key);
        assert.equal(await group.locator('a.row[href$="#interview"]').count(), count);
        const set = group.locator('a[href*="?set="]');
        const url = new URL(await set.getAttribute("href"), page.url());
        const ids = url.searchParams.get("set").split(",");
        assert.equal(ids.length, count);
        await set.click();
        const action = name => page.locator('[data-action="' + name + '"]').click();
        await action("start");
        for (const id of ids) {
          const record = await page.evaluate(slug => window.ATLAS[slug], id);
          const study = page.locator("#study");
          assert.ok((await study.innerText()).includes(record.caseBrief[lang]));
          assert.equal(await study.locator("h2[data-focus]").innerText(), record.recall[lang]);
          await action("reveal");
          const revealed = await study.innerText();
          assert.ok(revealed.includes(record.recallAnswer[lang]) && revealed.includes(record.followUp[lang]));
          await action("recalled");
          await action("next");
        }
        assert.equal(await page.locator("#study li details.item").count(), count);
      }
    } finally { await page.close(); }
  }
  console.log("All 18 objective cases passed oral practice in both languages.");
}

async function expandedCatalogue(browser) {
  const page = await browser.newPage({viewport:{width:375,height:820}});
  try {
    for (const locale of ["","zh/"]) {
      const root = base + locale;
      await page.goto(root+"papers/interview/index.html");
      const oral = await page.locator('a.row[href$="#interview"]').evaluateAll(rows => rows.map(a=>a.href));
      const lessons = await page.evaluate(() => Object.keys(window.ATLAS));
      assert.deepEqual(oral.map(url => new URL(url).pathname.split("/").at(-2)).sort(), lessons.sort());
      for (const link of oral) {
        await page.goto(link);
        const slug = link.split("/").at(-2);
        const topic = await page.locator(".crumb a").last().getAttribute("href");
        const papers = await page.locator('.side a[href*="papers/"]').evaluateAll(rows => rows.map(a => a.href));
        assert.ok(papers.length > 0);
        const expected = page.url().split("#")[0];
        const origins = [topic,...papers].map(href=>new URL(href,expected).href);
        for (const origin of origins) {
          await page.goto(origin);
          await page.locator('a.row[href*="lessons/'+slug+'/"]').click();
          assert.equal(page.url().split("#")[0],expected);
        }
        await page.locator("#reason summary").click();
        assert.ok(await page.locator("#reason a").isVisible());
      }
      await page.goto(root+"papers/interview/index.html");
      await page.locator('a[href$="set=interview"]').click();
      await page.locator('[data-action="start"]').click();
      await page.locator('[data-action="reveal"]').click();
      await page.locator(".lang").click();
      await page.locator("[data-answer]").waitFor({state:"visible"});
      await page.locator('[data-action="review"]').click();
      await page.locator('[data-action="next"]').click();
      assert.ok(await page.locator('[data-action="reveal"]').isVisible());
    }
    console.log("Every lesson passed both index journeys in both languages, including interview practice.");
  } finally { await page.close(); }
}

(async()=>{
  const b = await chromium.launch({headless:true, ...(process.env.CHROME_BINARY?{executablePath:process.env.CHROME_BINARY}:{})});
  try {
    for(const [lang,route,width] of [["en","topic",1440],["en","paper",375],["zh","topic",375],["zh","paper",768]])
      await runJourney(b,lang,route,width);
    await interviewObjectiveSets(b);
    await illustratedPaperSets(b);
    await expandedCatalogue(b);
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
