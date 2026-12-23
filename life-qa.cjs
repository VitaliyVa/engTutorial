const { webkit, chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  let browser = await (process.argv[2] === "webkit" ? webkit : chromium).launch(
    {
      executablePath: process.env.BROWSER_PATH,
      args: process.argv[2] === "webkit" ? [] : ["--enable-unsafe-swiftshader"],
    },
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 1024, height: 768 },
      hasTouch: true,
    });
    await page.addInitScript(() => {
      const delay = window.setTimeout.bind(window);
      window.setTimeout = (f, t, ...args) =>
        delay(f, t === 1150 ? 55 : t, ...args);
    });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(process.env.URL || "http://127.0.0.1:8178/");
    await page.waitForSelector(".speech", { timeout: 5000 });
    async function shot(name) {
      await page.waitForTimeout(420);
      await page.screenshot({ path: "shots/" + name + ".jpg", quality: 86 });
    }
    await shot("first");
    for (let [width, height] of [
      [768, 1024],
      [320, 568],
      [1024, 768],
    ]) {
      await page.setViewportSize({ width, height });
      await shot("life" + width);
    }
    if (process.env.SHORT) return;
    await page.locator("#sound").tap();
    await page.touchscreen.tap(405, 381);
    await page.waitForFunction(
      () => JSON.parse(localStorage["little-steps-v1"]).errors.length === 1,
    );
    await page.locator("#bag").tap();
    await page.getByText("Повторити складне", { exact: false }).tap();
    await page.locator("article").getByText("Can you find the red ball?").tap();
    await page.getByLabel("Закрити").tap();
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage["little-steps-v1"]).errors.length,
      ),
      0,
    );
    let levels = await page.evaluate(
      async () => (await import("./story.js")).levels,
    );
    const state = () =>
      page.evaluate(() => JSON.parse(localStorage["little-steps-v1"]));
    let count = 0;
    for (let [n, l] of levels.slice(0,18).entries()) {
      if ([1, 3, 5, 7, 12, 17].includes(n)) await shot("chap" + n);
      for (let [i, t] of l.tasks.entries()) {
        count++;
        await page.waitForSelector(".speech", { timeout: 3000 });
        let st = await state();
        assert.equal(st.pos, i);
        assert.equal(st.n, n);
        if (i === 0) console.log(n, l.title);
        if (t.id === "=") {
          await page.locator("input").fill(t.answers[0]);
          await page.locator("form button").tap();
        } else if (["?", "*", "%"].includes(t.id)) {
          await page
            .getByText(t.answers[0], { exact: true })
            .tap({ timeout: 3000 });
        } else if (t.id === "$") {
          let due = Number(t.answers[0]);
          for (let coin of [10, 5, 2, 1])
            while (due >= coin) {
              await page.getByText("+ £" + coin, { exact: true }).tap();
              due -= coin;
            }
        } else if (t.id === "@") {
          for (let j = 0; j < 3; j++) await page.getByLabel("Праворуч").tap();
          if (n === 5) await shot("camera");
          await page.getByText("Зняти", { exact: true }).tap();
        } else {
          await page.getByLabel("Підказка").tap();
          await page.waitForFunction(
            () => document.querySelector(".pin")?.style.left,
          );
          await page.waitForTimeout(280);
          let point = await page.evaluate(
            ({ npc, age, peer }) => {
              const pin = document.querySelector(".pin"),
                top =
                  document.querySelector("header").getBoundingClientRect()
                    .bottom + 4;
              let unit = Math.min(
                innerWidth / 12.7,
                (document.querySelector("main").getBoundingClientRect().top -
                  top) /
                  9.6,
              );
              return [
                parseFloat(pin.style.left),
                parseFloat(pin.style.top) +
                  unit *
                    0.86 *
                    (npc
                      ? 1.13 *
                        (peer
                          ? age < 5
                            ? 0.71
                            : age < 10
                              ? 0.86
                              : 1.04
                          : 1.04)
                      : 0.73),
              ];
            },
            { npc: t.id === ">", age: l.age, peer: l.peer },
          );
          await page.touchscreen.tap(...point);
        }
        await page
          .waitForFunction(
            (i) => JSON.parse(localStorage["little-steps-v1"]).pos > i,
            i,
            { timeout: 6500 },
          )
          .catch(async (e) => {
            await shot("failed");
            throw e;
          });
        await page.waitForTimeout(125);
        if (n === 0 && i === 0) await page.reload();
      }
      if (n < 17) await page.locator("#panel .purple").tap();
    }
    assert.equal((await state()).unlocked, 18);
    assert.equal(Object.keys((await state()).photos).length, 3);
    assert.deepEqual(errors, []);
    console.log("PASS", count);
  } finally {
    await browser.close();
  }
})();
