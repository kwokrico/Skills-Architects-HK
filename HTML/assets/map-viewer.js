(() => {
  "use strict";
  const dialog = document.getElementById("map-viewer");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const viewport = dialog.querySelector(".map-viewport");
  const image = dialog.querySelector("img");
  const sheet = dialog.querySelector(".map-sheet");
  const evidence = document.getElementById("map-evidence");
  const content = evidence.querySelector("[data-edge-content]");
  const percent = dialog.querySelector("output");
  const zoomIn = dialog.querySelector('[data-zoom="in"]');
  const zoomOut = dialog.querySelector('[data-zoom="out"]');
  let session;
  let zoom = 1;
  const pointers = new Map();
  let gesture;
  let inspection;
  let dragged = false;

  function imagePoint(at) {
    const rect = image.getBoundingClientRect();
    return { x: (at.x - rect.left) / rect.width, y: (at.y - rect.top) / rect.height };
  }

  function center() {
    const box = viewport.getBoundingClientRect();
    return { x: box.left + viewport.clientWidth / 2, y: box.top + viewport.clientHeight / 2 };
  }

  function resize(next = zoom, at, anchor) {
    if (!session?.width || !dialog.open) return;
    const box = viewport.getBoundingClientRect();
    at ??= center();
    anchor ??= imagePoint(at);
    zoom = Math.min(8, Math.max(1, next));
    const fit = Math.min(box.width / session.width, box.height / session.height);
    const scale = zoom * fit;
    // Give a short or narrow diagram room to follow the focal point on either axis.
    sheet.style.padding = zoom > 1 ? (box.height / 2) + "px " + (box.width / 2) + "px" : "0";
    image.style.width = Math.floor(session.width * scale) + "px";
    const sized = image.getBoundingClientRect();
    if (zoom === 1) {
      viewport.scrollTo(0, 0);
    } else {
      viewport.scrollBy(sized.left + sized.width * anchor.x - at.x,
                        sized.top + sized.height * anchor.y - at.y);
    }
    percent.value = Math.round(scale * 100) + "%";
    zoomOut.disabled = zoom === 1;
    zoomIn.disabled = zoom === 8;
    viewport.toggleAttribute("data-pannable", zoom > 1);
  }

  function inspect(link) {
    const template = link.hasAttribute("data-map-node")
      ? document.getElementById(link.dataset.mapNode)
      : document.getElementById(link.dataset.mapEdge).querySelector("template");
    inspection = { link, x: scrollX, y: scrollY };
    if (dialog.open) {
      inspection.view = {
        left: viewport.scrollLeft, top: viewport.scrollTop, center: imagePoint(center()),
        box: viewport.getBoundingClientRect(), width: image.getBoundingClientRect().width
      };
    }
    content.replaceChildren(template.content.cloneNode(true));
    evidence.showModal();
  }
  evidence.addEventListener("close", () => {
    if (!inspection) return;
    const {link, x, y, view} = inspection;
    inspection = null;
    link.focus({preventScroll: true});
    if (view && dialog.open) {
      const box = viewport.getBoundingClientRect();
      if (box.width === view.box.width && box.height === view.box.height) {
        viewport.scrollTo(view.left, view.top);
      } else {
        const fit = Math.min(box.width / session.width, box.height / session.height);
        resize(view.width / session.width / fit, center(), view.center);
      }
    }
    window.scrollTo({left: x, top: y, behavior: "instant"});
  });

  document.addEventListener("click", event => {
    const link = event.target.closest(".map-targets a, a[data-view-map]");
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!link.hasAttribute("data-view-map")) {
      if (!(viewport.contains(link) && dragged && event.detail)) inspect(link);
      return;
    }
    if (session) return;
    const preview = link.closest("figure").querySelector("img");
    session = { link, x: scrollX, y: scrollY, width: preview.naturalWidth, height: preview.naturalHeight };
    zoom = 1;
    dialog.querySelector("h2").textContent = preview.alt;
    image.src = link.href;
    image.alt = preview.alt;
    image.after(preview.closest(".map-picture").querySelector(".map-targets").cloneNode(true));
    dialog.showModal();
    resize(1);
    // The viewport-sized dialog also works in browsers that decline native fullscreen.
    if (!document.fullscreenElement && document.fullscreenEnabled) {
      session.fullscreenRequest = document.documentElement.requestFullscreen().catch(() => {});
    }
  });
  image.addEventListener("load", () => {
    if (session && dialog.open) {
      session.width = image.naturalWidth;
      session.height = image.naturalHeight;
      resize();
    }
  });

  function changeZoom(action) {
    resize(action === "fit" ? 1 : zoom * (action === "in" ? 1.5 : 1 / 1.5));
  }
  dialog.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button?.hasAttribute("data-close")) dialog.close();
    else if (button?.dataset.zoom) changeZoom(button.dataset.zoom);
  });
  dialog.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const action = { "+": "in", "=": "in", "-": "out", "0": "fit" }[event.key];
    if (action) {
      event.preventDefault();
      changeZoom(action);
    }
  });
  viewport.addEventListener("wheel", event => {
    if (!dialog.open || !event.deltaY) return;
    event.preventDefault();
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
      event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? viewport.clientHeight : 1;
    resize(zoom * Math.exp(-event.deltaY * unit / 400), {x: event.clientX, y: event.clientY});
  }, {passive: false});

  function measurePinch(first, second) {
    return {
      midpoint: {x: (first.x + second.x) / 2, y: (first.y + second.y) / 2},
      distance: Math.hypot(second.x - first.x, second.y - first.y)
    };
  }

  function startGesture() {
    const [first, second] = pointers.values();
    gesture = null;
    if (second) {
      const {midpoint, distance} = measurePinch(first, second);
      gesture = {distance: Math.max(distance, 1), zoom, anchor: imagePoint(midpoint)};
    } else if (first) {
      gesture = {start: first, left: viewport.scrollLeft, top: viewport.scrollTop};
    }
  }

  viewport.addEventListener("pointerdown", event => {
    if (!session?.width || event.button || pointers.size >= 2) return;
    dragged = pointers.size > 0;
    pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});
    const target = event.target.closest(".map-targets a") || viewport;
    target.setPointerCapture(event.pointerId);
    startGesture();
  });
  viewport.addEventListener("pointermove", event => {
    if (!pointers.has(event.pointerId)) return;
    const point = {x: event.clientX, y: event.clientY};
    pointers.set(event.pointerId, point);
    if (pointers.size === 2) {
      const {midpoint, distance} = measurePinch(...pointers.values());
      resize(gesture.zoom * distance / gesture.distance, midpoint, gesture.anchor);
    } else {
      if (Math.hypot(point.x - gesture.start.x, point.y - gesture.start.y) > 5) dragged = true;
      if (zoom > 1) viewport.scrollTo(gesture.left + gesture.start.x - point.x, gesture.top + gesture.start.y - point.y);
    }
  });
  function endPointer(event) {
    if (pointers.delete(event.pointerId)) startGesture();
  }
  viewport.addEventListener("pointerup", endPointer);
  viewport.addEventListener("pointercancel", endPointer);
  viewport.addEventListener("lostpointercapture", endPointer);
  viewport.addEventListener("dragstart", event => event.preventDefault());
  new ResizeObserver(() => resize()).observe(viewport);
  document.addEventListener("fullscreenchange", () => {
    if (session?.fullscreenRequest && !document.fullscreenElement && dialog.open && !inspection) dialog.close();
  });
  dialog.addEventListener("close", async () => {
    const origin = session;
    if (!origin) return;
    if (origin.fullscreenRequest) {
      await origin.fullscreenRequest;
      if (document.fullscreenElement === document.documentElement) {
        await document.exitFullscreen().catch(() => {});
      }
    }
    pointers.clear();
    gesture = null;
    image.parentElement.querySelector(".map-targets")?.remove();
    origin.link.focus({ preventScroll: true });
    window.scrollTo({left: origin.x, top: origin.y, behavior: "instant"});
    session = null;
  });
})();
