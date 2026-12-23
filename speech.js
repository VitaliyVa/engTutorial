// Word alignment compares intelligibility, never assigns a phonetic grade.
export function tokens(s) {
  return (
    s
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\b(can't|cannot)\b/g, "can not")
      .replace(/\bwon't\b/g, "will not")
      .replace(/n't\b/g, " not")
      .replace(/'ll\b/g, " will")
      .replace(/'re\b/g, " are")
      .replace(/'ve\b/g, " have")
      .replace(/'m\b/g, " am")
      .replace(/\b(it|that|what|here|there|where|how)'s\b/g, "$1 is")
      .match(/[a-z]+(?:'[a-z]+)?|\d+/g) || []
  );
}
export function align(expected, heard) {
  const a = tokens(expected),
    b = tokens(heard),
    n = a.length,
    m = b.length;
  const cost = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: m + 1 }, (_, j) => i + j),
  );
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      cost[i][j] = Math.min(
        cost[i - 1][j] + 1,
        cost[i][j - 1] + 1,
        cost[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
  let i = n,
    j = m,
    miss = [],
    extra = [];
  while (i || j) {
    if (i && j && a[i - 1] === b[j - 1]) {
      i--;
      j--;
    } else if (i && j && cost[i][j] === cost[i - 1][j - 1] + 1) {
      miss.unshift(a[--i]);
      j--;
    } else if (i && cost[i][j] === cost[i - 1][j] + 1) miss.unshift(a[--i]);
    else extra.unshift(b[--j]);
  }
  return { miss, extra, distance: cost[n][m], total: n };
}
let session,
  stream,
  recorder,
  url,
  revision = 0;
export function stopPractice(clear = true) {
  revision++;
  const current = session;
  session = null;
  try {
    current?.abort();
  } catch {}
  if (recorder?.state === "recording") recorder.stop();
  stream?.getTracks().forEach((t) => t.stop());
  if (clear && url) URL.revokeObjectURL(url);
  if (clear) url = null;
  stream = recorder = null;
}
export function practice({
  open,
  button,
  el,
  article,
  phrase,
  play,
  save,
  silence,
}) {
  if (!open("Перевірка вимови", "Говоріння · English")) return;
  el(article, "h2", phrase, "sample");
  let controls = el(article, "div", "", "answers");
  const info = el(
    article,
    "p",
    "Повтори фразу англійською. Браузер може надіслати звук своїй службі розпізнавання. Гра зберігає тільки результат.",
    "tip",
  );
  const result = el(article, "div", "", "summary");
  result.textContent =
    "Порівняємо розпізнані слова зі зразком. Це перевірка зрозумілості, без оцінки акценту чи окремих звуків.";
  const api = window.SpeechRecognition || window.webkitSpeechRecognition;
  let start = button(
    controls,
    "Мікрофон",
    () => {
      if (session) {
        session.stop();
        return;
      }
      silence();
      article.querySelector("audio")?.pause();
      stopPractice(false);
      if (!api) {
        result.textContent =
          "Немає розпізнавання. Запиши й порівняй зі зразком нижче.";
        return;
      }
      try {
        const engine = new api();
        engine.lang = "en-GB";
        engine.maxAlternatives = 3;
        engine.continuous = false;
        engine.interimResults = false;
        session = engine;
        start.textContent = "Завершити";
        result.textContent = "Слухаю…";
        const reset = () => {
          session = null;
          start.textContent = "Ще раз";
        };
        engine.onresult = (e) => {
          if (engine !== session) return;
          let best = Array.from(e.results[0], (x) => ({
            heard: x.transcript,
            ...align(phrase, x.transcript),
          })).sort((a, b) => a.distance - b.distance)[0];
          if (!best) return;
          reset();
          result.replaceChildren();
          el(
            result,
            "b",
            best.distance ? "Спробуй ще раз" : "Усі слова збіглися!",
          );
          el(result, "p").textContent = "Розпізнано · " + best.heard;
          if (best.miss.length)
            el(result, "p").textContent =
              "Повтори чіткіше · " + best.miss.join(" · ");
          if (best.extra.length)
            el(result, "p").textContent =
              "Зайві слова · " + best.extra.join(" · ");
          save(!best.distance);
        };
        engine.onerror = (e) => {
          if (engine !== session) return;
          reset();
          result.textContent =
            e.error === "not-allowed"
              ? "Мікрофон або розпізнавання недоступні. Перевір дозволи браузера."
              : "Не вдалося розпізнати. Спробуй ще раз або порівняй запис самостійно.";
        };
        engine.onend = () => {
          if (session === engine) {
            reset();
            result.textContent = "Не почув фрази. Спробуй ще раз.";
          }
        };
        engine.start();
      } catch {
        session = null;
        start.textContent = "Ще раз";
        result.textContent =
          "Розпізнавання не запустилося. Скористайся записом.";
      }
    },
    "purple",
  );
  button(controls, "Зразок", () => {
    article.querySelector("audio")?.pause();
    stopPractice(false);
    start.textContent = "Мікрофон";
    play(false);
  });
  button(controls, "Повільно", () => {
    article.querySelector("audio")?.pause();
    stopPractice(false);
    start.textContent = "Мікрофон";
    play(true);
  });
  if (!api) {
    start.disabled = true;
    info.textContent =
      "У цьому браузері недоступне розпізнавання. Можна порівняти запис самостійно.";
  }
  if (navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
    let record = button(
      article,
      "Записати для себе · 12 с",
      async () => {
        if (recorder?.state === "recording") {
          recorder.stop();
          return;
        }
        silence();
        playback.pause();
        playback.hidden = true;
        stopPractice();
        start.textContent = "Мікрофон";
        const version = revision;
        try {
          let s = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (version !== revision) {
            s.getTracks().forEach((t) => t.stop());
            return;
          }
          stream = s;
          let r = (recorder = new MediaRecorder(s)),
            chunks = [];
          r.ondataavailable = (e) => chunks.push(e.data);
          r.onstop = () => {
            s.getTracks().forEach((t) => t.stop());
            record.textContent = "Записати для себе · 12 с";
            if (version !== revision) return;
            let blob = new Blob(chunks, { type: r.mimeType });
            url = URL.createObjectURL(blob);
            playback.src = url;
            playback.hidden = false;
          };
          r.start();
          record.textContent = "Зупинити запис";
          setTimeout(() => {
            if (r.state === "recording") r.stop();
          }, 12000);
        } catch {
          stopPractice();
          result.textContent =
            "Не вдалося записати. Перевір дозвіл на мікрофон.";
        }
      },
      "wide lilac",
    );
    let playback = el(article, "audio");
    playback.controls = true;
    playback.hidden = true;
    playback.onplay = silence;
    el(
      article,
      "small",
      "Запис для порівняння залишається на пристрої до закриття цього вікна.",
    );
  }
}
