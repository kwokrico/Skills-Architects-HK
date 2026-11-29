/* Run against the same generated site and browser as journeys.cjs. */
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = (process.env.ATLAS_BASE || "http://127.0.0.1:8765/").replace(/\/?$/, "/");
const route = "papers/integrated-345/index.html";

async function sitting(browser, prefix) {
  const context = await browser.newContext({viewport: {width: 390, height: 844}});
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.clock.install();
    await page.goto(base + prefix + "papers/index.html");
    await page.locator('main a[href*="integrated-345"]').click();
    const phase = name => page.locator('#integrated-mock[data-phase="' + name + '"]').waitFor();
    const action = name => page.locator('[data-mock-action="' + name + '"]').first().click();
    const answer = value => page.locator('input[name="mock-answer"][value="' + value + '"]').check();
    const attempt = () => page.evaluate(() => window.AtlasStudy.progressStore.read().integratedMock);

    await phase("landing");
    await action("start");
    await phase("active");
    const deadline = (await attempt()).deadline;
    const remaining = await page.evaluate(stamp => stamp - Date.now(), deadline);
    assert.ok(remaining > 8990_000 && remaining <= 9000_000, "starts with 150 minutes");

    const keys = await page.evaluate(() => {
      const bank = window.AtlasStudy.questionBank(window.ATLAS);
      const mock = window.ATLAS_MOCK;
      return [...mock.sectionA.map(id => bank.get(id).content.correct),
        ...mock.briefs.flatMap(brief => brief.questions.map(q => q.correct))];
    });
    assert.equal(keys.length, 90);
    await answer((keys[0] + 1) % 3);
    await action("next");
    await action("previous");
    await answer(keys[0]);
    if (prefix === "zh/") {
      for (let index = 1; index < 75; index++) {
        await action("next");
        const expected = await page.evaluate(i => {
          const ref = window.ATLAS_MOCK.sectionA[i];
          const q = window.AtlasStudy.questionBank(window.ATLAS).get(ref);
          return {stem: q.content.scenario.zh, diagram: ref.endsWith(".diagram")};
        }, index);
        assert.equal(await page.locator("#integrated-mock article h2").innerText(), expected.stem);
        const figure = page.locator("#integrated-mock article img");
        assert.equal(await figure.count(), expected.diagram ? 1 : 0);
        if (expected.diagram) await figure.evaluate(image => image.decode());
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await answer(keys[index]);
      }
    }
    await page.locator("#mock-jump").selectOption("75");
    const other = prefix ? "" : "zh/";
    await Promise.all([page.waitForURL(base + other + route), page.locator(".lang").click()]);
    await phase("active");
    assert.equal((await attempt()).deadline, deadline);
    assert.equal((await attempt()).answers[0], keys[0]);
    assert.equal((await attempt()).cursor, 75);
    await page.reload();
    await phase("active");
    for (let index = 75; index < 90; index++) {
      if (index > 75) await action("next");
      const brief = await page.evaluate(i => window.ATLAS_MOCK.briefs[Math.floor((i - 75) / 5)]
        .brief[document.body.dataset.lang], index);
      const text = await page.locator("#integrated-mock").innerText();
      assert.ok(text.replace(/\s+/g," ").includes(brief.replace(/\s+/g," ")));
      await answer(keys[index]);
    }
    await action("submit");
    await action("cancel-submit");
    await phase("active");
    await action("submit");
    await action("confirm-submit");
    await phase("results");
    const sectionA = prefix === "zh/" ? 75 : 1;
    for (const [field, correct, count] of [["total",sectionA + 15,90],["A",sectionA,75],["B",15,15]]) {
      const score = await page.locator('[data-mock-score="' + field + '"]').innerText();
      assert.equal(score, correct + " / " + count);
    }
    assert.equal(await page.locator("#mock-review details[data-question]").count(), 90);
    assert.equal((await attempt()).finished, "submitted");
    await page.reload();
    await phase("results");
    await page.locator("#integrated-mock details:has([data-mock-action=restart]) > summary").click();
    await action("restart");
    // A restart can either start its clock or return to the instructions.
    if (await page.locator('[data-mock-action="start"]').isVisible()) await action("start");
    await phase("active");
    await answer(keys[0]);
    if (prefix) await page.goto(base + other + "papers/index.html");
    await page.clock.fastForward(150 * 60 * 1000 + 1000);
    if (prefix) await page.goto(base + other + route);
    await phase("results");
    const expired = await attempt();
    assert.equal(expired.finished, "expired");
    assert.equal(expired.answers.filter(a => a !== null).length, 1);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch({headless:true,
    ...(process.env.CHROME_BINARY ? {executablePath:process.env.CHROME_BINARY} : {})});
  try {
    for (const prefix of ["", "zh/"]) await sitting(browser, prefix);
    console.log("Both mock routes passed selection, revision, language switch, scoring and deadline checks.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
