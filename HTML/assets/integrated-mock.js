/* Timed Papers 3–5 mock. Runs from the static site or a local copy. */
(() => {
  "use strict";
  const main = document.getElementById("integrated-mock");
  if (!main) return;

  const { lang, root } = document.body.dataset;
  const t = (en, zh) => lang === "zh" ? zh : en;
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[ch]);
  const local = value => escape(value[lang]);
  const mock = window.ATLAS_MOCK;
  const { progressStore: store, progressKey, questionBank } = window.AtlasStudy;
  const bank = questionBank(window.ATLAS);
  const assets = new URL(".", document.currentScript.src);
  const sectionA = mock.sectionA.map(id => {
    const { slug, content } = bank.get(id);
    return { id, content, slug, context: mock.context?.[slug] };
  });
  const questions = sectionA.concat(mock.briefs.flatMap(brief =>
    brief.questions.map(content => ({ id: content.id, content, brief }))));
  const total = questions.length;
  const duration = 150 * 60 * 1000;
  const section = code => t("Section " + code, code + " 部");
  const numbered = index => t("Question " + (index + 1), "第 " + (index + 1) + " 題");
  const letter = index => String.fromCharCode(65 + index);
  const answered = a => a.answers.filter(value => value !== null).length;
  const correctAt = (a, index) => a.answers[index] === questions[index].content.correct;
  const button = (action, label, primary = false, disabled = false) =>
    `<button type="button" data-mock-action="${action}"${primary ? ' class="primary"' : ""}${disabled ? " disabled" : ""}>${label}</button>`;

  function valid(a) {
    return a && a.revision === mock.revision && typeof a.id === "string" &&
      Number.isFinite(a.deadline) && Number.isInteger(a.cursor) && a.cursor >= 0 && a.cursor < total &&
      [null, "submitted", "expired"].includes(a.finished) &&
      Array.isArray(a.answers) && a.answers.length === total && a.answers.every((value, i) =>
        value === null || (Number.isInteger(value) && value >= 0 && value < questions[i].content.choices.length));
  }

  let attempt;
  let confirming = false;
  let interval;
  function refresh() {
    attempt = store.read().integratedMock;
    if (valid(attempt) && !attempt.finished && Date.now() >= attempt.deadline) {
      store.update(state => {
        const a = state.integratedMock;
        if (!valid(a) || a.finished || Date.now() < a.deadline) return false;
        a.finished = "expired";
        return true;
      });
      attempt = store.read().integratedMock;
    }
  }

  function start() {
    store.update(state => {
      const old = state.integratedMock;
      // A stale results page must never restart a newer attempt in another tab.
      if (valid(old) && (!old.finished || old.id !== main.dataset.attempt)) return false;
      state.integratedMock = {
        id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
        revision: mock.revision, deadline: Date.now() + duration,
        cursor: 0, answers: Array(total).fill(null), finished: null,
      };
      return true;
    });
    confirming = false;
    render("[data-mock-focus]");
  }

  function edit(change, focus) {
    store.update(state => {
      const a = state.integratedMock;
      if (!valid(a) || a.finished || a.id !== main.dataset.attempt) return false;
      if (Date.now() >= a.deadline) {
        a.finished = "expired";
        return true;
      }
      if (a.cursor !== Number(main.dataset.cursor)) return false;
      return change(a);
    });
    render(focus);
  }

  const countsText = a => t(`${answered(a)} of ${total} answered`, `已答 ${answered(a)}／${total} 題`);
  const remainingText = deadline => {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(n => String(n).padStart(2, "0")).join(":");
  };

  function landing() {
    const countB = total - sectionA.length;
    const notice = attempt ? `<p class="notice">${t("The saved attempt belongs to an earlier paper or could not be read. Start a new attempt to use this paper.", "已儲存的作答屬舊版試卷，或未能讀取。請開始新一輪作答。")}</p>` : "";
    return `<section class="measure">${notice}
      <h2 data-mock-focus tabindex="-1">${t("Before you start", "開始前須知")}</h2>
      <ul><li>${section("A")} · ${t(`${sectionA.length} standalone questions`, `${sectionA.length} 道獨立題目`)}</li>
      <li>${section("B")} · ${t(`${countB} questions based on ${mock.briefs.length} project briefs`, `${mock.briefs.length} 個項目情境，共 ${countB} 題`)}</li></ul>
      <p>${t("Choose one answer per question. Each correct answer earns one point. You can return to any question and change your choice before submission.", "每題只選一個答案，答對得一分。交卷前可返回任何一題修改答案。")}</p>
      <p>${t("The 150-minute timer starts when you begin and keeps running if you leave. Your answers are submitted when time runs out.", "開始作答後即限時 150 分鐘，離開頁面期間亦會繼續計時。時間一到，系統會自動交卷。")}</p>
      ${button("start", t("Start 150-minute mock", "開始 150 分鐘模擬試"), true)}</section>`;
  }

  function contextFor(q, review = false) {
    if (q.brief) return `<section class="panel mock-brief"><h3>${local(q.brief.title)}</h3><p>${local(q.brief.brief)}</p></section>`;
    const example = q.context?.example;
    const diagram = q.id.endsWith(".diagram") && q.context?.diagram;
    let body = example ? `<p class="mock-givens">${local(example)}</p>` : "";
    if (diagram) {
      const src = new URL(encodeURIComponent(q.slug) + ".svg", assets);
      const notes = review && diagram.notes?.length
        ? `<ol type="A">${diagram.notes.map(note => `<li>${local(note)}</li>`).join("")}</ol>` : "";
      // During the exam the adjacent neutral description provides the text
      // equivalent. The original instructional caption and notes belong in review.
      const caption = review ? `<figcaption>${local(diagram.caption)}</figcaption>` : "";
      const alt = review || !example ? local(diagram.alt) : "";
      body += `<figure class="lesson-figure">${caption}
        <img src="${escape(src.href)}" alt="${alt}" width="480" height="230"${review ? ' loading="lazy"' : ""}>${notes}</figure>`;
    }
    return body;
  }

  function navigator(a) {
    const groups = new Map();
    for (const [i, q] of questions.entries()) {
      const group = q.brief ? section("B") + " · " + local(q.brief.title) : section("A");
      if (!groups.has(group)) groups.set(group, []);
      const status = a.answers[i] === null ? t("Unanswered", "未作答") : t("Answered", "已作答");
      groups.get(group).push(`<option value="${i}"${a.cursor === i ? " selected" : ""}>${i + 1} · ${status}</option>`);
    }
    const options = [...groups].map(([name, items]) => `<optgroup label="${name}">${items.join("")}</optgroup>`).join("");
    return `<div class="filters"><label for="mock-jump">${t("Jump to question", "前往題目")}
      <select id="mock-jump">${options}</select></label></div>`;
  }

  function confirmPanel(a) {
    const left = total - answered(a);
    return `<section class="panel" aria-labelledby="mock-confirm-title">
      <h2 id="mock-confirm-title" data-mock-confirm tabindex="-1">${t("Submit this attempt?", "確定交卷？")}</h2>
      <p>${left ? t(`${left} unanswered. Unanswered questions earn zero points.`, `尚有 ${left} 題未作答。未作答的題目得零分。`) :
        t("You have answered every question.", "你已完成所有題目。")}
      ${t("Submitting closes this attempt and shows the answers.", "交卷後即結束作答，並顯示答案。")}</p>
      <div class="actions">${button("cancel-submit", t("Return to questions", "返回作答"))}
      ${button("confirm-submit", t("Confirm submission", "確定交卷"), true)}</div></section>`;
  }

  function activeView(a) {
    const i = a.cursor;
    const q = questions[i];
    const count = `<div class="mock-status"><span>${t("Time remaining", "剩餘時間")}
      <strong role="timer" data-mock-timer>${remainingText(a.deadline)}</strong></span><span>${countsText(a)}</span></div>`;
    if (confirming) return count + confirmPanel(a);
    const choices = q.content.choices.map((choice, n) =>
      `<label class="choice"><input type="radio" name="mock-answer" value="${n}"${a.answers[i] === n ? " checked" : ""}>
      <span><b>${letter(n)}.</b> ${local(choice)}</span></label>`).join("");
    const earlySubmit = i + 1 < total ? button("submit", t("Submit exam", "交卷")) : "";
    return `${count}<div class="mock-controls">${navigator(a)}${earlySubmit}</div>
      <article class="measure"><p class="subtle">${section(q.brief ? "B" : "A")} · ${t(`Question ${i + 1} of ${total}`, `第 ${i + 1} 題，共 ${total} 題`)}</p>
      <h2 data-mock-focus tabindex="-1">${local(q.content.scenario)}</h2>${contextFor(q)}
      <fieldset class="choices"><legend>${t("Choose one answer", "選擇一個答案")}</legend>${choices}</fieldset>
      <div class="actions">${button("previous", t("Previous", "上一題"), false, i === 0)}
      ${i + 1 === total ? button("submit", t("Review and submit", "確認交卷"), true) : button("next", t("Next", "下一題"), true)}</div></article>`;
  }

  function reviewItem(a, q, i) {
    const { choices, correct, explanation, feedback } = q.content;
    const selected = a.answers[i];
    const outcome = selected === null ? "unanswered" : correctAt(a, i) ? "correct" : "incorrect";
    const label = { unanswered: t("Unanswered", "未作答"), correct: t("Correct", "答對"), incorrect: t("Incorrect", "答錯") }[outcome];
    const choiceText = n => letter(n) + ". " + local(choices[n]);
    const lessonIds = q.brief ? q.brief.lessons || [] : [q.slug];
    const links = lessonIds.map(slug => `<a href="${escape(root)}/lessons/${encodeURIComponent(slug)}/index.html">${local(window.ATLAS[slug].title)}</a>`);
    return `<details class="item" data-question="${escape(q.id)}" data-outcome="${outcome}">
      <summary>${numbered(i)} · ${label} · ${local(q.content.scenario)}</summary>
      ${contextFor(q, true)}<p><strong>${t("Your answer", "你的答案")}</strong> · ${selected === null ? label : choiceText(selected)}</p>
      ${outcome === "incorrect" && feedback ? `<p>${local(feedback[selected])}</p>` : ""}
      <p><strong>${t("Correct answer", "正確答案")}</strong> · ${choiceText(correct)}</p>
      <p>${local(explanation || feedback[correct])}</p>
      ${links.length ? `<p>${t("Related reading", "相關課節")} · ${links.join(" · ")}</p>` : ""}</details>`;
  }

  function results(a) {
    const score = (items, offset) => items.filter((_, i) => correctAt(a, offset + i)).length;
    const b = questions.slice(sectionA.length);
    const scores = { A: score(sectionA, 0), B: score(b, sectionA.length) };
    return `<section class="measure"><h2 data-mock-focus tabindex="-1">${t("Exam results", "模擬試成績")}</h2>
      <p>${a.finished === "expired" ? t("Time expired. Your saved answers were submitted automatically.", "時間已到，系統已自動提交你儲存的答案。") :
        t("You submitted this attempt.", "你已交卷。")}</p>
      <div class="mock-scores"><div><span>${t("Total score", "總分")}</span><strong data-mock-score="total">${scores.A + scores.B} / ${total}</strong></div>
      <div><span>${section("A")}</span><strong data-mock-score="A">${scores.A} / ${sectionA.length}</strong></div>
      <div><span>${section("B")}</span><strong data-mock-score="B">${scores.B} / ${b.length}</strong></div></div>
      <p>${countsText(a)} · ${t(`${total - answered(a)} unanswered`, `${total - answered(a)} 題未作答`)}</p>
      <details class="item"><summary>${t("Retake this mock", "重新應考")}</summary>
      <p>${t("Starting a new attempt replaces this result and starts another 150-minute timer.", "開始新一輪作答將取代本次成績，並重新計時 150 分鐘。")}</p>
      ${button("restart", t("Start a new attempt", "開始新一輪作答"))}</details>
      <section id="mock-review"><h2>${t("Review your answers", "檢討答案")}</h2>
      <div class="filters"><label for="mock-filter">${t("Show questions", "顯示題目")}<select id="mock-filter">
      <option value="all">${t("All questions", "全部題目")}</option><option value="incorrect">${t("Incorrect", "答錯")}</option>
      <option value="unanswered">${t("Unanswered", "未作答")}</option></select></label></div>
      <p id="mock-filter-empty" hidden>${t("No questions match this selection.", "沒有符合篩選條件的題目。")}</p>
      ${[["A", sectionA, 0], ["B", b, sectionA.length]].map(([code, items, start]) =>
        `<section data-review-section><h3>${section(code)}</h3>${items.map((q, j) => reviewItem(a, q, start + j)).join("")}</section>`).join("")}</section></section>`;
  }

  function tick() {
    if (Date.now() >= attempt.deadline) { render("[data-mock-focus]"); return; }
    const timer = main.querySelector("[data-mock-timer]");
    if (timer) timer.textContent = remainingText(attempt.deadline);
  }

  function render(focus) {
    clearInterval(interval);
    refresh();
    const phase = !valid(attempt) ? "landing" : attempt.finished ? "results" : "active";
    if (phase !== "active" || main.dataset.attempt !== attempt.id) confirming = false;
    main.dataset.phase = phase;
    main.dataset.attempt = valid(attempt) ? attempt.id : "";
    main.dataset.cursor = phase === "active" ? attempt.cursor : "";
    main.innerHTML = phase === "landing" ? landing() : phase === "active" ? activeView(attempt) : results(attempt);
    if (store.unavailable && !document.getElementById("progress-notice")) {
      const notice = document.createElement("p");
      notice.className = "notice";
      notice.textContent = t("Browser storage is unavailable. Your answers may be lost when you leave this page.", "瀏覽器無法儲存資料。離開此頁後，你的答案可能會遺失。");
      main.append(notice);
    }
    if (phase === "active") interval = setInterval(tick, 1000);
    if (focus) (main.querySelector(focus) || main.querySelector("[data-mock-focus]"))?.focus();
  }

  main.addEventListener("click", event => {
    const control = event.target.closest("[data-mock-action]");
    if (!control) return;
    const action = control.dataset.mockAction;
    if (action === "start" || action === "restart") { start(); return; }
    if (action === "submit" || action === "cancel-submit") {
      confirming = action === "submit";
      render(confirming ? "[data-mock-confirm]" : "[data-mock-focus]");
      return;
    }
    if (action === "confirm-submit" && confirming) {
      edit(a => { a.finished = "submitted"; return true; }, "[data-mock-focus]");
    }
    if (action === "previous" || action === "next") {
      edit(a => {
        const next = a.cursor + (action === "next" ? 1 : -1);
        if (next < 0 || next >= total) return false;
        a.cursor = next;
        return true;
      }, "[data-mock-focus]");
    }
  });

  main.addEventListener("change", event => {
    const control = event.target;
    if (control.name === "mock-answer") {
      const selected = Number(control.value);
      edit(a => {
        if (!Number.isInteger(selected) || selected < 0 || selected >= questions[a.cursor].content.choices.length) return false;
        a.answers[a.cursor] = selected;
        return true;
      }, "input[name=mock-answer]:checked");
    } else if (control.id === "mock-jump") {
      edit(a => {
        const next = Number(control.value);
        if (!Number.isInteger(next) || next < 0 || next >= total) return false;
        a.cursor = next;
        return true;
      }, "[data-mock-focus]");
    } else if (control.id === "mock-filter") {
      let any = false;
      for (const group of main.querySelectorAll("[data-review-section]")) {
        for (const item of group.querySelectorAll("[data-outcome]")) {
          item.hidden = control.value !== "all" && item.dataset.outcome !== control.value;
        }
        group.hidden = !group.querySelector("[data-outcome]:not([hidden])");
        if (!group.hidden) any = true;
      }
      main.querySelector("#mock-filter-empty").hidden = any;
    }
  });

  window.addEventListener("storage", event => { if (event.key === progressKey) render(); });
  window.addEventListener("pageshow", event => { if (event.persisted) render(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && main.dataset.phase === "active") tick(); });
  render();
})();
