(() => {
  "use strict";
  const {route, lang, root} = document.body.dataset;
  const t = (en, zh) => lang === "zh" ? zh : en;
  const storeKey = "hk-atlas-language";
  const other = document.querySelector(".lang");
  const menu = document.querySelector(".menu-b");
  const rootURL = new URL(root + "/", location.href);
  const params = new URLSearchParams(location.search);
  document.querySelector("[data-reload-practice]")?.addEventListener("click", event => {
    event.preventDefault();
    location.reload();
  });
  if (route.startsWith("sources/") && ["stages","documents","handover"].includes(params.get("view")) &&
      /^[0-7]$/.test(params.get("item") || "")) {
    const back = document.createElement("a");
    back.href = new URL("explore/"+params.get("view")+"/index.html#item-"+params.get("item"),rootURL);
    back.textContent=t("← Return to diagram selection","← 返回圖解選項");
    document.getElementById("main").prepend(back);
  }
  function readTemp(key) {
    try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
  }
  function writeTemp(key, data) {
    try { sessionStorage.setItem(key, JSON.stringify(data)); } catch { /* Reading remains available. */ }
  }
  function setState(extra) {
    try { history.replaceState({...history.state, ...extra}, ""); } catch { /* Direct file view. */ }
  }
  try {
    if (!route && lang === "en" && localStorage.getItem(storeKey) === "zh" &&
        !document.referrer && !params.has("language") && !history.state?.explicitLanguage) {
      location.replace(other.href + location.search + location.hash);
      return;
    }
  } catch { /* Private browsing may disable storage. */ }
  menu.addEventListener("click", () => {
    const open = document.getElementById("nav").classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });
  function routeOf(link) {
    const url = new URL(link.getAttribute("href"), link.baseURI);
    if (url.protocol !== rootURL.protocol || url.host !== rootURL.host || !url.pathname.startsWith(rootURL.pathname)) return null;
    return url.pathname.slice(rootURL.pathname.length).replace(/(?:^|\/)index\.html$/, "");
  }
  const ctxKey = "hk-atlas-route";
  if (/^(topics|papers|groups|search)(\/|$)/.test(route)) {
    document.querySelectorAll("a.row").forEach((link,index)=>{
      if (routeOf(link)?.startsWith("lessons/")) link.id = "lesson-link-"+index;
    });
  }
  let origin = history.state?.atlasOrigin;
  const incoming = readTemp(ctxKey);
  if (!origin && incoming?.target === route) {
    origin = incoming.origin;
    setState({atlasOrigin:origin});
    writeTemp(ctxKey, null);
  }
  if (route.startsWith("lessons/") && origin && /^(topics|papers|groups|search)(\/|$)/.test(origin.route)) {
    const from = document.createElement("a");
    from.href = new URL((origin.route ? origin.route + "/" : "") + "index.html" + (origin.search || "") +
      (origin.link ? "#"+origin.link : ""), rootURL);
    from.textContent = t("← Back to ", "← 返回") + (origin.route === "papers/interview" ?
      t("Professional Interview", "專業面試") : origin.route.startsWith("papers/") ?
      t("Paper ", "試卷 ") + origin.route.split("/")[1] :
      origin.route === "search" ? t("search results","搜尋結果") : t("topic","主題"));
    document.querySelector(".crumb")?.prepend(from);
  }
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || link === other || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = routeOf(link);
    if (target?.startsWith("lessons/") && /^(topics|papers|groups|search)(\/|$)/.test(route)) {
      writeTemp(ctxKey, {target, origin:{route, search:location.search,link:link.id}});
    }
  });
  other.addEventListener("click", () => {
    const to = new URL(other.href);
    to.search = location.search;
    to.hash = location.hash;
    if (!route) to.searchParams.set("language", lang === "zh" ? "en" : "zh");
    if (origin) writeTemp(ctxKey, {target:route, origin});
    writeTemp("hk-atlas-switch", {route, lang:lang === "zh" ? "en" : "zh", y:scrollY,
      details:[...document.querySelectorAll("details[open][id]")].map(el => el.id),
      source:activeTrigger?.dataset.source, disclosure:activeTrigger?.closest("details")?.id});
    other.href = to;
    try {localStorage.setItem(storeKey, lang === "zh" ? "en" : "zh");} catch {}
  });
  if (route === "search") {
    const query = document.querySelector("input[name=q]");
    const selects = [...document.querySelectorAll(".filters select")];
    const rows = [...document.querySelectorAll(".result")];
    query.value = params.get("q") || "";
    selects.forEach(el => {el.value = params.get(el.name) || "";});
    const norm = text => text.normalize("NFKC").toLowerCase().trim();
    const filter = () => {
      const words = norm(query.value).split(/\s+/).filter(Boolean);
      const [topic,paper,coverage] = selects.map(el => el.value);
      let count = 0;
      for (const row of rows) {
        const d = row.dataset;
        row.hidden = !(words.every(w => norm(d.name).includes(w)) && (!topic || d.topic===topic) &&
          (!paper || d.papers.split(",").includes(paper)) && (!coverage || d.coverage===coverage));
        if (!row.hidden) count++;
      }
      for (const group of document.querySelectorAll(".results")) group.hidden = !group.querySelector(".result:not([hidden])");
      document.getElementById("result-count").textContent = count ? t(count+" results",count+" 個結果") :
        t("No matches. Clear the filters or try another search.","沒有相符結果。請清除篩選或使用其他關鍵字。");
      const url = new URL(location.href);
      for (const el of [query,...selects]) {
        if (el.value) url.searchParams.set(el.name,el.value); else url.searchParams.delete(el.name);
      }
      if (url.href!==location.href) try {history.replaceState(history.state,"",url);} catch {}
    };
    query.form.addEventListener("submit", e => {e.preventDefault();filter();});
    query.addEventListener("input",filter);
    selects.forEach(el => el.addEventListener("change",filter));
    document.getElementById("clear").addEventListener("click",() => {
      for (const el of [query,...selects]) el.value="";
      filter();query.focus();
    });
    filter();
  }
  let activeTrigger = null;
  function closePanel(focus) {
    document.getElementById("source-panel")?.remove();
    document.querySelector(".has-source")?.classList.remove("has-source");
    if (activeTrigger) {
      activeTrigger.setAttribute("aria-expanded","false");
      activeTrigger.removeAttribute("aria-controls");
      if (focus) activeTrigger.focus();
    }
    activeTrigger=null;
  }
  function element(tag, text) {
    const el = document.createElement(tag);
    el.textContent=text;
    return el;
  }
  function inspect(trigger) {
    if (!window.ATLAS) {
      location.assign(new URL("sources/" + encodeURIComponent(trigger.dataset.source) + "/index.html", rootURL));
      return;
    }
    const record = window.ATLAS[trigger.dataset.source];
    if (!record) return;
    if (activeTrigger === trigger) return closePanel(true);
    closePanel(false);
    activeTrigger=trigger;
    trigger.setAttribute("aria-expanded","true");
    trigger.setAttribute("aria-controls","source-panel");
    const panel=document.createElement("aside");
    panel.id="source-panel"; panel.className="panel";panel.setAttribute("aria-labelledby","source-title");
    const heading=element("h2",t("Source details","來源詳情"));
    heading.id="source-title";heading.tabIndex=-1;panel.append(heading);
    const sources = trigger.hasAttribute("data-handover") ? [...record.extraSources,record] : [record,...record.extraSources];
    for (const src of sources) {
      panel.append(element("small",t("HK Architect suite · study summary","香港建築師知識庫 · 研讀摘要")),
        element("h3",src.sourceTitle[lang]),element("p",src.sourceLocator[lang]));
      if (src.officialUrl) {
        const link=element("a",(src.publication?.[lang] || t("Official publication","官方刊物"))+" ↗");
        link.href=src.officialUrl;link.target="_blank";link.rel="noopener";panel.append(link);
      }
      if (src.purposeUrl) {
        const paragraph=element("p","");
        const link=element("a",t("Government explanation of the scheme’s purpose ↗","政府對制度目的的說明 ↗"));
        link.href=src.purposeUrl;link.target="_blank";link.rel="noopener";paragraph.append(link);panel.append(paragraph);
      }
    }
    const btn=element("button",t("Close source","關閉來源"));
    const actions=element("div","");actions.className="actions";actions.append(btn);panel.append(actions);
    btn.addEventListener("click",()=>closePanel(true));
    const grid=trigger.closest(".read-grid");
    if (grid && matchMedia("(min-width:901px)").matches) {grid.classList.add("has-source");grid.append(panel);}
    else trigger.insertAdjacentElement("afterend",panel);
    heading.focus();
  }
  document.addEventListener("click",e=>{
    const trigger=e.target.closest("[data-source]");
    if (trigger) inspect(trigger);
    else if (activeTrigger && !activeTrigger.isConnected) closePanel(false);
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape" && activeTrigger) closePanel(true);});
  function showItem() {
    const item=document.getElementById(location.hash.slice(1));
    if (item?.matches(".statutory-edges li")) {
      const list = item.closest("details");
      if (list) list.open = true;
    }
    if(item?.matches("details")) {
      item.open=true;
      document.querySelectorAll(".diagram a").forEach(a=>{
        if(a.hash===location.hash) a.setAttribute("aria-current","true");
        else a.removeAttribute("aria-current");
      });
    }
  }
  window.addEventListener("hashchange",showItem);showItem();
  if (/^#lesson-link-\d+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.focus();
  const switched=readTemp("hk-atlas-switch");
  if(switched?.route===route && switched.lang===lang) {
    writeTemp("hk-atlas-switch",null);setState({explicitLanguage:true});
    for(const id of switched.details || []) {
      const el=document.getElementById(id);if(el?.matches("details")) el.open=true;
    }
    const scope=document.getElementById(switched.disclosure || "") || document;
    const source=[...scope.querySelectorAll("[data-source]")].find(el=>el.dataset.source===switched.source);
    if(source) inspect(source);
    else requestAnimationFrame(()=>scrollTo(0,switched.y || 0));
  }
})();
