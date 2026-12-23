import { levels, words, chapters } from "./story.js";
import { createWorld } from "./world.js";
const $ = (q) => document.querySelector(q),
  panel = $("#panel"),
  dialog = $("dialog"),
  article = $("article");
const paths = {
  sound: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6",
  book: "M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15",
  bag: "M8 6V4q0-3 8-1v3 M4 20V10a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v10q0 2-2 2H6q-2 0-2-2 M8 21v-7h8v7 M10 10h4",
  close: "M5 5l14 14M5 19 19 5",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  down: "M7 10l5 5 5-5",
  hint: "M9 21h6M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z M12 17v-6",
  play: "M7 4l12 8-12 8z",
  check: "M4 13l5 5L20 6",
  heart: "M12 21L3 12C-2 4 8 0 12 6c4-6 14-2 9 6z",
};
const icon = (id) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[id] +
  '"/></svg>';
function el(p, tag, html = "", cls = "") {
  let a = document.createElement(tag);
  a.className = cls;
  a.innerHTML = html;
  p.append(a);
  return a;
}
function button(p, label, fn, cls = "", name) {
  let b = el(p, "button", label, cls);
  b.onclick = fn;
  if (name) b.setAttribute("aria-label", name);
  return b;
}
function shuffle(a) {
  let r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
const key = "little-steps-v1";
const ageText = (age) =>
  age +
  " " +
  (age === 3 || age === 4 || age === 22 || age === 23 || age === 24
    ? "роки"
    : "років");
const translations = [
  ["Якого він кольору?", "Готовий ще погратися?"],
  ["Хочеш молока?", "Що б ти хотів на сніданок?"],
  ["Привіт, я Сем. Як тебе звати?", "Можна завтра погратися з тобою?"],
  ["Скільки у тебе олівців?"],
  ["Червоний рюкзак твій?", "Хочеш сидіти разом?"],
  ["Що ти робиш?", "Де нам його зберігати?"],
  ["Доброго ранку! Що вам дати?"],
  ["Готові замовити?", "Тут чи із собою?"],
  ["Коли ми його зробили?"],
  ["Як часто ти платитимеш за оренду?", "Коли ти хотів би заселитися?"],
  ["Маємо 10 фунтів. Піца коштує 7 фунтів, торт — 5."],
  ["Скільки часу ви працюєте із Семом?", "Коли можете розпочати?"],
  ["В один бік чи туди й назад?", "О котрій відправляється потяг?"],
  ["Коли ви востаннє бачили валізу?", "Щось зникло?"],
  ["Вітаємо! Чим можу допомогти?", "Вас розбудити дзвінком?"],
  ["Що робитимемо, якщо піде дощ?"],
  ["Що ти волів би використати?", "Можеш пояснити чому?"],
  ["Що ми зазвичай робили після школи?", "Що нам робити далі?"],
];
function meaning() {
  let index = level.tasks
    .filter((t) => t.id === "?" || t.id === "*")
    .indexOf(task);
  return translations[data.n][index] || task.ua;
}
let data = {
    n: 0,
    pos: 0,
    unlocked: 0,
    known: {},
    notes: {},
    choices: {},
    mute: false,
    listen: false,
    errors: [],
    scores: {},
  },
  stored = true;
try {
  Object.assign(data, JSON.parse(localStorage.getItem(key)) || {});
} catch {
  stored = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    stored = false;
  }
}
let world,
  level,
  task,
  busy = false,
  shown = false,
  timer,
  toastTimer,
  unlockedAudio = false,
  voice;
