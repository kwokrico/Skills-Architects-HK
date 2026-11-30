/* Classic script so the same bundle runs from a web server or a local folder. */
(function () {
  "use strict";

  const outcomes = ["correct", "missed", "recalled", "review", "skipped", "retired"];
  const fresh = () => ({
    version: 1, saved: 0, bookmarks: [], studied: [], last: "", missed: {}, sessions: [],
  });
  const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const unique = values => [...new Set(values)];

  function questionBank(lessons) {
    const bank = new Map();
    for (const [slug, lesson] of Object.entries(lessons)) {
      const types = lesson.caseBrief ? ["recall"] : ["recall", "scenario"];
      for (const type of types) {
        const id = slug + "." + type;
        bank.set(id, { id, slug, type, lesson, content: lesson, revision: lesson.revision });
      }
      if (lesson.diagramQuestion) {
        const id = slug + ".diagram";
        bank.set(id, { id, slug, type: "scenario", lesson, content: lesson.diagramQuestion, revision: lesson.revision });
      }
    }
    return bank;
  }

  function decode(raw) {
    const state = JSON.parse(raw);
    if (!state || state.version !== 1 || !Number.isFinite(state.saved) ||
        ![state.bookmarks, state.studied].every(list =>
          Array.isArray(list) && list.every(id => typeof id === "string")) ||
        typeof state.last !== "string" || !record(state.missed) ||
        !Array.isArray(state.sessions) || !state.sessions.every(s => record(s) &&
          typeof s.id === "string" && typeof s.set === "string" &&
          Array.isArray(s.items) && Number.isInteger(s.cursor) &&
          s.cursor >= 0 && s.cursor <= s.items.length && s.items.every(i => record(i) &&
            typeof i.id === "string" && typeof i.revision === "string" &&
            (i.selected === null || Number.isInteger(i.selected)) &&
            typeof i.revealed === "boolean" && (!i.outcome || outcomes.includes(i.outcome))))) {
      throw new Error("Unreadable study progress");
    }
    return state;
  }

  function createStore(key, backends) {
    let state = fresh();
    let unavailable = !backends.length;
    let recovered = false;
    function read() {
      for (const backend of backends) {
        let raw;
        try { raw = backend.getItem(key); }
        catch { unavailable = true; continue; }
        if (!raw) continue;
        try {
          const candidate = decode(raw);
          if (candidate.saved > state.saved) state = candidate;
        } catch { recovered = true; }
      }
      return state;
    }
    return {
      read,
      update(change) {
        read();
        if (!change(state)) return false;
        state.saved = Math.max(Date.now(), state.saved + 1);
        const raw = JSON.stringify(state);
        for (const backend of backends) {
          try { backend.setItem(key, raw); }
          catch { unavailable = true; }
        }
        return true;
      },
      get unavailable() { return unavailable; },
      get recovered() { return recovered; },
    };
  }

  function questionsFor(set, bank, missed) {
    if (set === "interview") {
      return [...bank.values()].filter(q => q.type === "recall" && q.lesson.oral);
    }
    if (set === "missed") {
      return [...bank.values()].filter(q => missed[q.id] === q.revision);
    }
    const slugs = set.split(",");
    return [...bank.values()].filter(q => set === "all" || slugs.includes(q.slug));
  }

  function retryQuestions(session, bank, missed) {
    if (!session || session.cursor !== session.items.length) return [];
    return session.items
      .filter(item => ["missed", "review"].includes(item.outcome) &&
        missed[item.id] === item.revision && bank.get(item.id)?.revision === item.revision)
      .map(item => bank.get(item.id));
  }

  function start(state, bank, set, id, sourceId) {
    const questions = set === "attempt-retry"
      ? retryQuestions(state.sessions.find(s => s.id === sourceId), bank, state.missed)
      : questionsFor(set, bank, state.missed);
    if (!questions.length || state.sessions.some(s => s.id === id)) return false;
    state.sessions.unshift({
      id, set, cursor: 0, items: questions.map(q => ({
        id: q.id, revision: q.revision, selected: null, revealed: false, outcome: "",
      })),
    });
    return true;
  }

  function apply(state, bank, sessionId, itemId, action, value) {
    const session = state.sessions.find(s => s.id === sessionId);
    const item = session && session.items[session.cursor];
    if (!item || item.id !== itemId) return false;
    const question = bank.get(item.id);
    const available = question && question.revision === item.revision;
    if (action === "next") {
      if (!item.outcome && available) return false;
      if (!item.outcome) item.outcome = "retired";
      session.cursor++;
      return true;
    }
    if (!available || item.outcome) return false;
    if (action === "skip") {
      item.outcome = "skipped";
      session.cursor++;
      return true;
    }
    if (question.type === "scenario") {
      const valid = n => Number.isInteger(n) && n >= 0 && n < question.content.choices.length;
      if (action === "select" && valid(value)) {
        item.selected = value;
        return true;
      }
      if (action !== "submit" || !valid(item.selected)) return false;
      item.outcome = item.selected === question.content.correct ? "correct" : "missed";
    } else {
      if (action === "reveal") {
        item.revealed = true;
        return true;
      }
      if (!item.revealed || !["review", "recalled"].includes(action)) return false;
      item.outcome = action;
    }
    if (["missed", "review"].includes(item.outcome)) state.missed[item.id] = item.revision;
    else delete state.missed[item.id];
    return true;
  }

  function summary(session) {
    const counts = Object.fromEntries(outcomes.map(name => [name, 0]));
    for (const item of session.items) if (item.outcome) counts[item.outcome]++;
    return { ...counts, attempted: counts.correct + counts.missed };
  }

  const model = { fresh, questionBank, createStore, questionsFor, start, apply, summary };
  if (typeof module !== "undefined" && module.exports) module.exports = model;
  if (typeof window === "undefined" || !window.ATLAS || !Object.keys(window.ATLAS).length) return;
  window.AtlasStudy = model;

  const lessons = window.ATLAS;
  const bank = questionBank(lessons);
  const { route, root, lang } = document.body.dataset;
  const t = (en, zh) => lang === "zh" ? zh : en;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
  const local = value => escape(value[lang]);
  const path = (route, query = "") => escape(root + "/" + route + "/index.html" + query);
  const lessonLink = slug => path("lessons/" + encodeURIComponent(slug));
  const sessionLink = id => path("practice", "?session=" + encodeURIComponent(id));
  const setLink = set => path("practice", "?set=" + encodeURIComponent(set));
  const title = slug => Object.hasOwn(lessons, slug) ? local(lessons[slug].title) : escape(slug);
  const actionButton = (action, label, primary = false) =>
    `<button type="button" data-action="${action}"${primary ? ' class="primary"' : ""}>${label}</button>`;
  const row = (href, label, sub = "") => `<a class="row" href="${href}"><span><strong>${label}</strong>${sub ? "<small>" + sub + "</small>" : ""}</span><span class="arrow" aria-hidden="true">→</span></a>`;
  const main = document.getElementById("study");
  const home = document.getElementById("home-progress");
  const baseURL = new URL(root + "/", location.href);
  if (lang === "zh") baseURL.pathname = baseURL.pathname.replace(/zh\/$/, "");
  const key = "hk-architecture-atlas:progress:v1:" + baseURL.pathname;
  const backends = [];
  try { backends.push(window.localStorage); } catch { /* Explicitly reported below. */ }
  const persistent = backends.length > 0;
  // Some browsers isolate localStorage for each file URL. Carry progress across
  // pages in the same local tab, scoped to this particular copy of the atlas.
  if (location.protocol === "file:") {
    const prefix = key + "|";
    backends.push({
      getItem() { return window.name.startsWith(prefix) ? window.name.slice(prefix.length) : null; },
      setItem(_, raw) { if (!window.name || window.name.startsWith(prefix)) window.name = prefix + raw; },
    });
  }
  const store = createStore(key, backends);
  model.progressStore = store;
  model.progressKey = key;
  let state = store.read();
  const save = fn => { store.update(fn); state = store.read(); showNotice(); };
  function showNotice() {
    if (persistent && !store.unavailable && !store.recovered) return;
    let notice = document.getElementById("progress-notice");
    if (!notice) {
      notice = document.createElement("p");
      notice.className = "notice";
      notice.id = "progress-notice";
      document.getElementById("main").append(notice);
    }
    notice.textContent = !persistent || store.unavailable
      ? t("Browser storage is unavailable. Progress may be lost when you leave this page.", "瀏覽器無法儲存資料。離開此頁後，溫習進度可能會遺失。")
      : t("Saved progress could not be read. You can start a new set.", "未能讀取已儲存的進度。你可以開始一組新練習。");
  }

  const currentLesson = route.startsWith("lessons/") ? route.slice(8) : "";
  if (Object.hasOwn(lessons, currentLesson)) {
    save(s => { if (s.last === currentLesson) return false; s.last = currentLesson; return true; });
  }
  const typeLabel = type => type === "recall" ? t("Recall card", "記憶卡") : t("Scenario", "情境題");
  const outcomeLabel = value => ({
    correct: t("Correct", "答對"), missed: t("Incorrect", "答錯"), review: t("Review again", "需要重溫"),
    recalled: t("Recalled", "記得"), skipped: t("Skipped", "已略過"), retired: t("Question updated or withdrawn", "題目已更新或撤回"),
  })[value];
  const setTitle = set => {
    if (set === "all") return t("All lessons", "全部課節");
    if (set === "interview") return t("Interview · explain the reasoning", "口試 · 解釋背後原因");
    if (set === "missed") return t("Questions to retry", "待重練題目");
    if (set === "attempt-retry") return t("Retry from a completed set", "已完成練習組的重練題目");
    return unique(set.split(",")).map(title).join(t(", ", "、"));
  };
  const incomplete = s => s.cursor < s.items.length;
  const position = s => t(`Question ${s.cursor + 1} of ${s.items.length}`, `第 ${s.cursor + 1} 題，共 ${s.items.length} 題`);
  const resumeRow = s => row(sessionLink(s.id), t("Resume practice", "繼續練習"), setTitle(s.set) + " · " + position(s));
  const retryRow = count => row(setLink("missed"), t("Retry missed questions", "重練待溫題目"), t(`${count} to practise`, `${count} 題待重練`));
  const availableMisses = () => questionsFor("missed", bank, state.missed);
  const lessonResume = () => Object.hasOwn(lessons, state.last)
    ? row(lessonLink(state.last), t("Continue reading", "繼續閱讀"), title(state.last)) : "";

  function toggles() {
    document.querySelectorAll("[data-toggle][data-id]").forEach(button => {
      const { toggle, id } = button.dataset;
      if (!["bookmarks", "studied"].includes(toggle)) return;
      const on = state[toggle].includes(id);
      button.setAttribute("aria-pressed", String(on));
      button.textContent = toggle === "bookmarks"
        ? (on ? t("Bookmarked", "已加入書籤") : t("Bookmark lesson", "加入書籤"))
        : (on ? t("Marked studied", "已標記為已溫習") : t("Mark as studied", "標記為已溫習"));
    });
    const onIndex = /^(papers|groups|topics|search)(\/|$)/.test(route);
    if (onIndex) {
      document.querySelectorAll("a.row").forEach(link => {
        const lesson = new URL(link.href).pathname.match(/\/lessons\/([^/]+)\/index\.html$/)?.[1];
        if (!lesson) return;
        const labels = [];
        if (state.bookmarks.includes(lesson)) labels.push(t("Bookmarked", "已加入書籤"));
        if (state.studied.includes(lesson)) labels.push(t("Studied", "已溫習"));
        let status = link.querySelector(".lesson-status");
        if (!labels.length) { status?.remove(); return; }
        if (!status) {
          status = document.createElement("small");
          status.className = "lesson-status";
          link.firstElementChild.append(status);
        }
        status.textContent = labels.join(" · ");
      });
    }
  }

  function revision() {
    const active = state.sessions.filter(incomplete);
    const finished = state.sessions.filter(s => !incomplete(s));
    const misses = availableMisses();
    const list = (heading, rows) => rows ? `<section><h2>${heading}</h2>${rows}</section>` : "";
    const lessonsIn = key => state[key].filter(id => Object.hasOwn(lessons, id)).map(id => row(lessonLink(id), title(id))).join("");
    const content = lessonResume() + active.map(resumeRow).join("") +
      list(t("Questions to retry", "待重練題目"), misses.length ? retryRow(misses.length) +
        '<ul>' + misses.map(q => `<li>${title(q.slug)} · ${typeLabel(q.type)}</li>`).join("") + '</ul>' : "") +
      list(t("Bookmarks", "書籤"), lessonsIn("bookmarks")) +
      list(t("Studied lessons", "已溫習課節"), lessonsIn("studied")) +
      list(t("Completed sets", "已完成練習組"), finished.map(s => row(sessionLink(s.id), setTitle(s.set), scoreLine(s))).join(""));
    if (content) {
      const studied = state.studied.filter(id => Object.hasOwn(lessons, id)).length;
      return `<p class="band">${t(`${studied} of ${Object.keys(lessons).length} lessons marked studied · ${finished.length} sets completed`,
        `已溫習 ${studied}／${Object.keys(lessons).length} 個課節 · 已完成 ${finished.length} 組練習`)}</p>${content}`;
    }
    return `<p>${t("Choose your first lesson. Your bookmarks, study marks and practice results will appear here.", "選擇第一個課節。書籤、溫習標記及練習結果會顯示於此。")}</p>` +
      row(path("topics"), t("By topic", "按主題")) + row(path("papers"), t("By paper", "按試卷"));
  }

  function scoreLine(session) {
    const n = summary(session);
    if (session.items.every(i => i.id.endsWith(".recall"))) {
      return t(`Oral practice: ${n.recalled} recalled · ${n.review} to review`, `口試練習：${n.recalled} 題記得，${n.review} 題需要重溫`);
    }
    return t(`Scenarios: ${n.correct} correct out of ${n.attempted} attempted`, `情境題：已作答 ${n.attempted} 題，答對 ${n.correct} 題`);
  }

  function citation(q) {
    const handover = q.slug === "occupation-permits" && q.type === "scenario";
    const source = (handover && q.lesson.extraSources?.[0]) || q.lesson;
    return `<p><small>${local(source.sourceTitle)} · ${local(source.sourceLocator)}</small></p>
      <button type="button" data-source="${escape(q.slug)}"${handover ? " data-handover" : ""}>${t("Inspect source", "查閱來源")}</button>`;
  }

  function summaryView(s) {
    const n = summary(s);
    const retryCount = retryQuestions(s, bank, state.missed).length;
    const items = s.items.map(i => {
      const q = bank.get(i.id);
      const name = q ? title(q.slug) + " · " + typeLabel(q.type) : escape(i.id);
      const outdated = (!q || i.revision !== q.revision) && i.outcome !== "retired";
      const label = `${name} — ${outcomeLabel(i.outcome)}${outdated ? " · " + outcomeLabel("retired") : ""}`;
      if (!q || i.revision !== q.revision || i.outcome === "retired") return `<li>${label}</li>`;
      const l = q.content;
      let answer = "";
      if (q.type === "recall") {
        answer = `<p><strong>${t("Model answer", "參考答案")}</strong> · ${local(l.recallAnswer)}</p>`;
        if (l.caseBrief) answer += `<p><strong>${t("Panel follow-up", "考官追問")}</strong> · ${local(l.followUp)}</p>`;
      } else {
        if (i.outcome !== "skipped")
          answer += `<p><strong>${t("Your answer", "你的答案")}</strong> · ${local(l.choices[i.selected])}</p>`;
        answer += `<p><strong>${t("Correct answer", "正確答案")}</strong> · ${local(l.choices[l.correct])}</p>
          <p>${local(l.feedback[i.outcome === "missed" ? i.selected : l.correct])}</p>`;
      }
      return `<li><details class="item" id="result-${escape(q.id)}"><summary>${label}</summary><p>${local(l[q.type])}</p>${answer}${citation(q)}</details></li>`;
    }).join("");
    return `<section class="measure"><h2 tabindex="-1" data-focus>${t("Set complete", "練習組已完成")}</h2><p>${setTitle(s.set)}</p>
      <div class="panel"><p>${scoreLine(s)}</p>${s.items.some(i => !i.id.endsWith(".recall")) ? `<p>${t(`Recall cards: ${n.recalled} recalled · ${n.review} to review`, `記憶卡：${n.recalled} 題記得，${n.review} 題需要重溫`)}</p>` : ""}
      <p>${t(`Skipped: ${n.skipped}`, `已略過：${n.skipped} 題`)}</p></div>
      <h3>${t("Results for this attempt", "本次練習結果")}</h3><ol>${items}</ol>
      ${retryCount ? actionButton("retry", t(`Retry this attempt’s misses (${retryCount})`, `重練本次待溫題目（${retryCount} 題）`)) : ""}
      ${row(path("revision"), t("My revision", "我的溫習"))}${row(path("practice"), t("Choose another set", "選擇其他練習組"))}</section>`;
  }

  function setPicker(params) {
    const requested = params.get("set") || "all";
    const ids = unique(requested.split(",")).filter(id => Object.hasOwn(lessons, id));
    const set = ["all", "missed", "interview"].includes(requested) ? requested : ids.join(",");
    const options = ["all", "interview", ...Object.keys(lessons)];
    if (availableMisses().length || set === "missed") options.push("missed");
    if (!options.includes(set)) options.push(set);
    const count = questionsFor(set, bank, state.missed).length;
    const active = state.sessions.filter(s => incomplete(s) && (!params.has("set") || s.set === set));
    return active.map(resumeRow).join("") + `<section class="measure"><div class="filters"><label>${t("Practice set", "練習組")}
      <select id="practice-set">${options.map(k => `<option value="${escape(k)}"${k === set ? " selected" : ""}>${k ? setTitle(k) : t("Unavailable set", "未能提供此練習組")}</option>`).join("")}</select></label></div>
      <p>${count ? t(`${count} questions`, `共 ${count} 道題目`) : t("There are no available questions in this set.", "此組暫無可練習的題目。")}</p>
      ${count ? actionButton("start", t("Start practice", "開始練習"), true) : ""}</section>`;
  }

  function questionView(s) {
    const i = s.items[s.cursor];
    const q = bank.get(i.id);
    if (!q || q.revision !== i.revision) {
      return `<h2 tabindex="-1" data-focus>${outcomeLabel("retired")}</h2><p>${position(s)}</p>${actionButton("next", t("Continue", "繼續"), true)}`;
    }
    const l = q.content;
    const figure = document.getElementById("figure-" + q.slug);
    const locator = citation(q);
    let body = "";
    const brief = l.caseBrief ? `<p><strong>${t("Case brief", "個案情境")} · ${escape(l.caseNumber)}</strong></p>
      <p>${local(l.caseBrief)}</p><a href="${lessonLink(q.slug)}">${t("Read the full case", "閱讀完整個案")}</a>` : "";
    if (q.type === "recall") {
      if (i.revealed) {
        if (l.followUp) body += `<p><strong>${t("Follow-up", "追問")}</strong> · ${local(l.followUp)}</p>`;
        body += `<section class="feedback"><h3 data-answer tabindex="-1">${t("Model answer", "參考答案")}</h3><p>${local(l.recallAnswer)}</p>${locator}</section>`;
        if (!i.outcome) body += `<p>${t("How much could you recall before revealing the answer?", "查看答案前，你能回想起多少內容？")}</p><div class="actions">${actionButton("review", outcomeLabel("review"))}${actionButton("recalled", outcomeLabel("recalled"))}</div>`;
      } else body += actionButton("reveal", t("Reveal answer", "顯示答案"), true);
      if (i.outcome) body += `<h3 data-feedback tabindex="-1">${outcomeLabel(i.outcome)}</h3>`;
    } else {
      body += `<fieldset class="choices"${i.outcome ? " disabled" : ""}><legend>${t("Choose one answer", "選擇一個答案")}</legend>${l.choices.map((choice, n) =>
        `<label class="choice"><input type="radio" name="answer" value="${n}"${n === i.selected ? " checked" : ""}>${local(choice)}</label>`).join("")}</fieldset>`;
      if (i.outcome) {
        const other = i.outcome === "correct" ? l.choices.findIndex((_, n) => n !== l.correct) : l.correct;
        body += `<section class="feedback${i.outcome === "missed" ? " miss" : ""}"><h3 data-feedback tabindex="-1">${outcomeLabel(i.outcome)}</h3>
          <p>${local(l.feedback[i.selected])}</p><p><strong>${local(l.choices[other])}</strong> · ${local(l.feedback[other])}</p>${locator}</section>`;
        if (q.slug === "occupation-permits") body += row(path("explore/handover"), t("Compare the three handover records", "比較三類移交記錄"));
      } else body += `<button type="button" class="primary" data-action="submit"${i.selected === null ? " disabled" : ""}>${t("Submit answer", "提交答案")}</button>`;
    }
    return `<div class="read-grid"><article><p>${position(s)} · ${typeLabel(q.type)} · ${title(q.slug)}</p>
      ${brief}<h2 data-focus tabindex="-1">${local(l[q.type])}</h2>${figure ? figure.innerHTML : ""}${body}<div class="actions">${i.outcome
        ? actionButton("next", s.cursor + 1 === s.items.length ? t("View results", "查看結果") : t("Continue", "繼續"), true)
        : actionButton("skip", t("Skip question", "略過此題"))}</div></article></div>`;
  }

  function viewParams() {
    const params = new URLSearchParams(location.search);
    const hash = new URLSearchParams(location.hash.slice(1));
    if (hash.has("session")) params.set("session", hash.get("session"));
    return params;
  }
  function session(params = viewParams()) { return state.sessions.find(s => s.id === params.get("session")); }
  function render(focus) {
    state = store.read();
    showNotice();
    toggles();
    if (home) {
      const active = state.sessions.find(incomplete);
      const count = availableMisses().length;
      const content = lessonResume() + (active ? resumeRow(active) : "") + (count ? retryRow(count) : "");
      home.hidden = !content;
      home.innerHTML = content ? `<h2>${t("Continue your revision", "繼續溫習")}</h2>${content}` : "";
    }
    if (!main) return;
    if (route === "revision") main.innerHTML = revision();
    if (route === "practice") {
      const params = viewParams();
      const s = session(params);
      if (params.has("session") && !s) {
        main.replaceChildren(document.getElementById("missing-session").content.cloneNode(true));
      } else {
        main.innerHTML = s ? (incomplete(s) ? questionView(s) : summaryView(s)) : setPicker(params);
      }
    }
    if (focus) main.querySelector(focus)?.focus();
  }

  document.addEventListener("change", event => {
    const control = event.target;
    if (control.id === "practice-set") {
      location.assign(setLink(control.value));
      return;
    }
    if (!main?.contains(control) || control.name !== "answer") return;
    const s = session();
    if (!s || !incomplete(s)) return;
    save(state => apply(state, bank, s.id, s.items[s.cursor].id, "select", Number(control.value)));
    const submit = main.querySelector('[data-action="submit"]');
    if (submit) submit.disabled = false;
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const { toggle, id, action } = button.dataset;
    if (["bookmarks", "studied"].includes(toggle) && Object.hasOwn(lessons, id)) {
      save(state => {
        state[toggle] = state[toggle].includes(id) ? state[toggle].filter(k => k !== id) : [...state[toggle], id];
        return true;
      });
      toggles();
      return;
    }
    if (!action || !main?.contains(button)) return;
    if (action === "start" || action === "retry") {
      const set = action === "retry" ? "attempt-retry" : main.querySelector("#practice-set").value;
      const sourceId = viewParams().get("session");
      const id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
      save(state => start(state, bank, set, id, sourceId));
      if (!state.sessions.some(s => s.id === id)) return render("[data-focus]");
      try { history.pushState(null, "", "?session=" + id); }
      catch { location.hash = "session=" + id; }
      render("[data-focus]");
      return;
    }
    const s = session();
    if (!s || !incomplete(s)) return;
    const item = s.items[s.cursor];
    save(state => apply(state, bank, s.id, item.id, action));
    const focus = action === "reveal" ? "[data-answer]"
      : ["submit", "recalled", "review"].includes(action) ? "[data-feedback]" : "[data-focus]";
    render(focus);
  });
  window.addEventListener("popstate", () => render());
  window.addEventListener("pageshow", e => { if (e.persisted) render(); });
  window.addEventListener("storage", e => { if (e.key === key) render(); });
  render();
})();
