import { course } from "./course.js";
import { ocean } from "./sea.js";
const $ = (q) => document.querySelector(q),
  dialog = $("dialog"),
  panel = $("article");
const paths = {
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 7l-2 7-6 3 2-7z",
  map: "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17",
  book: "M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  close: "M5 5l14 14M5 19 19 5",
  audio: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
  star: "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[k] +
  '"/></svg>';
document
  .querySelectorAll("i")
  .forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
const key = "tidewords-v1";
let data = { level: 0, runs: {}, cards: {}, stars: 0 },
  storage = true;
try {
  data = JSON.parse(localStorage.getItem(key)) || data;
} catch {
  storage = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    storage = false;
  }
}
let sail = () => {};
try {
  sail = ocean($("canvas"));
} catch (e) {
  console.warn("3D unavailable", e);
}
let level = Math.min(data.level, course.length - 1),
  review = false,
  run;
const pair = (id) => course[Math.floor(id / 6)].pairs[id % 6];
const due = () =>
  Object.keys(data.cards)
    .map(Number)
    .filter((id) => data.cards[id].due <= Date.now());
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function button(label, fn, cls = "", p = panel) {
  let b = document.createElement("button");
  b.innerHTML = label;
  b.className = cls;
  b.onclick = fn;
  p.append(b);
  return b;
}
function html(tag, content, cls = "", p = panel) {
  let a = document.createElement(tag);
  a.innerHTML = content;
  a.className = cls;
  p.append(a);
  return a;
}
const track = (n, total) =>
  '<div class="track">' +
  Array.from(
    { length: total },
    (_, i) => '<b class="' + (i < n ? "lit" : "") + '"></b>',
  ).join("") +
  "</div>";
function home() {
  let a = course[level],
    p = $("#home"),
    r = data.runs[level],
    done = data.level > level;
  p.innerHTML =
    '<div class="row"><small>Острів ' +
    (level + 1) +
    " / " +
    course.length +
    '</small><span class="row">' +
    icon("star") +
    data.stars +
    "</span></div><h1>" +
    a.name +
    "</h1><p>" +
    a.topic +
    " · " +
    (level < 8 ? "A1" : level < 17 ? "A2" : "до B1") +
    "</p>" +
    track(r ? Math.floor((r.pos / r.total) * 6) : done ? 6 : 0, 6);
  button(
    (r ? "Продовжити" : done ? "Пройти ще раз" : "Почати пригоду") +
      icon("arrow"),
    () => start(false),
    "primary",
    p,
  );
  if (due().length || data.review)
    button(
      "Повторити фрази · " + (data.review?.queue.length || due().length),
      () => start(true),
      "",
      html("div", "", "stack", p),
    );
  if (data.level)
    button(
      "Регата · рекорд " + (data.best || 0) + "/6",
      () => regatta(Math.min(level, data.level - 1)),
      "",
      html("div", "", "stack", p),
    );
  if (!storage) html("p", "Збереження недоступне в цьому браузері.", "", p);
}
function close() {
  dialog.close();
  window.speechSynthesis?.cancel();
  home();
}
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
function screen(title, sub) {
  window.speechSynthesis?.cancel();
  panel.innerHTML =
    '<div class="row"><div><small>' +
    sub +
    '</small><h2 id="heading">' +
    title +
    "</h2></div></div>";
  button(icon("close"), close, "", panel.firstChild).ariaLabel = "Закрити";
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
$("#map").onclick = () => {
  screen("Маршрут", "Пройдено " + data.level + " з " + course.length);
  html("p", "Обери острів. Пройди всі завдання, щоб відкрити наступний.");
  let grid = html("div", "", "grid");
  course.forEach(
    (a, i) =>
      (button(
        (i < data.level ? "✓ " : "") +
          (i + 1) +
          ". " +
          a.name +
          "<br>" +
          a.topic,
        () => {
          level = i;
          sail(i);
          close();
        },
        i === level ? "selected" : "",
        grid,
      ).disabled = i > data.level),
  );
};
function audio(line, p = panel, slow = false) {
  button(
    icon("audio") + (slow ? "Повільно" : "Слухати"),
    () => {
      function fallback() {
        html("p", line + " · Озвучення недоступне.", "note", p);
      }
      if (!window.speechSynthesis) return fallback();
      speechSynthesis.cancel();
      let msg = new SpeechSynthesisUtterance(line);
      msg.lang = "en-US";
      msg.rate = slow ? 0.62 : 0.91;
      msg.onerror = (e) => {
        if (!["interrupted", "canceled"].includes(e.error)) fallback();
      };
      speechSynthesis.speak(msg);
    },
    slow ? "" : "listen",
    p,
  );
}
function sound(line) {
  let row = html("div", "", "row");
  audio(line, row);
  audio(line, row, true);
}
$("#journal").onclick = () => {
  screen("Словник", "Відкрито фраз · " + Object.keys(data.cards).length);
  if (data.notes)
    button("Бортовий щоденник", () => {
      screen("Бортовий щоденник", "Мої тексти");
      for (let [n, entry] of Object.entries(data.notes)) {
        html("h2", course[n].topic);
        html("p", "", "note").textContent = entry;
      }
    });
  html(
    "p",
    "Після знайомства фрази з’являться тут. Повторюй їх через 1, 3, 7, 14 і 30 днів.",
  );
  if (Object.keys(data.cards).length)
    button("Тренування · до 10 фраз", () => start(true), "primary");
  Object.keys(data.cards)
    .reverse()
    .forEach((id) => {
      let [en, ua] = pair(id),
        row = html(
          "div",
          "<div>" + en + "<p>" + ua + "</p></div>",
          "row entry",
        );
      audio(en, row);
    });
};
function start(isReview) {
  review = isReview;
  if (review) {
    if (!data.review) {
      let queue = shuffle(
        due().length ? due() : Object.keys(data.cards).map(Number),
      )
        .slice(0, 10)
        .map((id) => ["write", id]);
      data.review = { queue, total: queue.length, pos: 0 };
    }
    run = data.review;
  } else {
    if (!data.runs[level]) {
      let ids = course[level].pairs.map((_, i) => level * 6 + i),
        queue = [];
      for (let i of [0, 3]) {
        let part = ids.slice(i, i + 3);
        for (let type of ["learn", "listen", "build"])
          for (let id of type === "learn" ? part : shuffle(part))
            queue.push([type, id]);
      }
      if (level)
        for (let id of shuffle([...Array(level * 6).keys()]).slice(0, 2))
          queue.push(["write", id]);
      queue.push(
        ["story", ids[0]],
        ...shuffle(ids).map((id) => ["write", id]),
        ["talk", ids[0]],
      );
      data.runs[level] = { queue, total: queue.length, pos: 0 };
    }
    run = data.runs[level];
  }
  save();
  task();
}
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?,:]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(
      /\b(i'm|you're|we're|they're|it's|don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|weren't|haven't|hasn't|i'll|we'll|i'd|i've|i’ve)\b/g,
      (k) =>
        ({
          "i'm": "i am",
          "you're": "you are",
          "we're": "we are",
          "they're": "they are",
          "it's": "it is",
          "don't": "do not",
          "doesn't": "does not",
          "didn't": "did not",
          "can't": "cannot",
          "won't": "will not",
          "isn't": "is not",
          "aren't": "are not",
          "wasn't": "was not",
          "weren't": "were not",
          "haven't": "have not",
          "hasn't": "has not",
          "i'll": "i will",
          "we'll": "we will",
          "i'd": "i would",
          "i've": "i have",
        })[k],
    );
