const fs = require("node:fs");
const assert = require("node:assert/strict");
const js = fs.readFileSync("dist/app.js", "utf8");
const {
  seed,
  defaultProfile,
  inspect,
  propose,
  commit,
  undo,
  finish,
  contribute,
  estimate,
  accept,
  available,
  windowFor,
  blocks,
  total,
  deadlines,
  translations,
  t,
  active,
  parseDay,
  parseClock,
  iso,
  clock,
  toggle,
} = Function(
  js.slice(0, js.indexOf("const icons =")) +
    ";return {seed,defaultProfile,inspect,propose,commit,undo,finish,contribute,estimate,accept,available,windowFor,blocks,total,deadlines,translations,t,active,parseDay,parseClock,iso,clock,toggle}",
)();
const who = defaultProfile();
const clone = structuredClone;
let passed = 0;
function test(name, f) {
  f();
  passed++;
  console.log("PASS", name);
}
test("quarter-hour and date conversions", () => {
  for (let d = -7; d <= 90; d++) assert.equal(parseDay(iso(d)), d);
  for (let q = 0; q < 96; q++) assert.equal(parseClock(clock(q)), q);
  assert.ok(!Number.isInteger(parseClock("16:10")));
});
test("localization rows complete and unique", () => {
  assert.equal(
    new Set(translations.map((row) => row[0])).size,
    translations.length,
  );
  for (const row of translations) {
    assert.equal(row.length, 4, row[0]);
    assert.ok(row.every((v) => v.trim()));
    assert.equal(t(row[0]), row[1]);
  }
  console.log(translations.length, "translation rows");
});
test("occupied union counts overlap once, separate from fixed time", () => {
  const p = seed().plan,
    s = inspect(p, who);
  assert.deepEqual(
    [
      s.need,
      s.scheduled,
      s.missing,
      s.overlap,
      s.occupied,
      s.reserved,
      s.free,
      s.end,
    ],
    [16, 16, 0, 2, 14, 4, 62, 448],
  );
  assert.deepEqual([...s.issues.keys()], [1, 2]);
  const next = propose(p, who);
  assert.equal(inspect(next, who).issues.size, 0);
  assert.deepEqual(next.tasks[1].slots, [{ s: 64, e: 70 }]);
  assert.deepEqual(next.tasks[0].slots, [{ s: 70, e: 76 }]);
  assert.deepEqual(next.tasks[2].slots, [{ s: 76, e: 80 }]);
  assert.deepEqual(next.tasks.slice(3), p.tasks.slice(3));
  assert.deepEqual(p, seed().plan);
});
test("recurring exception and break boundaries", () => {
  const p = seed().plan;
  p.weekly[0] = { s: 40, e: 48 };
  p.exceptions[0] = { s: 0, e: 0 };
  assert.equal(available(p, 41), false);
  assert.equal(available(p, 7 * 96 + 46), true);
  assert.equal(available(p, 7 * 96 + 47), false);
  delete p.exceptions[0];
  assert.deepEqual(windowFor(p, 0), { s: 40, e: 48 });
});
test("fixed commitments, exams, late, missing, outside hours", () => {
  const p = seed().plan;
  p.tasks[0].slots = [
    { s: 168, e: 170 },
    { s: 328, e: 330 },
  ];
  p.tasks[1].slots = [{ s: 176, e: 182 }];
  const s = inspect(p, who);
  for (const reason of ["late", "blocked", "short", "outside"])
    assert.ok(s.issues.get(1).has(reason));
  assert.ok(s.issues.get(2).has("late"));
  assert.equal(s.missing, 2);
  assert.equal(inspect(propose(p, who), who).issues.size, 0);
});
test("unmet demand before an early deadline despite later free time", () => {
  const p = seed().plan;
  p.weekly[0] = p.weekly[1] = { s: 0, e: 0 };
  const next = propose(p, who),
    s = inspect(next, who);
  assert.equal(s.missing, 6);
  assert.ok(s.free > 6);
  assert.equal(next.tasks[1].slots.length, 0);
  assert.equal(s.issues.size, 1);
});
test("300 deterministic capacity cases with independent deadline feasibility check", () => {
  let state = 102;
  const rand = (n) => (state = (state * 16807) % 2147483647) % n;
  for (let i = 0; i < 300; i++) {
    const p = seed().plan;
    const profile = { ...who, enrolled: [0, 1, 2, 3] };
    for (const t of active(p, profile)) if (!t.fixed) t.need = 1 + rand(32);
    for (const w of p.weekly) {
      w.s = rand(80);
      w.e = Math.min(95, w.s + rand(48));
    }
    p.exceptions[rand(4)] = { s: 0, e: 0 };
    const prev = clone(p),
      next = propose(p, profile),
      s = inspect(next, profile);
    assert.deepEqual(prev, p);
    assert.deepEqual(next, propose(next, profile));
    assert.deepEqual(blocks(next, profile), blocks(p, profile));
    let deficit = 0;
    for (const due of deadlines) {
      let capacity = 0;
      for (let q = 32; q < due; q++)
        if (
          available(p, q) &&
          !blocks(p, profile).some((w) => w.s <= q && q < w.e)
        )
          capacity++;
      const required = p.tasks
        .filter((a) => !a.fixed && a.due <= due)
        .reduce((n, a) => n + a.need, 0);
      deficit = Math.max(deficit, required - capacity);
    }
    assert.equal(s.missing, deficit);
    assert.equal(s.scheduled + s.missing, s.need);
    for (const problems of s.issues.values())
      assert.deepEqual([...problems], ["short"]);
    for (const [j, task] of next.tasks.entries()) {
      assert.equal(task.due, p.tasks[j].due);
      assert.ok(total(task.slots) <= task.need);
    }
  }
});
test("restore after serialization and prevent duplicate commit", () => {
  const d = seed(),
    next = propose(d.plan, who);
  assert.ok(commit(d, next));
  assert.equal(commit(d, clone(next)), false);
  const restored = JSON.parse(JSON.stringify(d));
  undo(restored);
  undo(restored);
  assert.deepEqual(restored, seed());
});
test("report eligibility, consent separation, median and duplicate protection", () => {
  const d = seed(),
    a = {
      id: 1,
      doc: 0,
      actual: 100,
      useful: true,
      difficulty: "NULL",
      year: 2,
    };
  d.plan.tasks[0].doc = 0;
  assert.equal(estimate(d, 0).min, 60);
  assert.equal(contribute(d, a), false);
  assert.equal(finish(d, 4), false);
  assert.ok(finish(d, 1));
  assert.equal(finish(d, 1), false);
  assert.equal(d.reports.length, 0);
  assert.equal(contribute(d, { ...a, doc: 1 }), false);
  for (const actual of [0, 1.5, NaN, 1441])
    assert.equal(contribute(d, { ...a, actual }), false);
  assert.ok(contribute(d, a));
  assert.equal(contribute(d, a), false);
  assert.equal(estimate(d, 0).median, 75);
  assert.equal(estimate(d, 0).times.length, 6);
  assert.equal(estimate(d, 4).median, 30);
});
test("acceptance author and bookmark toggle", () => {
  const d = seed();
  d.senior = true;
  assert.equal(accept(d, 1), false);
  d.senior = false;
  assert.ok(accept(d, 1));
  assert.equal(d.accepted[0], undefined);
  assert.ok(accept(d, 2));
  assert.equal(d.accepted[0], 2);
  assert.equal(accept(d, 4), false);
  toggle(d.saved, "r0");
  toggle(d.saved, "r0");
  assert.deepEqual(d.saved, []);
});
test("sample text contrast", () => {
  function lum(hex) {
    return hex.match(/../g).reduce((sum, h, i) => {
      const c = parseInt(h, 16) / 255;
      return (
        sum +
        [0.2126, 0.7152, 0.0722][i] *
          (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  }
  for (const [a, b] of [
    ["202238", "ffffff"],
    ["5b6377", "f6f7fb"],
    ["5344c8", "ffffff"],
    ["912e0c", "ffe2cd"],
    ["473497", "e3dfff"],
    ["175a46", "e2f5ee"],
  ]) {
    const ratio = (lum(b) + 0.05) / (lum(a) + 0.05);
    console.log(a, b, ratio.toFixed(2));
    assert.ok(ratio >= 4.5);
  }
});
console.log(passed, "groups passed");
