import { levels, words, chapters } from "./story.js";
import { createWorld } from "./world.js";
import { checks } from "./checks.js";
import { lexicon } from "./lexicon.js";
import { practice, stopPractice, tokens } from "./speech.js";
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
  (age % 10 === 1 && age !== 11
    ? "рік"
    : age % 10 >= 2 && age % 10 <= 4 && !(age >= 12 && age <= 14)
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
  return task.translation || translations[data.n]?.[index] || task.ua;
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
    writing: {},
    oral: {},
    schedule: {},
    assessments: {},
    progress: {},
  },
  stored = true;
try {
  Object.assign(data, JSON.parse(localStorage.getItem(key)) || {});
  if (!data.version) {
    for (let i = 0; i < data.unlocked; i++) data.scores[i] = true;
    data.version = 2;
  }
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
const player = new Audio();
function silence() {
  player.pause();
  window.speechSynthesis?.cancel();
}
function playClip(id, slow = false) {
  silence();
  player.src = "audio/" + id + ".mp3";
  player.playbackRate = slow ? 0.74 : 1;
  player.play().catch((e) => {
    if (e.name !== "AbortError") toast("Натисни динамік для відтворення.");
  });
}
function speak(en, slow = false, manual = false) {
  if ((!unlockedAudio && !manual) || (data.mute && !manual)) return;
  silence();
  let n = data.n;
  const find = (v) =>
    v.tasks.findIndex(
      (t) =>
        (t.en === en ||
          (t.id === "gap" && t.en.replace("___", t.answers[0]) === en)) &&
        !["build", "talk", "essay"].includes(t.id),
    );
  if (find(level) < 0) n = levels.findIndex((v) => find(v) >= 0);
  if (n >= 0) return playClip(n + "-" + find(levels[n]), slow);
  if (!window.speechSynthesis) {
    if (manual) toast("Озвучення недоступне. Натисни лампочку для тексту.");
    return;
  }
  speechSynthesis.cancel();
  voice = new SpeechSynthesisUtterance(en);
  voice.lang = "en-GB";
  const english = speechSynthesis
    .getVoices()
    .filter((v) => v.lang.startsWith("en"));
  const preferred = english.find((v) =>
    /Daniel|Oliver|George|Arthur|Aaron|Ryan|Alex\b|David/i.test(v.name),
  );
  if (preferred) voice.voice = preferred;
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
    silence();
    data.listen = false;
  } else speak(task?.en || "Hello!", false, true);
  save();
  updateHeader();
  if (!busy && task) render();
};
function close() {
  stopPractice();
  dialog.close();
  silence();
  world?.pause(false);
}
function open(title, sub) {
  if (busy) return false;
  stopPractice();
  world?.pause(true);
  silence();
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
  if (
    !open(
      "Історія Алекса",
      "Little Steps · " +
        Object.keys(data.scores).length +
        " / " +
        levels.length,
    )
  )
    return;
  button(article, "Мій курс · A1 → B2", dashboard, "wide purple");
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
      (data.scores[i] ? "✓ " : "") + v.age + " р. · " + v.title,
      () => {
        close();
        if (i !== data.n || !task) start(i, data.progress[i] || 0);
      },
      "wide " + (i === data.n ? "active" : ""),
    );
    b.disabled =
      !data.scores[i] &&
      !data.scores[i - 1] &&
      ![0, 6, 12, 18, 30].includes(i) &&
      !data.progress[i];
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
  button(article, "Мій курс · A1 → B2", dashboard, "wide purple");
  el(article, "div", level.rule, "summary");
  button(
    article,
    "Слова епізоду · 4 пари",
    () => matchWords(data.n),
    "wide lilac",
  );
  for (let [word, translation] of lexicon[data.n])
    row(article, word, translation);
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
  packed = 0;
  if (level && task) data.progress[data.n] = data.pos;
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
      level.chapter % 6
    ],
  );
  document.body.style.setProperty(
    "--bottom",
    ["#efbcca", "#97d4cc", "#f3ac96", "#bdc1ed", "#bab3e4", "#e4aecf"][
      level.chapter % 6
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
  if (task?.id === "pack") world?.load(level, data.n);
  if (!task) {
    finish();
    return;
  }
  render();
  if (!["build", "essay", "gap"].includes(task.id)) speak(task.en);
}
let packed = 0;
function target() {
  if (task.id === "pack") return task.answers[packed];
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
      (task.id === "=" ? "Повідомлення" : task.id === "build" ? "Алекс" : level.name) +
      '</b><span class="meter">' +
      level.tasks
        .map((_, i) => '<i class="' + (i <= data.pos ? "fill" : "") + '"></i>')
        .join("") +
      "</span>",
    "top",
  );
  button(
    top,
    "Вимова",
    () =>
      pronounce(
        task.id === "gap" ? task.en.replace("___", task.answers[0]) : task.en,
      ),
    "speakBtn",
  );
  let line = el(panel, "div", "", "line");
  button(
    line,
    icon("sound"),
    () => speak(task.en, false, true),
    "square purple",
    "Слухати",
  );
  el(
    line,
    "div",
    (task.id === "ear" ||
      (data.listen && !["read", "gap", "essay", "build"].includes(task.id))) &&
      !shown
      ? "Слухай уважно…"
      : task.id === "build"
        ? "Збери відповідь"
        : task.en,
    "speech",
  );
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
  if (advanced(tip)) return;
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
        if (!task.follow) speak(a);
        if (task.id === "*" || a === task.answers[0]) {
          if (task.id === "*") data.choices[data.n] = a;
          if (task.follow) {
            const j = task.answers.indexOf(a);
            const clip = data.n + "-" + data.pos + "-" + j;
            panel.innerHTML = "";
            el(panel, "small", "Алекс · " + a);
            el(panel, "p", level.name + " · " + task.follow[j], "speech");
            let r = el(panel, "div", "", "answers");
            button(
              r,
              icon("sound"),
              () => playClip(clip),
              "lilac",
              "Прослухати відповідь",
            );
            button(r, "Далі", () => success(a), "purple");
            if (!data.mute) playClip(clip);
          } else success(a);
        } else {
          e.currentTarget.classList.add("bad");
          mistake();
          tip.textContent = task.ua + " · Спробуй ще раз.";
        }
      });
    if (task.id !== "%")
      button(
        panel,
        "Відповісти голосом",
        () => {
          if (!open("Скажи свою репліку", "Діалог · " + level.name)) return;
          el(article, "p", task.en);
          el(
            article,
            "small",
            "Обери фразу для тренування. Після розпізнавання можна передати відповідь персонажу.",
          );
          for (const answer of row.children)
            button(
              article,
              answer.textContent,
              () =>
                pronounce(answer.textContent, () => {
                  close();
                  answer.click();
                }),
              "wide lilac",
            );
        },
        "wide lilac voiceReply",
      );
  }
  if (task.id === "=" || task.id === "ear") {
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
      if (
        task.answers.some(
          (a) =>
            norm(a) === norm(raw) ||
            (!/[^a-zA-Z0-9’‘'\s.,?!-]/.test(raw) &&
              tokens(a).join(" ") === tokens(raw).join(" ")),
        )
      ) {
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
  if (task.id === "pack") {
    if (id !== target()) {
      mistake();
      toast(
        "Перевір послідовність · " + (words[id]?.split("|")[0] || level.name),
      );
      return;
    }
    world?.collect(id);
    if (++packed === task.answers.length) {
      packed = 0;
      success("Усе на місці!");
      return;
    }
    world?.hint(shown ? target() : null);
    $(".tip").textContent = "1 / 2 · Тепер другий предмет";
    if (!world) render();
    return;
  }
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
  if (!["essay", "gap"].includes(task.id)) data.known[task.en] = meaning();
  if (task.id === "ear" || task.id === "=")
    data.schedule[data.n] = { step: 0, due: Date.now() + 86400000 };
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
  delete data.progress[data.n];
  data.scores[data.n] = true;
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
    (data.n === levels.length - 1
      ? "Завершити історію"
      : "Далі · " + levels[data.n + 1].title) + icon("arrow"),
    () => {
      if (data.n < levels.length - 1)
        start(data.n + 1, data.progress[data.n + 1] || 0);
      else album();
    },
    "wide purple",
  );
  button(panel, "Записати спогад", album, "wide lilac");
}
function album() {
  open(
    data.n === levels.length - 1 ? "Альбом життя" : "Мій спогад",
    level.title,
  );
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
  if (data.n === levels.length - 1) {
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
function pronounce(phrase, reply) {
  practice({
    open,
    button,
    el,
    article,
    phrase,
    silence,
    play: (slow) => speak(phrase, slow, true),
    save: (matched) => {
      data.oral[phrase] = {
        matched,
        tries: (data.oral[phrase]?.tries || 0) + 1,
      };
      save();
      article.querySelector(".sendVoice")?.remove();
      if (matched && reply)
        button(article, "Передати відповідь", reply, "wide purple sendVoice");
    },
  });
}
function advanced(tip) {
  let { id, en, answers, ua } = task;
  if (!level.band) return false;
  if (id === "pack") {
    if (!shown)
      tip.textContent =
        "Збери дві речі у вказаному порядку · " + packed + " / 2";
    return false;
  }
  if (id === "ear") {
    tip.textContent = "Запиши почуту фразу. Лампочка відкриває текст.";
    return false;
  }
  if (id === "read" || id === "gap") {
    let speech = $(".speech");
    speech.classList.add("reading");
    if (id === "read") {
      speech.textContent = "Прочитай і зроби висновок";
      let read = button(
        panel,
        "Відкрити текст",
        () => {
          if (!open("Робота з текстом", level.band + " · " + level.title))
            return;
          el(article, "p", en, "passage");
          button(article, "Прослухати", () => speak(en, false, true), "lilac");
          el(article, "h2", ua);
          let row = el(article, "div", "", "list");
          for (let answer of shuffle(answers))
            button(
              row,
              answer,
              (e) => {
                if (answer !== answers[0]) {
                  e.currentTarget.classList.add("bad");
                  mistake();
                  return;
                }
                close();
                success(answer);
              },
              "wide lilac",
            );
        },
        "wide purple",
      );
    } else {
      let row = el(panel, "div", "", "answers");
      for (let answer of shuffle(answers))
        button(row, answer, (e) => {
          if (answer !== answers[0]) {
            mistake();
            tip.textContent = level.rule;
            e.currentTarget.classList.add("bad");
            return;
          }
          success(en.replace("___", answer));
        });
    }
    return true;
  }
  if (id === "build") {
    let tray = el(panel, "div", "", "tiles selectedWords"),
      pool = el(panel, "div", "", "tiles");
    let check = button(
      panel,
      "Перевірити",
      () => {
        let actual = Array.from(tray.children, (b) => b.textContent).join(" ");
        if (norm(actual) === norm(en)) success(en);
        else {
          mistake();
          tip.textContent =
            "Зміни порядок слів. Торкнися слова, щоб повернути його вниз.";
        }
      },
      "wide purple",
    );
    check.disabled = true;
    for (let word of shuffle(en.split(" "))) {
      let b = button(
        pool,
        word,
        () => {
          (b.parentNode === pool ? tray : pool).append(b);
          check.disabled = !!pool.children.length;
        },
        "lilac",
      );
    }
    return true;
  }
  if (id === "talk") {
    tip.textContent =
      ua + " · Повтори вголос. Кнопка «Вимова» відкриває мікрофон.";
    button(
      panel,
      "Перейти до письма",
      () =>
        success(
          data.oral[en]?.matched ? "Фразу розпізнано" : "Самостійна практика",
        ),
      "wide purple",
    );
    return true;
  }
  if (id === "essay") {
    $(".speech").textContent = "Напиши власну відповідь";
    button(
      panel,
      "Почати письмо",
      () =>
        writeWorkshop(level.band, ua, "episode-" + data.n, () => {
          close();
          success("Текст збережено");
        }),
      "wide purple",
    );
    return true;
  }
  return false;
}
function writeWorkshop(band, prompt, id, done, example) {
  if (!open("Письмо · " + band, "Твій текст зберігається автоматично")) return;
  el(article, "p", prompt);
  let goal = { A1: 20, A2: 45, B1: 80, B2: 150 }[band];
  if (id === "episode-47") goal = 180;
  let area = el(article, "textarea");
  area.lang = "en";
  area.rows = 7;
  area.maxLength = 5000;
  area.value = data.writing[id] || "";
  area.placeholder = "Write in English…";
  const stats = el(article, "small");
  let feedback = el(article, "div", "", "summary");
  const update = () => {
    let text = area.value.trim(),
      n = tokens(text).length;
    stats.textContent = n + " слів · орієнтир від " + goal;
    let notes = [];
    if (n < goal) notes.push("Розгорни думку конкретним прикладом.");
    if (text && !/[.!?]$/.test(text))
      notes.push("Перевір розділовий знак у кінці.");
    if (/\bi\b/.test(text))
      notes.push("Займенник I пишеться з великої літери.");
    if (/\b(he|she|it) (have|do|go)\b/i.test(text))
      notes.push("Перевір узгодження дієслова з he, she, it.");
    if (
      band[0] === "B" &&
      !/\b(although|because|however|while|if|whereas|since|therefore|despite|but)\b/i.test(
        text,
      )
    )
      notes.push(
        "Пов’яжи аргументи за допомогою because, whereas або however.",
      );
    if (band === "B2" && !text.includes("\n"))
      notes.push("Розділи аргументи на абзаци.");
    feedback.textContent =
      notes.join(" ") ||
      "Прочитай відповідь уголос. Чи є в ній приклад і чіткий висновок?";
    submit.disabled = n < goal;
  };
  el(
    article,
    "small",
    "Автоматичні підказки стосуються форми. Перевір зміст, точність і доречність самостійно.",
  );
  if (example) {
    const details = el(article, "details");
    el(details, "summary", "Приклад відповіді");
    el(details, "p", example);
  } else el(article, "p", level.rule, "tip");
  const submit = button(article, "Завершити письмо", done, "wide purple");
  area.oninput = () => {
    data.writing[id] = area.value;
    save();
    update();
  };
  update();
}
function dashboard() {
  if (!open("Мій курс", "Від перших слів до дискусій")) return;
  const due = Object.keys(data.schedule).filter(
    (n) => data.schedule[n].due <= Date.now(),
  );
  let matched = Object.values(data.oral).filter((v) => v.matched).length;
  el(
    article,
    "div",
    "Пройдено епізодів · " +
      Object.keys(data.scores).length +
      " / " +
      levels.length +
      "<br>Розпізнано фраз · " +
      matched +
      "<br>Словникові пари · " +
      4 * Object.keys(data.pairs || {}).length +
      " / 192",
    "summary",
  );
  if (Object.keys(data.schedule).length)
    button(
      article,
      due.length ? "Повторити сьогодні · " + due.length : "Додаткова практика",
      () =>
        recall(
          due.length ? due : shuffle(Object.keys(data.schedule)).slice(0, 5),
        ),
      "wide purple",
    );
  el(
    article,
    "p",
    "Почни з історії або вибери рівень. Контрольна містить 10 питань і письмову роботу. Результати показують засвоєння матеріалу гри.",
  );
  for (let [i, c] of checks.entries()) {
    let startIndex = [0, 6, 18, 30][i],
      endIndex = [6, 18, 30, 48][i];
    let count = Object.keys(data.scores).filter(
      (n) => +n >= startIndex && +n < endIndex,
    ).length;
    let card = el(article, "div", "", "entry");
    el(
      card,
      "h2",
      c.band +
        " · " +
        [
          "Знайомство й дім",
          "Місто й подорожі",
          "Несподівані ситуації",
          "Дискусії та рішення",
        ][i],
    );
    el(
      card,
      "small",
      count +
        " / " +
        (endIndex - startIndex) +
        " епізодів · тест " +
        (data.assessments[c.band]?.score ?? "—") +
        " / 10",
    );
    let nav = el(card, "div", "", "answers");
    button(nav, "Історія", () => {
      let n = startIndex;
      while (n < endIndex && data.scores[n]) n++;
      if (n === endIndex) n = startIndex;
      close();
      if (n !== data.n || !task) start(n, data.progress[n] || 0);
    });
    button(nav, "Контрольна", () => assessment(c));
    button(nav, "Слова", () => matchWords(startIndex));
    button(nav, "Письмо", () =>
      writeWorkshop(
        c.band,
        c.prompt,
        c.band,
        () => {
          data.assessments[c.band] = {
            ...data.assessments[c.band],
            written: true,
          };
          save();
          dashboard();
        },
        c.example,
      ),
    );
  }
  let drafts = Object.keys(data.writing).filter((k) => data.writing[k]);
  if (drafts.length) el(article, "h2", "Письмові роботи");
  for (let k of drafts) {
    let n = Number(k.split("-")[1]);
    el(article, "small", levels[n]?.title || k);
    el(article, "p").textContent = data.writing[k];
  }
}
function matchWords(index) {
  if (
    !open("З’єднай пари", levels[index].title + " · " + (index + 1) + " / 48")
  )
    return;
  el(article, "p", "Торкнися англійської фрази, потім її значення.");
  let board = el(article, "div", "", "pairs");
  const left = el(board, "div"),
    right = el(board, "div");
  let selected,
    count = 0;
  for (let [word] of shuffle(lexicon[index]))
    button(
      left,
      word,
      (e) => {
        selected?.classList.remove("chosen");
        selected = e.currentTarget;
        selected.classList.add("chosen");
        speak(word, false, true);
      },
      "wide lilac",
    );
  for (let [word, translation] of shuffle(lexicon[index]))
    button(
      right,
      translation,
      (e) => {
        if (!selected) return;
        const target = e.currentTarget;
        if (selected.textContent !== word) {
          target.classList.add("bad");
          setTimeout(() => target.classList.remove("bad"), 500);
          return;
        }
        target.disabled = selected.disabled = true;
        target.classList.add("chosen");
        selected = null;
        if (++count === 4) {
          data.pairs ??= {};
          data.pairs[index] = true;
          save();
          if (index + 1 < levels.length)
            button(
              article,
              "Наступні слова",
              () => matchWords(index + 1),
              "wide purple",
            );
          button(article, "До курсу", dashboard, "wide lilac");
        }
      },
      "wide lilac",
    );
}
function recall(queue) {
  if (!queue.length) return dashboard();
  let n = queue[0],
    entry = levels[n].tasks.find((t) => ["ear", "="].includes(t.id));
  if (!entry) return recall(queue.slice(1));
  open("Відтвори з пам’яті", "Повторення · " + queue.length);
  el(article, "h2", entry.translation || entry.ua);
  const input = el(article, "input");
  input.lang = "en";
  input.placeholder = "English…";
  const msg = el(article, "p");
  button(
    article,
    "Перевірити",
    (e) => {
      const ok = entry.answers.some((a) => norm(a) === norm(input.value));
      const card = data.schedule[n];
      if (!ok || card.due <= Date.now()) {
        card.step = ok ? Math.min(4, card.step + 1) : 0;
        card.due = Date.now() + [1, 3, 7, 14, 30][card.step] * 86400000;
      }
      save();
      msg.textContent = (ok ? "Правильно! " : "Зразок · ") + entry.answers[0];
      input.disabled = true;
      e.currentTarget.disabled = true;
      button(article, "Далі", () => recall(queue.slice(1)), "wide lilac");
    },
    "wide purple",
  );
}
function assessment(c, i = 0, score = 0, errors = []) {
  open(
    "Контрольна · " + c.band,
    i === 10 ? "Результат" : "Запитання " + (i + 1) + " / 10",
  );
  if (i === 10) {
    data.assessments[c.band] = { ...data.assessments[c.band], score };
    save();
    el(article, "h1", score + " / 10");
    errors.forEach((v) => el(article, "p", v, "summary"));
    button(
      article,
      "Письмова робота",
      () =>
        writeWorkshop(
          c.band,
          c.prompt,
          c.band,
          () => {
            data.assessments[c.band].written = true;
            save();
            dashboard();
          },
          c.example,
        ),
      "wide purple",
    );
    button(article, "До курсу", dashboard, "wide lilac");
    return;
  }
  const [q, a, b, d, why] = c.questions[i];
  el(article, "h2", q);
  let options = el(article, "div", "", "list");
  for (let v of shuffle([a, b, d]))
    button(
      options,
      v,
      () => {
        for (let item of options.children) item.disabled = true;
        if (v === a) score++;
        else errors.push(q + " → " + a);
        el(
          article,
          "p",
          (v === a ? "Правильно! " : "Правильна відповідь · " + a + ". ") + why,
          "summary",
        );
        button(
          article,
          "Далі",
          () => assessment(c, i + 1, score, errors),
          "wide purple",
        );
      },
      "wide lilac",
    );
}
start(data.n, data.pos);
if (!stored) toast("Браузер не дозволяє зберігати прогрес.");