function task() {
  let [type, id] = run.queue[0],
    a = course[Math.floor(id / 6)],
    [en, ua] = pair(id),
    [story, q, ...opts] = a.story;
  screen(
    {
      learn: "Послухай і повтори",
      listen: "Що ти почув?",
      build: "Склади фразу",
      story: "Прочитай записку",
      write: "Напиши англійською",
      talk: "Радіозв’язок",
    }[type],
    (review ? "Повторення" : a.name) +
      " · " +
      (run.pos + 1) +
      " / " +
      run.total,
  );
  panel.insertAdjacentHTML(
    "beforeend",
    track(Math.round((run.pos / run.total) * 12), 12),
  );
  function advance(ok = true) {
    let current = run.queue.shift();
    if (!ok) run.queue.splice(Math.min(3, run.queue.length), 0, current);
    else run.pos++;
    if (type === "write") {
      let card = (data.cards[id] ??= { step: 0 });
      card.step = ok ? Math.min(5, card.step + 1) : 0;
      card.due = Date.now() + [0, 1, 3, 7, 14, 30][card.step] * 86400000;
    }
    if (run.queue.length) {
      save();
      task();
      return;
    }
    let first = !review && level === data.level;
    if (review) delete data.review;
    else delete data.runs[level];
    if (first) {
      data.level++;
      data.stars += 3;
    }
    save();
    home();
    screen(
      review
        ? "Повторення завершено"
        : first && data.level === course.length
          ? "Усі маяки запалено!"
          : "Острів пройдено",
      first ? "★ ★ ★  +3 зірки" : "Чудова робота",
    );
    html(
      "p",
      review
        ? "Повернися завтра для наступного повторення."
        : data.level === course.length
          ? "Продовжуй тренувати фрази у словнику. Спробуй розповісти про подорож англійською без підказок."
          : "Фрази збережено у словнику. Наступний острів чекає!",
    );
    button(
      !review && level < course.length - 1 ? "Плисти далі" : "До мапи",
      () => {
        if (!review && level < course.length - 1) sail(++level);
        close();
      },
      "primary",
    );
    if (!review)
      button(
        "Зіграти в регату",
        () => regatta(level),
        "",
        html("div", "", "stack"),
      );
  }
  let hint = false,
    locked = false;
  function result(ok) {
    if (locked) return;
    locked = true;
    ok = ok && !hint;
    panel.querySelectorAll("button:not(.listen),input").forEach((b) => {
      if (!b.ariaLabel) b.disabled = true;
    });
    let note = html(
      "div",
      "<small>" +
        (ok ? "Правильно!" : "Повторимо ще раз") +
        "</small>" +
        (type === "story" ? opts[0] + "<p>" + explanations[level] + "</p>" : en + "<p>" + ua + "</p>") +
        (ok || type === "story" ? "" : "<p>" + a.rule + "</p>"),
      "note" + (ok ? "" : " wrong"),
    );
    note.setAttribute("role", "status");
    if (type !== "story") audio(en, note);
    button("Далі " + icon("arrow"), () => advance(ok), "primary").focus();
  }
  if (type === "learn") {
    data.cards[id] ??= { step: 0, due: Date.now() + 86400000 };
    save();
    html("h2", en, "hero");
    html("p", ua);
    sound(en);
    html("div", a.rule, "note");
    button("Запам’ятав " + icon("arrow"), () => advance(), "primary");
  } else if (type === "listen" || type === "story") {
    if (type === "story") {
      html("p", story, "note");
      sound(story);
      html("h2", q);
    } else sound(en);
    let choices =
        type === "story"
          ? opts
          : [
              ua,
              ...shuffle(
                a.pairs.map((v) => v[1]).filter((x) => x !== ua),
              ).slice(0, 2),
            ],
      p = html("div", "", "stack");
    shuffle(choices).forEach((v) =>
      button(v, () => result(v === choices[0]), "", p),
    );
  } else if (type === "build") {
    html("h2", ua);
    let answer = html("div", "", "answer"),
      bank = html("div", "", "tiles");
    for (let w of shuffle(en.replace(/[.,!?]/g, "").split(" "))) {
      let b = button(
        w,
        () => {
          (b.parentNode === bank ? answer : bank).append(b);
          check.disabled = !!bank.children.length;
        },
        "",
        bank,
      );
    }
    let check = button(
      "Перевірити",
      () =>
        result(
          norm([...answer.children].map((b) => b.textContent).join(" ")) ===
            norm(en),
        ),
      "primary",
    );
    check.disabled = true;
  } else if (type === "write") {
    html("h2", ua);
    html("p", "Відтвори вивчену фразу. Регістр і пунктуація не важливі.");
    let form = html(
      "form",
      '<input lang="en" aria-label="Відповідь" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" required placeholder="English…"><button class="primary">Перевірити</button>',
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      result(norm(form.firstChild.value) === norm(en));
    };
    button(
      "Підказка",
      () => {
        hint = true;
        sound(en);
        html("p", en + " · Спробуєш ще раз самостійно.", "note");
      },
      "",
      html("div", "", "stack"),
    );
  } else {
    let prompts = [
      "Привітайся, назви своє ім’я й запитай ім’я співрозмовника.",
      "Представ друга, назви його професію та звідки він.",
      "Назви три речі, які ти маєш.",
      "Опиши, де лежать речі у твоїй кімнаті.",
      "Опиши свій ранок і час підйому.",
      "Запитай про їжу й скажи, чого ти не їси.",
      "Замов напій і запитай про оплату.",
      "Поясни шлях від банку до станції.",
      "Попроси говорити повільніше й повторити сказане.",
      "Опиши погоду й те, що ти робиш зараз.",
      "Розкажи, де ти був учора і як почувався.",
      "Розкажи про три події вчорашнього дня.",
      "Запитай друга, куди він ходив і що бачив.",
      "Порівняй два способи дістатися до порту.",
      "Розкажи про плани й пообіцяй зателефонувати.",
      "Поясни пасажирам два правила безпеки.",
      "Розкажи, де вже бував і чого ще не пробував.",
      "Опиши, що ти робив, коли задзвонив телефон.",
      "Який твій план, якщо завтра піде дощ?",
      "Опиши людину, яка тобі допомогла, і місце зустрічі.",
      "Продиктуй лист із запитом про затримане замовлення.",
      "Ввічливо запереч капітану й обґрунтуй інший маршрут.",
      "Куди ти поїхав би, якби мав більше часу?",
      "Розкажи за хвилину, чого навчився та які маєш плани.",
    ];
    html("h2", prompts[level]);
    html(
      "p",
      "Скажи вголос власними словами. Потім звірся з фразами. Вимову оцінюєш сам.",
    );
    let note = html("textarea", "");
    note.placeholder =
      "Запиши відповідь або скористайся англійським диктуванням клавіатури…";
    note.lang = "en";
    note.rows = 4;
    note.maxLength = 3000;
    note.value = data.notes?.[level] || "";
    note.oninput = () => {
      data.notes ??= {};
      data.notes[level] = note.value;
      save();
    };
    html(
      "p",
      "Текст збережеться у словнику на цьому пристрої. Перевір, хто виконує дію, час і порядок слів.",
    );
    button(
      "Показати опорні фрази",
      (e) => {
        e.currentTarget.remove();
        a.pairs.forEach(([line]) =>
          audio(line, html("div", "<span>" + line + "</span>", "row entry")),
        );
        button("Я відповів", () => advance(), "primary");
      },
      "primary",
    );
  }
}
function regatta(index) {
  close();
  const overlay = html("section", "", "race", document.body);
  document.body.classList.add("racing");
  sail.race?.(true);
  let ids = shuffle([0, 1, 2, 3, 4, 5]),
    score = 0,
    step = 0,
    timer;
  function leave() {
    clearTimeout(timer);
    overlay.remove();
    document.body.classList.remove("racing");
    sail.race?.(false);
    home();
  }
  const pairs = course[index].pairs;
  function round() {
    overlay.replaceChildren();
    let label = html("div", "", "question", overlay);
    button(icon("close"), leave, "exit", overlay).ariaLabel = "Вийти";
    if (step === 6) {
      data.best = Math.max(score, data.best || 0);
      save();
      label.innerHTML =
        "<small>Регата завершена</small><h2>" +
        score +
        " / 6 з першої спроби</h2>";
      button("До порту", leave, "primary", label);
      return;
    }
    let id = ids[step],
      miss = false;
    label.innerHTML =
      "<small>Скеруй човен до перекладу · " +
      (step + 1) +
      "/6</small><h2>" +
      pairs[id][1] +
      "</h2>";
    let row = html("div", "", "buoys", overlay);
    for (let i of shuffle([
      id,
      ...shuffle(ids.filter((v) => v !== id)).slice(0, 2),
    ])) {
      let b = button(
        pairs[i][0],
        () => {
          if (i !== id) {
            b.disabled = true;
            miss = true;
            b.classList.add("wrong");
            return;
          }
          if (!miss) score++;
          step++;
          row.querySelectorAll("button").forEach((x) => (x.disabled = true));
          b.classList.add("hit");
          let rect = b.getBoundingClientRect();
          sail.move?.((rect.left + rect.width / 2) / innerWidth);
          timer = setTimeout(round, 1350);
        },
        "",
        row,
      );
    }
  }
  round();
}
const explanations = [
  "Too означає «теж». Макс готовий, і Мія теж.",
  "Her brother — її брат. З Лондона художниця, а її брат з Йорка.",
  "One … the other — одна з двох … інша. Ключі й телефон лежать окремо.",
  "Under — під, in — у. Ключ у сумці, а сумка під стільцем.",
  "At seven — о сьомій. Мія йде на роботу за годину до сніданку.",
  "Sells — продає. Займенник it у другій частині речення замінює fish.",
  "With sugar — із цукром. Without — без. Замовили по одній чашці кожного виду.",
  "Past the bank — повз банк. At the shop — біля магазину. Саме там поверни праворуч.",
  "I cannot see the boat — я не бачу човна. Where it is — де він.",
  "Usually — зазвичай. Сьогодні човен ремонтує Макс. Ours означає «наш човен».",
  "No lights — немає світла. Afraid to go in — боялися зайти.",
  "Before означає «до того як». Фото зробили до того, як Мія відкрила коробку.",
  "Came back for his bag — повернувся по свою сумку. Листа Бен не взяв.",
  "Much cheaper — значно дешевший. Час є, а грошей мало, тому обираємо пором.",
  "After that — після цього. Спочатку куплю квитки, потім зателефоную.",
  "Must wear — обов’язково вдягнути. Do not have to bring — приносити не обов’язково.",
  "Twice by train — двічі потягом. For the first time стосується саме польоту.",
  "Because вказує на причину. Для радіо потрібна була нова батарейка.",
  "Goes out — гасне. Is still on — досі горить. Отже, діє друга умова.",
  "Who sold us the boat описує продавця, а who fixes engines — жінку, яка ремонтує двигуни.",
  "Friday instead of Wednesday — у п’ятницю замість середи. Затримка становить два дні.",
  "However — однак. Автор визнає перевагу короткого шляху, але боїться, що міст небезпечний.",
  "Would buy — купив би. For now, I rent one — поки що я орендую човен.",
  "Yesterday I helped — учора я допоміг. Самостійна подорож поки що в планах.",
];
sail(level);
home();
