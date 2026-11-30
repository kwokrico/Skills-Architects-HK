/* Run against the served atlas using the same browser settings as journeys.cjs. */
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = (process.env.ATLAS_BASE || "http://127.0.0.1:8765/").replace(/\/?$/, "/");

for (const lang of ["en", "zh"]) {
  test(lang + " homepage practice, scoped retry and recovery", async () => {
    const browser = await chromium.launch({
      headless: true,
      ...(process.env.CHROME_BINARY && {executablePath: process.env.CHROME_BINARY}),
    });
    try {
      const root = base + (lang === "zh" ? "zh/" : "");
      const page = await browser.newPage({viewport: {width: 375, height: 820}});
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      const action = name => page.locator(`[data-action="${name}"]`).click();
      const starter = page.locator('main a[href$="?set=occupation-permits"]');

      // Leave an unrelated recall in the backlog through a normal study session.
      await page.goto(root + "practice/index.html?set=professional-conduct");
      await action("start");
      await action("reveal");
      await action("review");
      await action("next");
      await action("skip");
      await page.goto(root + "index.html");
      assert.match(await starter.innerText(), lang === "zh" ? /佔用許可證.*2 道題目/ : /occupation permits.*2 questions/);
      await starter.click();
      assert.equal(await page.locator("#practice-set").inputValue(), "occupation-permits");
      await action("start");
      await action("reveal");
      await action("recalled");
      await action("next");
      await page.getByRole("radio").first().check();
      await action("submit");
      await action("next");
      const original = page.url();
      assert.equal(await page.locator("#study ol details").count(), 2);
      assert.match(await page.locator('[data-action="retry"]').innerText(), /1/);
      await action("retry");
      assert.notEqual(page.url(), original);
      assert.equal(await page.getByRole("radio").count(), 3);
      await page.locator(".lang").click();
      await page.reload();
      await page.getByRole("radio").nth(2).check();
      await action("submit");
      await action("next");
      assert.equal(await page.locator("#study ol details").count(), 1);
      assert.equal(await page.locator('[data-action="retry"]').count(), 0);
      await page.goto(original);
      assert.equal(await page.locator("#study ol details").count(), 2);
      assert.equal(await page.locator('[data-action="retry"]').count(), 0);
      await page.goto(root + "revision/index.html");
      assert.match(await page.locator('main a[href$="set=missed"]').innerText(), /1/);

      for (const suffix of ["?session=missing", "#session=missing"]) {
        await page.goto(root + "practice/index.html" + suffix);
        assert.equal(await page.locator("#practice-set").count(), 0);
        assert.match(await page.locator("#study .notice").innerText(), /unavailable|找不到/);
        await starter.click();
        assert.equal(await page.locator("#practice-set").inputValue(), "occupation-permits");
      }
      await page.route("**/assets/data.js", route => route.abort());
      await page.goto(original);
      const reading = page.locator('#study a[href*="lessons/occupation-permits/"]');
      await reading.click();
      assert.equal(await page.locator("body").getAttribute("data-route"), "lessons/occupation-permits");
      await page.goto(original);
      await page.unroute("**/assets/data.js");
      await page.locator("[data-reload-practice]").click();
      await page.locator("#study ol details").first().waitFor();
      assert.equal(page.url(), original);
      assert.equal(await page.locator("#study ol details").count(), 2);
      assert.deepEqual(errors, []);

      const offline = await browser.newPage({javaScriptEnabled: false});
      await offline.goto(root + "index.html");
      await offline.locator('main a[href$="?set=occupation-permits"]').click();
      await offline.locator('#study a[href*="lessons/occupation-permits/"]').click();
      assert.equal(await offline.locator("body").getAttribute("data-route"), "lessons/occupation-permits");
    } finally {
      await browser.close();
    }
  });
}
