const { chromium, webkit } = require("playwright");
(async () => {
  let browser = await (process.argv[2] ? webkit : chromium).launch({
    executablePath: process.env.BROWSER_PATH,
    args: process.argv[2] ? [] : ["--enable-unsafe-swiftshader"],
  });
  try {
    let page = await browser.newPage({
      hasTouch: true,
      viewport: { width: 1024, height: 768 },
    });
    page.on("pageerror", console.error);
    page.on("console", (m) => {
      if (["warning", "error"].includes(m.type()))
        console.log(m.text().slice(0, 120));
    });
    await page.goto("http://127.0.0.1:8174/tidewords.html");
    for (let [width, height] of [
      [1024, 768],
      [768, 1024],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(500);
      await page.screenshot({ path: "shots/" + width + ".jpg" });
      await page.locator("#home .primary").tap();
      await page.locator("dialog .primary").tap();
      await page.reload();
      await page.locator("#home .primary").tap();
      console.log(
        width,
        await page.evaluate(() => [
          document.body.scrollWidth,
          document.querySelector("dialog").scrollWidth,
          document.querySelector("dialog").clientWidth,
          document.querySelector("dialog small").innerText,
        ]),
      );
      await page.locator('[aria-label="Закрити"]').tap();
    }
    console.log(
      await page.evaluate(async () => {
        const { course } = await import("./course.js");
        let click = (s) => {
          let b = document.querySelector(s);
          if (!b) throw Error(s);
          b.click();
        };
        let state = () => JSON.parse(localStorage["tidewords-v1"]);
        let wrong = false;
        for (let n = 0; n < 24; n++) {
          click("#home .primary");
          for (let steps = 0; steps < 40; steps++) {
            let run = state().runs[n];
            if (!run) break;
            let [type, id] = run.queue[0],
              a = course[Math.floor(id / 6)],
              [en, ua] = a.pairs[id % 6];
            let find = (s, v) =>
              [...document.querySelectorAll(s)]
                .find((b) => b.textContent === v)
                .click();
            if (type === "listen" || type === "story")
              find("dialog .stack button", type === "story" ? a.story[2] : ua);
            if (type === "build")
              for (let w of en.replace(/[.,!?]/g, "").split(" "))
                find(".tiles button", w);
            if (type === "write") {
              document.querySelector("input").value = wrong ? en : "oops";
              wrong = true;
            }
            if (["build", "write", "talk"].includes(type))
              click("dialog .primary");
            click("dialog .primary:not(:disabled)");
          }
          if (state().level !== n + 1) throw Error(n);
          click("dialog .primary");
        }
        click("#journal");
        click("dialog .primary");
        return [
          state().level,
          state().stars,
          Object.keys(state().cards).length,
          state().review.total,
        ];
      }),
    );
    await page.locator('[aria-label="Закрити"]').tap();
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.getByText(/Регата ·/).tap();
    await page.waitForTimeout(600);
    await page.screenshot({ path: "shots/race.jpg" });
    for (let i = 0; i < 6; i++) {
      await page.evaluate(async () => {
        let { course } = await import("./course.js");
        let target = course
          .at(-1)
          .pairs.find(
            (p) => p[1] === document.querySelector(".question h2").textContent,
          )[0];
        Array.from(document.querySelectorAll(".buoys button"))
          .find((b) => b.textContent === target)
          .click();
      });
      await page.waitForTimeout(1450);
    }
    await page.getByText("6 / 6 з першої спроби").waitFor({ timeout: 3000 });
  } finally {
    await browser.close();
  }
})();
