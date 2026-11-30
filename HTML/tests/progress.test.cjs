const { test } = require("node:test");
const assert = require("node:assert/strict");
const { fresh, questionBank, createStore, questionsFor, start, apply, summary } = require("../assets/study.js");

const bank = questionBank({
  occupation: { revision: "1", correct: 1, choices: ["Application", "Lease file", "Snag list"] },
  conduct: { revision: "2", correct: 0, choices: ["Disclose", "Ignore", "Accept"] },
});

test("interview draws the same oral recall cards as paper practice and excludes scenarios", () => {
  const bank = questionBank({old: {revision:"1"}, inspection: {revision:"1", oral:true}});
  const [oral] = questionsFor("interview", bank, {});
  assert.deepEqual(questionsFor("interview", bank, {}).map(q => q.id), ["inspection.recall"]);
  assert.equal(oral, questionsFor("inspection", bank, {})[0]);
});

test("dedicated interview cases contribute one oral card to single, mixed and interview sets", () => {
  const lessons = {
    interviewCase: {revision: "2", oral: true, caseBrief: {en: "A site incident", zh: "地盤事故"}},
    paperLesson: {revision: "1", oral: true, choices: ["A", "B", "C"]},
  };
  const bank = questionBank(lessons);
  const ids = set => questionsFor(set, bank, {}).map(q => q.id);
  assert.deepEqual(ids("interviewCase"), ["interviewCase.recall"]);
  assert.deepEqual(ids("interviewCase,paperLesson"), ["interviewCase.recall", "paperLesson.recall", "paperLesson.scenario"]);
  assert.deepEqual(ids("interview"), ["interviewCase.recall", "paperLesson.recall"]);
});
function memory() {
  const data = new Map();
  return { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
}

test("a topic or paper set uses the same stable prompt IDs and ignores duplicate lessons", () => {
  const ids = set => questionsFor(set, bank, {}).map(q => q.id);
  assert.deepEqual(ids("occupation,occupation"), ["occupation.recall", "occupation.scenario"]);
  assert.deepEqual(ids("all"), ids("conduct,occupation"));
  assert.deepEqual(ids("unavailable"), []);
  assert.deepEqual(ids("missed"), []);
});

test("reveals, selections and submitted feedback survive reload and a second language view", () => {
  const disk = memory();
  let store = createStore("atlas", [disk]);
  store.update(s => start(s, bank, "occupation", "first"));
  const change = (q, action, value) => store.update(s => apply(s, bank, "first", "occupation." + q, action, value));
  assert.equal(change("recall", "recalled"), false);
  change("recall", "reveal");
  store = createStore("atlas", [disk]);
  assert.equal(store.read().sessions[0].items[0].revealed, true);
  change("recall", "review");
  assert.equal(change("recall", "recalled"), false);
  change("recall", "next");
  assert.equal(change("recall", "next"), false);
  assert.equal(change("scenario", "submit"), false);
  assert.equal(change("scenario", "select", 3), false);
  change("scenario", "select", 0);
  store = createStore("atlas", [disk]);
  assert.equal(store.read().sessions[0].items[1].selected, 0);
  change("scenario", "submit");
  assert.equal(change("scenario", "submit"), false);
  assert.equal(change("scenario", "select", 1), false);
  store = createStore("atlas", [disk]);
  assert.equal(store.read().sessions[0].items[1].outcome, "missed");
  change("scenario", "next");
  const s = store.read();
  assert.deepEqual(summary(s.sessions[0]), {
    attempted: 1, correct: 0, missed: 1, recalled: 0, review: 1, skipped: 0, retired: 0,
  });
  assert.deepEqual(questionsFor("missed", bank, s.missed).map(q => q.id), ["occupation.recall", "occupation.scenario"]);
  start(s, bank, "missed", "retry");
  const retry = (q, action, value) => apply(s, bank, "retry", "occupation." + q, action, value);
  retry("recall", "reveal");
  retry("recall", "recalled");
  retry("recall", "next");
  retry("scenario", "select", 1);
  retry("scenario", "submit");
  retry("scenario", "next");
  assert.deepEqual(s.missed, {});
  assert.equal(summary(s.sessions[0]).correct, 1);
  assert.equal(summary(s.sessions[0]).recalled, 1);
  assert.equal(summary(s.sessions[1]).missed, 1);
  assert.equal(summary(s.sessions[1]).review, 1);
  assert.equal(start(s, bank, "missed", "empty"), false);
});

test("skips remain independent of scored attempts and recall ratings", () => {
  const s = fresh();
  start(s, bank, "conduct", "s");
  apply(s, bank, "s", "conduct.recall", "skip");
  apply(s, bank, "s", "conduct.scenario", "select", 0);
  apply(s, bank, "s", "conduct.scenario", "skip");
  assert.deepEqual(summary(s.sessions[0]), {
    attempted: 0, correct: 0, missed: 0, recalled: 0, review: 0, skipped: 2, retired: 0,
  });
  assert.deepEqual(s.missed, {});
});

test("a result retries only its own unresolved, current misses in a separate attempt", () => {
  const state = fresh();
  start(state, bank, "occupation", "first");
  const questions = state.sessions[0].items;
  apply(state, bank, "first", questions[0].id, "reveal");
  apply(state, bank, "first", questions[0].id, "review");
  assert.equal(start(state, bank, "attempt-retry", "too-early", "first"), false);
  apply(state, bank, "first", questions[0].id, "next");
  apply(state, bank, "first", questions[1].id, "select", 0);
  apply(state, bank, "first", questions[1].id, "submit");
  apply(state, bank, "first", questions[1].id, "next");
  state.missed["conduct.recall"] = "2";
  const revised = new Map(bank);
  revised.delete(questions[1].id);
  assert.equal(start(state, revised, "attempt-retry", "retry", "first"), true);
  assert.deepEqual(state.sessions[0].items.map(i => i.id), ["occupation.recall"]);
  apply(state, revised, "retry", "occupation.recall", "reveal");
  apply(state, revised, "retry", "occupation.recall", "recalled");
  apply(state, revised, "retry", "occupation.recall", "next");
  assert.equal(start(state, revised, "attempt-retry", "cleared", "first"), false);
  assert.equal(start(state, revised, "attempt-retry", "missing", "unknown"), false);
  assert.deepEqual(questions.map(i => i.outcome), ["review", "missed"]);
  assert.deepEqual(questionsFor("missed", revised, state.missed).map(q => q.id), ["conduct.recall"]);
});

test("updated and withdrawn questions stay in old sessions but cannot be scored or retried", () => {
  const s = fresh();
  start(s, bank, "occupation", "s");
  apply(s, bank, "s", "occupation.recall", "reveal");
  apply(s, bank, "s", "occupation.recall", "review");
  const revised = new Map(bank);
  revised.set("occupation.recall", { ...bank.get("occupation.recall"), revision: "3" });
  revised.delete("occupation.scenario");
  assert.deepEqual(questionsFor("missed", revised, s.missed), []);
  apply(s, revised, "s", "occupation.recall", "next");
  assert.equal(apply(s, revised, "s", "occupation.scenario", "select", 0), false);
  apply(s, revised, "s", "occupation.scenario", "next");
  assert.equal(summary(s.sessions[0]).review, 1);
  assert.equal(summary(s.sessions[0]).retired, 1);
  assert.equal(start(s, revised, "occupation", "new"), true);
  assert.equal(s.sessions[0].items.length, 1);
  assert.equal(s.sessions[0].items[0].revision, "3");
});

test("missing and unreadable data recover, blocked writes preserve the current session in memory", () => {
  const disk = memory();
  const store = createStore("atlas", [disk]);
  assert.deepEqual(store.read(), fresh());
  disk.setItem("atlas", "{");
  assert.deepEqual(store.read(), fresh());
  assert.equal(store.recovered, true);
  disk.setItem("atlas", JSON.stringify({ ...fresh(), sessions: [{}] }));
  assert.deepEqual(store.read(), fresh());
  store.update(s => start(s, bank, "all", "saved"));
  const blocked = createStore("atlas", [{
    getItem: disk.getItem, setItem() { throw Error("Quota exceeded"); },
  }]);
  blocked.update(s => apply(s, bank, "saved", "occupation.recall", "skip"));
  assert.equal(blocked.unavailable, true);
  assert.equal(blocked.read().sessions[0].cursor, 1);
  assert.equal(store.read().sessions[0].cursor, 0);
});

test("a second page reads recent edits before changing its own study marks", () => {
  const disk = memory();
  const first = createStore("atlas", [disk]);
  const second = createStore("atlas", [disk]);
  first.read();
  second.read();
  first.update(s => { s.bookmarks.push("conduct"); return true; });
  second.update(s => { s.studied.push("occupation"); return true; });
  assert.deepEqual(first.read().bookmarks, ["conduct"]);
  assert.deepEqual(first.read().studied, ["occupation"]);
});
