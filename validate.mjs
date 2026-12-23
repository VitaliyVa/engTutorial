import { levels, words } from "./story.js";
import { checks } from "./checks.js";
import { lexicon } from "./lexicon.js";
import { align } from "./speech.js";
import { statSync } from "node:fs";
import assert from "node:assert/strict";
assert.equal(align("I've won", "I have won").distance, 0);
assert.deepEqual(align("I like tea", "I love tea").miss, ["like"]);
assert.deepEqual(align("Could you help me?", "Could help me").miss, ["you"]);
assert.deepEqual(align("I like tea", "I like some tea").extra, ["some"]);
assert.equal(lexicon.length, 48);
assert.equal(levels.length, 48);
for (let c of checks) {
  assert.equal(c.questions.length, 10);
  for (let q of c.questions) assert.equal(q.length, 5);
}
let files = 0;
function clip(id) {
  assert.ok(statSync("audio/" + id + ".mp3").size > 1000);
  files++;
}
levels.forEach((v, n) => {
  assert.ok(v.items.every((k) => words[k]));
  assert.equal(lexicon[n].flat().filter(Boolean).length, 8);
  if (n >= 18) {
    assert.equal(v.tasks.length, 10);
    assert.ok(v.items.includes(v.tasks[0].id));
    assert.equal(new Set(v.tasks[9].answers).size, 2);
    assert.ok(v.tasks[9].answers.every((k) => v.items.includes(k)));
    for (let i of [1, 4, 5]) assert.equal(v.tasks[i].answers.length, 3);
    if (process.argv[2])
      console.log(n - 18, v.tasks[0].id, v.tasks.at(-1).answers.join(","));
  }
  v.tasks.forEach((t, i) => {
    assert.ok(t.en && t.ua);
    if (!["build", "essay", "talk"].includes(t.id)) clip(n + "-" + i);
    t.follow?.forEach((_, j) => clip(n + "-" + i + "-" + j));
  });
});
console.log(
  "PASS",
  levels.reduce((s, v) => s + v.tasks.length, 0),
  "tasks",
  files,
  "audio files",
);