function toast(msg, duration = 2600) {
  clearTimeout(toastTimer);
  $("#toast").textContent = msg;
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), duration);
}
function speak(en, slow = false, manual = false) {
  if ((!unlockedAudio && !manual) || (data.mute && !manual)) return;
  if (!window.speechSynthesis) {
    if (manual) toast("Озвучення недоступне. Натисни лампочку для тексту.");
    return;
  }
  speechSynthesis.cancel();
  voice = new SpeechSynthesisUtterance(en);
  voice.lang = "en-GB";
  voice.rate = slow ? 0.62 : data.n < 6 ? 0.83 : 0.94;
  voice.onerror = (e) => {
    if (!["interrupted", "canceled"].includes(e.error))
      toast("Перевір голос англійської мови на пристрої.");
  };
  speechSynthesis.speak(voice);
}
document.addEventListener("pointerdown", () => (unlockedAudio = true), {
  once: true,
});
function updateHeader() {
  $("#chapters").innerHTML =
    icon("book") +
    "<span><small>" +
    ageText(level.age) +
    " · " +
    (data.n + 1) +
    " / " +
    levels.length +
    "</small>" +
    level.title +
    "</span>" +
    icon("down");
  $("#sound").innerHTML = icon(data.mute ? "mute" : "sound");
  $("#bag").innerHTML = icon("bag");
}
function showPhotos(p) {
  if (!data.photos) return;
  el(p, "h2", "Мої знімки");
  let photos = el(p, "div", "", "photos");
  for (let [i, src] of Object.entries(data.photos)) {
    let card = el(photos, "div");
    let img = el(card, "img");
    img.src = src;
    img.alt = levels[i].title;
    el(card, "small", levels[i].title);
  }
}
$("#sound").onclick = () => {
  data.mute = !data.mute;
  if (data.mute) {
    window.speechSynthesis?.cancel();
    data.listen = false;
  } else speak(task?.en || "Hello!", false, true);
  save();
  updateHeader();
  if (!busy && task) render();
};
function close() {
  dialog.close();
  window.speechSynthesis?.cancel();
  world?.pause(false);
}
function open(title, sub) {
  if (busy) return false;
  world?.pause(true);
  window.speechSynthesis?.cancel();
  toast("");
  article.innerHTML =
    '<div class="top"><div><small>' +
    sub +
    "</small><h1>" +
    title +
    "</h1></div></div>";
  button(article.firstChild, icon("close"), close, "square lilac", "Закрити");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  return true;
}
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
dialog.onclick = (e) => {
  if (e.target === dialog) close();
};
$("#chapters").onclick = () => {
  if (!open("Історія Алекса", "Little Steps · " + data.unlocked + " / 18"))
    return;
  el(
    article,
    "p",
    "Торкайся землі, щоб ходити. Торкайся предметів, щоб брати їх, і людей, щоб передавати речі. Лампочка відкриває переклад і показує ціль.",
  );
  let list = el(article, "div", "", "list");
  levels.forEach((v, i) => {
    if (i % 3 === 0) el(list, "h2", chapters[v.chapter]);
    let b = button(
      list,
      (i < data.unlocked ? "✓ " : "") + v.age + " р. · " + v.title,
      () => {
        close();
        if (i !== data.n) start(i, 0);
      },
      "wide " + (i === data.n ? "active" : ""),
    );
    b.disabled = i > data.unlocked;
  });
  el(article, "a", "Попередня гра Tidewords", "wide").href = "tidewords.html";
};
function row(p, en, ua) {
  let r = el(
    p,
    "div",
    "<div>" + en + "<small>" + ua + "</small></div>",
    "entry top",
  );
  button(
    r,
    icon("sound"),
    () => speak(en, false, true),
    "square lilac",
    "Прослухати",
  );
}
$("#bag").onclick = () => {
  if (!open("Мій рюкзак", Object.keys(data.known).length + " слів і фраз"))
    return;
  el(article, "h2", level.title);
  el(article, "div", level.rule, "summary");
  button(
    article,
    data.listen ? "Аудіювання · увімкнено" : "Аудіювання · вимкнено",
    () => {
      data.listen = !data.listen;
      if (data.listen) data.mute = false;
      save();
      updateHeader();
      close();
      if (task) {
        render();
        speak(task.en, false, true);
      }
    },
    "wide lilac",
  );
  el(
    article,
    "small",
    "В аудіюванні репліки приховані до підказки. Торкнися динаміка, щоб повторити.",
  );
  if (data.errors.length)
    button(
      article,
      "Повторити складне · " + data.errors.length,
      review,
      "wide purple",
    );
  showPhotos(article);
  el(article, "h2", "У цьому епізоді");
  level.items.forEach((id) => row(article, ...words[id].split("|")));
  if (Object.keys(data.notes).length) {
    el(article, "h2", "Мої спогади");
    for (let [i, n] of Object.entries(data.notes)) {
      el(article, "small", levels[i].title);
      el(article, "p").textContent = n;
    }
  }
  el(article, "h2", "Зустрінуті фрази");
  Object.entries(data.known)
    .reverse()
    .forEach(([en, ua]) => row(article, en, ua));
};
function review() {
  if (!data.errors.length) {
    open("Усе повторено!", "Практика");
    return;
  }
  let ref = data.errors[0],
    [n, i] = ref.split(":"),
    a = levels[n].tasks[i];
  open("Згадай фразу", "Залишилось · " + data.errors.length);
  el(article, "p", a.ua);
  let arr = shuffle([
    a.en,
    ...shuffle(levels[n].tasks.filter((t) => t !== a))
      .slice(0, 2)
      .map((t) => t.en),
  ]);
  arr.forEach((v) =>
    button(
      article,
      v,
      (e) => {
        if (v === a.en) {
          data.errors.shift();
          save();
          review();
          speak(v);
        } else e.currentTarget.classList.add("bad");
      },
      "wide lilac",
    ),
  );
}
function mistake() {
  let id = data.n + ":" + data.pos;
  if (!data.errors.includes(id)) data.errors.push(id);
  save();
}
function restore() {
  let last = null;
  for (let t of level.tasks.slice(0, data.pos)) {
    if (words[t.id]) {
      last = t.id;
      world?.hold(last);
    }
    if (t.id === ">" && last) {
      world?.give(last);
      last = null;
    }
  }
}
function start(n, pos) {
  $("#frame")?.remove();
  clearTimeout(timer);
  busy = false;
  data.n = n;
  data.pos = pos;
  level = levels[n];
  save();
  document.body.style.setProperty(
    "--top",
    ["#ffebc5", "#c1eff6", "#ffe9b8", "#d9e8ff", "#bde3ed", "#ffe0c5"][
      level.chapter
    ],
  );
  document.body.style.setProperty(
    "--bottom",
    ["#efbcca", "#97d4cc", "#f3ac96", "#bdc1ed", "#bab3e4", "#e4aecf"][
      level.chapter
    ],
  );
  world?.hint(null);
  world?.load(level, n);
  restore();
  updateHeader();
  next();
}
function next() {
  busy = false;
  shown = false;
  task = level.tasks[data.pos];
  if (!task) {
    finish();
    return;
  }
  render();
  speak(task.en);
}
function target() {
  return task.id === ">" ? "npc" : words[task.id] ? task.id : null;
}
function reveal() {
  shown = true;
  let id = target();
  world?.hint(id);
  $(".speech").textContent = task.en;
  let tip = $(".tip");
  tip.textContent =
    meaning() + (task.id === "=" ? " · " + task.answers[0] : "");
  if (!$(".guide")) {
    let guide = el(panel, "div", "", "guide");
    button(guide, "Повільно", () => speak(task.en, true, true), "lilac");
    button(
      guide,
      "Як це працює?",
      () => {
        if (open(level.title, "Пояснення")) {
          el(article, "div", level.rule, "summary");
          row(article, task.en, meaning());
          for (let k of level.items) row(article, ...words[k].split("|"));
        }
      },
      "lilac",
    );
  }
  if (task.id === "=") mistake();
  panel.scrollTop = 0;
}
function render() {
  panel.innerHTML = "";
  let top = el(
    panel,
    "div",
    '<b class="label">' +
      (task.id === "=" ? "Повідомлення" : level.name) +
      '</b><span class="meter">' +
      level.tasks
        .map((_, i) => '<i class="' + (i <= data.pos ? "fill" : "") + '"></i>')
        .join("") +
      "</span>",
    "top",
  );
  let line = el(panel, "div", "", "line");
  button(
    line,
    icon("sound"),
    () => speak(task.en, false, true),
    "square purple",
    "Слухати",
  );
  el(line, "div", data.listen && !shown ? "Слухай уважно…" : task.en, "speech");
  button(line, icon("hint"), reveal, "square lilac", "Підказка");
  let id = target();
  let tip = el(
    panel,
    "div",
    id
      ? id === "npc"
        ? "Торкнися персонажа, щоб передати предмет"
        : data.n === 0
          ? "Торкнися предмета в кімнаті · 💡 переклад"
          : "Знайди й торкнися предмета"
      : task.ua,
    "tip",
  );
  if (shown) reveal();
  if (id && !world) {
    let options = el(panel, "div", "", "answers");
    for (let k of [...level.items, "npc"])
      button(options, k === "npc" ? level.name : words[k].split("|")[0], () =>
        interact(k),
      );
  }
  if (task.id === "@") {
    if (!world) {
      button(panel, "Продовжити", () => success("Photo"), "wide purple");
      return;
    }
    world.photo(true);
    let frame = $("#frame") || el(document.body, "div", "", "");
    frame.id = "frame";
    function position() {
      if (!frame.isConnected) return;
      let top = $("header").getBoundingClientRect().bottom + 4,
        rect = panel.getBoundingClientRect(),
        side = rect.left > innerWidth * 0.5,
        w = side ? rect.left : innerWidth,
        h = side ? innerHeight - top : rect.top - top;
      let size = Math.min(w * 0.75, h * 0.84);
      Object.assign(frame.style, {
        width: size + "px",
        height: size + "px",
        top: top + h / 2 + "px",
        left: w / 2 + "px",
      });
    }
    let observer = new ResizeObserver(() => {
      if (!frame.isConnected) observer.disconnect();
      else position();
    });
    observer.observe(panel);
    observer.observe($("#world"));
    position();
    let drag;
    frame.onpointerdown = (e) => {
      drag = [e.clientX, e.clientY];
      frame.setPointerCapture(e.pointerId);
    };
    frame.onpointermove = (e) => {
      if (!drag) return;
      world.pan(
        ((drag[0] - e.clientX) * 4) / frame.clientWidth,
        ((e.clientY - drag[1]) * 4) / frame.clientHeight,
      );
      drag = [e.clientX, e.clientY];
    };
    frame.onpointerup = frame.onpointercancel = () => (drag = null);
    let controls = el(panel, "div", "", "camera");
    button(controls, "←", () => world.pan(-0.5, 0), "lilac", "Ліворуч");
    button(
      controls,
      "Зняти",
      () => {
        let photo = world.capture();
        if (!photo) {
          toast("Посунь обличчя ближче до центра кадру");
          return;
        }
        data.photos ??= {};
        data.photos[data.n] = photo;
        frame.remove();
        world.photo(false);
        success("Фото в рюкзаку!");
      },
      "purple",
    );
    button(controls, "→", () => world.pan(0.5, 0), "lilac", "Праворуч");
  }
  if (task.id === "$") {
    let total = 0,
      r = el(panel, "div", "", "answers");
    let due = Number(task.answers[0]);
    let current = el(r, "b", "£0");
    for (let [coin, en] of [
      [1, "one pound"],
      [2, "two pounds"],
      [5, "five pounds"],
      [10, "ten pounds"],
    ]) {
      button(r, "+ £" + coin, () => {
        if (busy) return;
        total += coin;
        speak(en);
        current.textContent = "£" + total;
        if (total === due) success("Paid · £" + total);
        else if (total > due) {
          mistake();
          toast("Too much · Забагато. Почни ще раз.");
          total = 0;
          current.textContent = "£0";
        }
      });
    }
  }
  if (task.id === "?" || task.id === "*" || task.id === "%") {
    let row = el(panel, "div", "", "answers");
    for (let a of shuffle(task.answers))
      button(row, a, (e) => {
        if (busy) return;
        speak(a);
        if (task.id === "*" || a === task.answers[0]) {
          if (task.id === "*") data.choices[data.n] = a;
          success(a);
        } else {
          e.currentTarget.classList.add("bad");
          mistake();
          tip.textContent = task.ua + " · Спробуй ще раз.";
        }
      });
  }
  if (task.id === "=") {
    let form = el(
      panel,
      "form",
      '<input lang="en" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Твоя відповідь" placeholder="Напиши англійською…" required><button class="purple" aria-label="Надіслати">' +
        icon("arrow") +
        "</button>",
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      if (busy) return;
      let raw = form.firstChild.value;
      if (task.answers.some((a) => norm(a) === norm(raw))) {
        speak(raw);
        success(task.answers[0]);
      } else {
        mistake();
        tip.textContent =
          task.ua + " · Перевір написання або натисни лампочку.";
      }
    };
  }
  panel.scrollTop = 0;
}
function norm(s) {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?,]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}
function interact(id) {
  if (!task || busy || dialog.open) return;
  if (id === target()) {
    if (id === "npc") {
      world?.give(
        level.tasks
          .slice(0, data.pos)
          .reverse()
          .find((t) => words[t.id]).id,
        true,
      );
      success("Дякую!");
    } else {
      let [en, ua] = words[id].split("|");
      data.known[en] = ua;
      world?.hold(id);
      speak(en);
      success(en + " · " + ua);
    }
  } else if (words[id]) {
    let [en, ua] = words[id].split("|");
    speak(en);
    toast(en + " · " + ua);
    data.known[en] = ua;
    if (target() && target() !== "npc") mistake();
    save();
  } else speak(task.en, false, true);
}
function success(answer) {
  busy = true;
  world?.hint(null);
  world?.pause(true);
  toast("");
  data.known[task.en] = meaning();
  data.pos++;
  save();
  panel.style.minHeight = panel.offsetHeight + "px";
  panel.innerHTML =
    '<div class="line good">' +
    icon("check") +
    '<div class="speech">' +
    answer +
    "</div></div>";
  timer = setTimeout(() => {
    panel.style.minHeight = "";
    world?.pause(false);
    next();
  }, 1150);
}
function finish() {
  data.unlocked = Math.max(data.unlocked, data.n + 1);
  save();
  world?.hint(null);
  const consequences = {
    1: ["Мама нарізала яблуко на двох.", "Мама налила тобі молока."],
    4: [
      "Біля вікна ви помітили знайомий краєвид.",
      "За першою партою Сем розгорнув твою книжку.",
    ],
    7: [
      "За столиком ти помічаєш напис на чеку.",
      "По дорозі додому ти дістаєш чек із пакета.",
    ],
    9: [
      "Увечері ви із Семом уже розбираєте коробки.",
      "Сем обіцяє допомогти в п’ятницю.",
    ],
    11: [
      "У понеділок ти знайомишся з командою.",
      "Уже наступного ранку ти вирушаєш на роботу.",
    ],
    14: [
      "О сьомій тебе будить адміністраторка.",
      "Зранку лунає твій будильник.",
    ],
    16: [
      "На обкладинці — ваша дитяча фотографія.",
      "На обкладинці — нова робота Сема.",
    ],
    17: [
      "Ви відкриваєте фотошколу для дітей.",
      "Ви із Семом вирушаєте у навколосвітню подорож.",
    ],
  };
  let choice = level.tasks
    .find((t) => t.id === "*")
    ?.answers.indexOf(data.choices[data.n]);
  let outcome = consequences[data.n]?.[choice] || "";
  panel.innerHTML =
    '<div class="label">Епізод завершено · ' +
    level.title +
    "</div><p>" +
    outcome +
    " " +
    level.ending +
    "</p>";
  button(
    panel,
    (data.n === 17
      ? "Завершити історію"
      : "Далі · " + levels[data.n + 1].title) + icon("arrow"),
    () => {
      if (data.n < 17) start(data.n + 1, 0);
      else album();
    },
    "wide purple",
  );
  button(panel, "Записати спогад", album, "wide lilac");
}
function album() {
  open(data.n === 17 ? "Альбом життя" : "Мій спогад", level.title);
  if (data.choices[data.n]) el(article, "div", data.choices[data.n], "summary");
  showPhotos(article);
  el(
    article,
    "p",
    "Розкажи вголос, що сталося. Запиши 1–3 речення англійською або скористайся диктуванням клавіатури. Це твій щоденник без оцінки.",
  );
  let area = el(article, "textarea");
  area.lang = "en";
  area.rows = 4;
  area.placeholder = "Today I…";
  area.value = data.notes[data.n] || "";
  area.oninput = () => {
    data.notes[data.n] = area.value;
    save();
  };
  button(article, "Зберегти", close, "wide purple");
  if (data.n === 17) {
    el(article, "h2", "Твої рішення");
    for (let [n, a] of Object.entries(data.choices))
      el(article, "p", levels[n].title + " · " + a);
  }
}
try {
  world = createWorld(interact);
} catch (err) {
  console.warn(err);
  toast("3D недоступне. Увімкнено текстове керування.");
}
start(data.n, data.pos);
if (!stored) toast("Браузер не дозволяє зберігати прогрес.");
