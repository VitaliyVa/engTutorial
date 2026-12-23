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
      viewport: { width: 768, height: 1024 },
      hasTouch: true,
    });
    page.setDefaultTimeout(5800);
    const errors = [];
    page.on("pageerror", (err) => {
      errors.push(err.message);
      console.log(err.message);
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(() => {
      const orig = setTimeout;
      window.setTimeout = (f, t, ...args) =>
        orig(f, t === 1150 ? 65 : t, ...args);
      window.SpeechRecognition = class {
        start() {
          setTimeout(
            () =>
              this.onresult({
                results: [
                  [
                    {
                      transcript: document.querySelector(".sample").textContent,
                    },
                  ],
                ],
              }),
            100,
          );
        }
        abort() {}
      };
    });
    await page.goto(process.env.URL || "http://127.0.0.1:8178/");
    const tap = (q) => page.locator(q).first().tap();
    const text = (s) => page.getByText(s, { exact: true }).first().tap();
    async function shot(name) {
      await page.waitForTimeout(380);
      await page.screenshot({ path: "shots/" + name + ".jpg", quality: 84 });
    }
    const close = () => page.getByLabel("Закрити", { exact: true }).tap();
    await tap(".speakBtn");
    await text("Мікрофон");
    await page.getByText("Усі слова збіглися!").waitFor();
    await close();
    await tap("#sound");
    await tap("#chapters");
    await text("Мій курс · A1 → B2");
    await shot("course");
    await page
      .locator("article .entry")
      .first()
      .getByText("Слова", { exact: true })
      .tap();
    let lex = await page.evaluate(
      async () => (await import("./lexicon.js")).lexicon,
    );
    for (let [en, ua] of lex[0]) {
      await text(en);
      await text(ua);
    }
    await text("До курсу");
    let checks = await page.evaluate(
      async () => (await import("./checks.js")).checks,
    );
    for (let c of checks) {
      await page
        .locator("article .entry")
        .filter({ hasText: c.band + " ·" })
        .getByText("Контрольна", { exact: true })
        .tap();
      for (let q of c.questions) {
        await text(q[1]);
        await text("Далі");
      }
      await page.getByText("10 / 10", { exact: true }).waitFor();
      await text("До курсу");
    }
    await close();
    let levels = await page.evaluate(
      async () => (await import("./story.js")).levels,
    );
    let state = () =>
      page.evaluate(() => JSON.parse(localStorage["little-steps-v1"]));
    async function hit() {
      await page.getByLabel("Підказка").tap();
      await page.waitForFunction(
        () => document.querySelector(".pin")?.style.left,
      );
      await page.waitForTimeout(360);
      let [x, y] = await page.evaluate(() => {
        let pin = document.querySelector(".pin"),
          top =
            document.querySelector("header").getBoundingClientRect().bottom + 4;
        let unit = Math.min(
          innerWidth / 12.7,
          (document.querySelector("main").getBoundingClientRect().top - top) /
            9.6,
        );
        return [
          parseFloat(pin.style.left),
          parseFloat(pin.style.top) + unit * 0.86 * 0.73,
        ];
      });
      await page.touchscreen.tap(x, y);
    }
    try {
      for (let n of [18, 30, 47]) {
        if (n === 47) {
          await page.evaluate(() => {
            let d = JSON.parse(localStorage["little-steps-v1"]);
            d.n = 47;
            d.pos = 0;
            localStorage["little-steps-v1"] = JSON.stringify(d);
          });
          await page.reload();
        } else {
          await tap("#chapters");
          await page
            .locator(".list button")
            .filter({ hasText: levels[n].title })
            .tap();
        }
        for (let [i, t] of levels[n].tasks.entries()) {
          console.log(n, i, t.id);
          assert.equal((await state()).pos, i);
          switch (t.id) {
            case "?":
            case "gap":
              await text(t.answers[0]);
              break;
            case "*":
              await text("Відповісти голосом");
              await page
                .locator("article")
                .getByText(t.answers[1], { exact: true })
                .tap();
              await text("Мікрофон");
              await text("Передати відповідь");
              await text("Далі");
              break;
            case "ear":
              await page.locator("input").fill(t.en);
              await tap("form button");
              break;
            case "read":
              await text("Відкрити текст");
              if (n === 47) await shot("read");
              await text(t.answers[0]);
              break;
            case "build":
              for (let word of t.en.split(" "))
                await page
                  .locator(".tiles:not(.selectedWords)")
                  .getByText(word, { exact: true })
                  .first()
                  .tap();
              await text("Перевірити");
              break;
            case "talk":
              await text("Перейти до письма");
              break;
            case "essay":
              await text("Почати письмо");
              await page
                .locator("textarea")
                .fill(
                  checks[3].example +
                    " I would also ask my colleagues for feedback on this plan before taking any action.",
                );
              await text("Завершити письмо");
              break;
            case "pack":
              if (n === 30) await shot("mission");
              await hit();
              await page.getByText("1 / 2 · Тепер другий предмет").waitFor();
              await hit();
              break;
            default:
              await hit();
          }
          await page.waitForFunction(
            (i) => JSON.parse(localStorage["little-steps-v1"]).pos > i,
            i,
          );
          await page.waitForTimeout(165);
        }
      }
      assert.deepEqual(errors, []);
      console.log("PASS");
    } catch (e) {
      await shot("course-fail");
      throw e;
    }
  } finally {
    await browser.close();
  }
})();
