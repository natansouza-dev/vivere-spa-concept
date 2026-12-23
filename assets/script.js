(() => {
  "use strict";
  const KEY = "vivere:selection";
  const WHATSAPP = "5567992441397";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const english = document.documentElement.lang.startsWith("en");
  const locale = english ? "en-US" : "pt-BR";
  // Every text the script writes. The rest of the copy comes ready in the page.
  const copy = english ? {
    from: "from ", since: "from ", seeAll: "See all", goOn: "Continue",
    count: (n) => (n === 1 ? "1 service" : `${n} services`),
    add: "Add a service", addMore: "Add another service", remove: "Remove",
    openMenu: "Open menu", closeMenu: "Close menu",
    openUntil: (h) => `Open now, until ${h}`, closed: "Closed now",
    chooseDay: "Choose a day",
    want: (title) => `Hello! I saw "${title}" in the catalog on your website and I would like something similar. Can you help me?`,
    hello: (name) => `Hello! My name is ${name} and I would like to book an appointment at Vivere.`,
    services: "Services", total: "Total", day: "Day", period: "Time of day", note: "Message",
    periods: { any: "Any time", morning: "Morning", afternoon: "Afternoon" },
  } : {
    from: "a partir de ", since: "desde ", seeAll: "Ver todos", goOn: "Continuar",
    count: (n) => (n === 1 ? "1 serviço" : `${n} serviços`),
    add: "Adicionar um serviço", addMore: "Adicionar outro serviço", remove: "Tirar",
    openMenu: "Abrir menu", closeMenu: "Fechar menu",
    openUntil: (h) => `Aberto agora, até ${h}`, closed: "Fechado agora",
    chooseDay: "Escolher dia",
    want: (title) => `Olá! Vi no catálogo do site o trabalho "${title}" e quero um parecido. Pode me ajudar?`,
    hello: (name) => `Olá! Meu nome é ${name} e gostaria de agendar um horário na Vivere.`,
    services: "Serviços", total: "Total", day: "Dia", period: "Período", note: "Mensagem",
    periods: { any: "Qualquer horário", morning: "Manhã", afternoon: "Tarde" },
  };
  const money = (v) => `R$\u00a0${v.toLocaleString(locale)}`;

  /* Selection: kept in localStorage so it survives navigation between pages. */
  let memory = [];
  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(saved) ? saved : [];
    } catch { return memory; }
  };
  const save = (list) => {
    memory = list;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode */ }
    render();
  };
  const total = (list) => {
    const sum = list.reduce((t, s) => t + s.price, 0);
    return `${list.some((s) => s.from) ? copy.from : ""}${money(sum)}`;
  };
  // Selections store the name in the language they were made in. The booking page carries all
  // names in its own language: { id: [name, area] }.
  const names = JSON.parse($("#service-names")?.textContent ?? "{}");
  const nameOf = (s) => names[s.id]?.[0] ?? s.name;
  // The chosen services as lines of a WhatsApp message. An id is "area:Portuguese name", so
  // requests in English also carry the name the staff knows.
  const orderLines = (list) => {
    if (!list.length) return [];
    const label = (s) => {
      const portuguese = s.id?.slice(s.id.indexOf(":") + 1) ?? s.name;
      return nameOf(s) === portuguese ? portuguese : `${nameOf(s)} / ${portuguese}`;
    };
    return ["", `${copy.services}:`, ...list.map((s) => `- ${names[s.id]?.[1] ?? s.area}: ${label(s)} (${s.from ? copy.from : ""}${money(s.price)})`), `${copy.total}: ${total(list)}`];
  };
  let refreshViewer = () => {};

  function render() {
    const list = load();
    $$("[data-id]").forEach((b) => b.setAttribute("aria-pressed", list.some((s) => s.id === b.dataset.id)));
    // The page mirror glows a little brighter with each service chosen here.
    const here = $$(".svc[aria-pressed=true]").length;
    document.body.style.setProperty("--lit", Math.min(here, 5));
    const tray = $(".tray");
    if (tray) {
      tray.hidden = !list.length;
      $("[data-tray-text]").textContent = `${copy.count(list.length)}, ${total(list)}`;
      document.body.classList.toggle("has-tray", !!list.length);
    }
    refreshViewer(list);
    const chosen = $("[data-chosen]");
    if (chosen) {
      $("[data-add]").textContent = list.length ? copy.addMore : copy.add;
      $("[data-empty]").hidden = !!list.length;
      chosen.replaceChildren(...list.map((s) => {
        const li = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = nameOf(s);
        const price = document.createElement("span");
        price.textContent = `${s.from ? copy.from : ""}${money(s.price)}`;
        const rm = document.createElement("button");
        rm.type = "button";
        rm.textContent = copy.remove;
        rm.setAttribute("aria-label", `${copy.remove} ${nameOf(s)}`);
        rm.addEventListener("click", () => save(load().filter((x) => x.id !== s.id)));
        li.append(name, price, rm);
        return li;
      }));
      if (list.length) {
        const li = document.createElement("li");
        li.className = "sum";
        li.textContent = `${copy.total}: ${total(list)}`;
        chosen.append(li);
      }
    }
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-id]");
    if (!b) return;
    const { id, name, area, price } = b.dataset;
    const list = load();
    save(list.some((s) => s.id === id)
      ? list.filter((s) => s.id !== id)
      : [...list, { id, name, area, price: Number(price), from: "from" in b.dataset }]);
  });
  // Restore state when the browser brings the page back from its cache.
  addEventListener("pageshow", render);

  /* Language switch: keep the visitor at the same part of the page. */
  $$("[data-lang-switch]").forEach((a) => a.addEventListener("click", () => { a.hash = location.hash; }));

  /* Mobile menu */
  const burger = $(".burger");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? copy.closeMenu : copy.openMenu);
  };
  burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); burger.focus(); }
  });
  matchMedia("(min-width: 1340px)").addEventListener("change", () => setMenu(false));

  /* Mirrors switch on when they enter the screen. */
  const mirrors = $$(".mirror");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("on"); io.unobserve(en.target); }
    }), { threshold: 0.2 });
    mirrors.forEach((m) => { m.classList.add("off"); io.observe(m); });
  }

  /* Service panels: hover or keyboard focus opens one at a time. */
  const panels = $$(".panels > li");
  panels.forEach((li) => {
    const open = () => panels.forEach((x) => x.classList.toggle("open", x === li));
    li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") open(); });
    li.addEventListener("focusin", open);
  });

  /* Hero light follows the pointer. */
  const hero = $(".hero");
  if (hero && matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
    let frame = 0;
    hero.addEventListener("pointermove", (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    });
  }

  /* Clips. Some Android browsers (Xiaomi, UC, QQ and others) hand every video to their own
     player, which ignores the page layout. Only browsers known to behave get the clip;
     everyone else keeps the photo. */
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ua = navigator.userAgent;
  const playsInline = !/Android/i.test(ua)
    || /(SamsungBrowser|Firefox|EdgA|OPR)\/[\d.]+/.test(ua)
    || (/Chrome\/[\d.]+ (Mobile )?Safari\/[\d.]+$/.test(ua) && !/Version\/|; wv\)|Xiaomi|Miui/i.test(ua));
  const clipsAllowed = playsInline && !calm && !navigator.connection?.saveData;
  if (clipsAllowed && "IntersectionObserver" in window) {
    const near = new IntersectionObserver((entries) => entries.forEach(({ target: box, isIntersecting }) => {
      let v = $("video", box);
      if (!isIntersecting) { v?.pause(); return; }
      if (!v) {
        v = document.createElement("video");
        Object.assign(v, { muted: true, loop: true, playsInline: true, src: box.dataset.clip });
        v.setAttribute("muted", "");
        v.setAttribute("aria-hidden", "true");
        v.addEventListener("playing", () => v.classList.add("ready"), { once: true });
        box.append(v);
      }
      v.play().catch(() => { /* autoplay blocked: the photo stays */ });
    }), { threshold: 0.15 });
    const start = () => $$("[data-clip]").forEach((box) => near.observe(box));
    // Text and photos first: clips wait until the page has finished loading.
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
  }

  /* Opening hours, always in the spa's own time zone */
  const hours = JSON.parse(document.body.dataset.hours);
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Campo_Grande", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const today = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const clock = `${parts.hour}:${parts.minute}`;
  const slot = hours[today];
  const isOpen = !!slot && clock >= slot[0] && clock < slot[1];
  const closing = slot && (english
    ? new Intl.DateTimeFormat("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" }).format(new Date(`2000-01-01T${slot[1]}Z`)).replace(":00", "").toLowerCase()
    : slot[1]);
  $$("[data-status]").forEach((el) => {
    el.hidden = false;
    el.classList.toggle("is-open", isOpen);
    el.textContent = isOpen ? copy.openUntil(closing) : copy.closed;
  });
  $$(`[data-day="${today}"]`).forEach((el) => el.classList.add("today"));

  /* Before and after */
  $$(".ba input").forEach((r) => r.addEventListener("input", () => r.parentElement.style.setProperty("--x", `${r.value}%`)));

  /* Catalog filter */
  const filters = $$("[data-filter]");
  const grid = $(".cat-grid");
  const looks = $$(".look");
  const narrow = matchMedia("(max-width: 820px)");
  const ratio = (l) => {
    const m = $("img", l);
    return m.getAttribute("height") / m.getAttribute("width");
  };
  // Fill the shortest column first, then CSS stretches the tiles so every column ends on the same line.
  const layout = () => {
    const visible = looks.filter((l) => !l.hidden);
    const playing = $$("video", grid).filter((v) => !v.paused);
    const arrange = (count) => {
      const columns = Array.from({ length: Math.min(count, visible.length) }, () => ({ items: [], height: 0 }));
      visible.forEach((l) => {
        const shortest = columns.reduce((a, b) => (b.height < a.height - 0.01 ? b : a));
        shortest.items.push(l);
        shortest.height += ratio(l);
      });
      const heights = columns.map((c) => c.height);
      return { columns, stretch: Math.max(...heights) / Math.min(...heights) };
    };
    // On wide screens, use three or five columns when four would crop the photos too much.
    const options = (narrow.matches ? [2] : [4, 3, 5]).map(arrange);
    const best = options.find((o) => o.stretch < 1.25) ?? options.reduce((a, b) => (b.stretch < a.stretch ? b : a));
    // When the columns are still far apart, meet halfway: long ones shrink, short ones grow.
    const mean = best.columns.reduce((t, c) => t + c.height, 0) / best.columns.length;
    best.columns.forEach((c) => c.items.forEach((l) => {
      l.style.setProperty("--r", ratio(l) * (best.stretch < 1.25 ? 1 : mean / c.height));
    }));
    grid.classList.add("is-aligned");
    grid.replaceChildren(...best.columns.map((c) => {
      const el = document.createElement("div");
      el.append(...c.items);
      return el;
    }));
    playing.forEach((v) => { if (v.isConnected) v.play().catch(() => {}); });
  };
  const applyFilter = (id) => {
    filters.forEach((f) => f.setAttribute("aria-pressed", f.dataset.filter === id));
    looks.forEach((l) => { l.hidden = id !== "todos" && l.dataset.area !== id; });
    layout();
  };
  if (filters.length) {
    const fromHash = () => {
      const id = location.hash.slice(1);
      applyFilter(filters.some((f) => f.dataset.filter === id) ? id : "todos");
    };
    filters.forEach((f) => f.addEventListener("click", () => {
      history.replaceState(null, "", f.dataset.filter === "todos" ? location.pathname : `#${f.dataset.filter}`);
      applyFilter(f.dataset.filter);
    }));
    addEventListener("hashchange", fromHash);
    narrow.addEventListener("change", layout);
    fromHash();
  }

  /* Lightbox */
  const box = $(".lightbox");
  if (box) {
    let current = null;
    const show = (look) => {
      current = look;
      const { full, title, ratio, note, services } = look.dataset;
      box.style.setProperty("--ratio", ratio);
      const video = clipsAllowed && look.dataset.video;
      const media = document.createElement(video ? "video" : "img");
      if (video) Object.assign(media, { src: video, poster: full, muted: true, loop: true, playsInline: true, autoplay: true });
      else Object.assign(media, { src: full, alt: title });
      // The thumbnail is already loaded, so it stands in until the large photo arrives.
      const thumb = $("img", look)?.currentSrc;
      $("[data-stage]").style.backgroundImage = thumb ? `url("${thumb}")` : "";
      $("[data-stage]").replaceChildren(media);
      $("[data-lb-title]").textContent = title;
      $("[data-lb-note]").textContent = note;
      $("[data-lb-services]").replaceChildren(...JSON.parse(services).map(({ id, name, area: group, price, from }) => {
        const button = document.createElement("button");
        button.type = "button";
        Object.assign(button.dataset, { id, name, area: group, price }, from && { from: "" });
        button.append(...["", name, `${from ? copy.since : ""}${money(price)}`].map((text) => Object.assign(document.createElement("span"), { textContent: text })));
        button.firstChild.className = "tick";
        const row = document.createElement("li");
        row.append(button);
        return row;
      }));
      box.scrollTop = 0;
      render();
    };
    // Services tapped here join the order, so both ways out of the viewer must include them.
    refreshViewer = (list) => {
      if (!current) return;
      const { title, area } = current.dataset;
      $("[data-lb-ask]").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent([copy.want(title), ...orderLines(list)].join("\n"))}`;
      const link = $("[data-lb-prices]");
      link.href = list.length ? "agendar.html" : `${area}.html`;
      link.textContent = list.length ? `${copy.goOn} (${list.length})` : copy.seeAll;
    };
    const step = (n) => {
      const list = looks.filter((l) => !l.hidden);
      show(list[(list.indexOf(current) + n + list.length) % list.length]);
    };
    looks.forEach((l) => l.addEventListener("click", () => { show(l); box.showModal(); }));
    $("[data-prev]").addEventListener("click", () => step(-1));
    $("[data-next]").addEventListener("click", () => step(1));
    $("[data-close]").addEventListener("click", () => box.close());
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    box.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    box.addEventListener("close", () => { $("[data-stage]").replaceChildren(); current?.focus(); });
  }

  /* Booking form */
  const form = $("#booking");
  if (form) {
    const err = $("#name-err");
    form.elements.name.setAttribute("aria-describedby", "name-err");
    form.elements.name.addEventListener("input", () => { err.hidden = true; });
    // One column: services, then details, then the send button. The nodes really move,
    // so keyboard and screen reader order always match what is on the screen.
    const oneColumn = matchMedia("(max-width: 1040px)");
    const [fields, services, send] = ["[data-fields]", "[data-services]", "[data-send]"].map((s) => $(s));
    const order = $(".order");
    const place = () => {
      if (oneColumn.matches) { fields.before(services); fields.after(send); } else order.append(services, send);
    };
    place();
    oneColumn.addEventListener("change", place);

    // Keep what was typed while the visitor goes to another page to add a service.
    const DRAFT = "vivere:draft";
    try {
      Object.entries(JSON.parse(sessionStorage.getItem(DRAFT)) ?? {}).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; });
    } catch { /* no draft */ }
    const keepDraft = () => {
      try { sessionStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(new FormData(form)))); } catch { /* private mode */ }
    };
    form.addEventListener("input", keepDraft);
    const picker = $(".picker");
    $("[data-add]").addEventListener("click", () => picker.showModal());
    $("[data-picker-close]").addEventListener("click", () => picker.close());
    picker.addEventListener("click", (e) => { if (e.target === picker) picker.close(); });

    /* Calendar. Dates are ISO strings read at noon UTC, so no time zone can shift the day. */
    const cal = $(".cal");
    const dayInput = form.elements.day;
    const dayButton = $("[data-day-open]");
    const grid = $("[data-cal-days]");
    const DAY = 864e5;
    const at = (iso) => new Date(`${iso}T12:00:00Z`);
    const iso = (d) => d.toISOString().slice(0, 10);
    const say = (d, options) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(d);
    const todayIso = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Campo_Grande" }).format(new Date());
    // The first day on offer is today, or tomorrow once the spa has closed.
    const firstIso = slot && clock >= slot[1] ? iso(new Date(+at(todayIso) + DAY)) : todayIso;
    const lastIso = iso(new Date(+at(todayIso) + 365 * DAY));
    const canPick = (v) => /^\d{4}-\d\d-\d\d$/.test(v) && v >= firstIso && v <= lastIso && !!hours[at(v).getUTCDay()];
    let month = "";

    const setDay = (v) => {
      dayInput.value = v;
      const label = v ? say(at(v), { weekday: "long", day: "numeric", month: "long" }) : copy.chooseDay;
      $("#day-value").textContent = label[0].toUpperCase() + label.slice(1);
      dayButton.classList.toggle("has-date", !!v);
      keepDraft();
    };
    const draw = (m) => {
      month = m;
      const first = at(`${m}-01`);
      const name = say(first, { month: "long" });
      $("[data-cal-title]").textContent = `${name[0].toUpperCase()}${name.slice(1)} ${m.slice(0, 4)}`;
      $("[data-cal-prev]").disabled = m <= firstIso.slice(0, 7);
      $("[data-cal-next]").disabled = m >= lastIso.slice(0, 7);
      const days = [];
      for (let d = first; iso(d).startsWith(m); d = new Date(+d + DAY)) {
        const v = iso(d);
        const b = document.createElement("button");
        Object.assign(b, { type: "button", textContent: d.getUTCDate(), disabled: !canPick(v) });
        b.dataset.date = v;
        b.setAttribute("aria-label", say(d, { weekday: "long", day: "numeric", month: "long" }));
        if (v === todayIso) b.setAttribute("aria-current", "date");
        if (v === dayInput.value) b.setAttribute("aria-pressed", "true");
        days.push(b);
      }
      days[0].style.gridColumnStart = first.getUTCDay() + 1;
      grid.replaceChildren(...days);
    };
    const shift = (n) => {
      const d = at(`${month}-01`);
      d.setUTCMonth(d.getUTCMonth() + n);
      draw(iso(d).slice(0, 7));
    };
    // On wide screens the calendar opens next to its field; on phones the CSS centers it.
    const anchor = () => {
      const f = dayButton.getBoundingClientRect();
      const fit = (v, size, max) => `${Math.max(12, Math.min(v, max - size - 12))}px`;
      cal.style.setProperty("--x", fit(f.left, cal.offsetWidth, innerWidth));
      cal.style.setProperty("--y", fit(f.bottom + 10, cal.offsetHeight, innerHeight));
    };
    dayButton.addEventListener("click", () => {
      draw((dayInput.value || firstIso).slice(0, 7));
      cal.showModal();
      anchor();
      ($("[aria-pressed]", grid) ?? $("button:enabled", grid) ?? $("[data-cal-next]")).focus();
    });
    addEventListener("resize", () => { if (cal.open) anchor(); });
    addEventListener("scroll", () => { if (cal.open) anchor(); }, { passive: true });
    $("[data-cal-prev]").addEventListener("click", () => shift(-1));
    $("[data-cal-next]").addEventListener("click", () => shift(1));
    $("[data-cal-close]").addEventListener("click", () => cal.close());
    $("[data-cal-clear]").addEventListener("click", () => { setDay(""); cal.close(); });
    cal.addEventListener("click", (e) => { if (e.target === cal) cal.close(); });
    cal.addEventListener("close", () => dayButton.focus());
    grid.addEventListener("click", (e) => {
      const b = e.target.closest("[data-date]");
      if (b) { setDay(b.dataset.date); cal.close(); }
    });
    grid.addEventListener("keydown", (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!by || !e.target.dataset.date) return;
      e.preventDefault();
      let d = +at(e.target.dataset.date) + by * DAY;
      while (iso(new Date(d)) >= firstIso && iso(new Date(d)) <= lastIso && !canPick(iso(new Date(d)))) d += by * DAY;
      const v = iso(new Date(d));
      if (!canPick(v)) return;
      if (!v.startsWith(month)) draw(v.slice(0, 7));
      $(`[data-date="${v}"]`, grid).focus();
    });
    // A saved day may have passed since the visitor chose it.
    setDay(canPick(dayInput.value) ? dayInput.value : "");
    // A request with no service and no message says nothing useful, so ask before sending it.
    const confirm = $(".confirm");
    let sendAnyway = false;
    $("[data-confirm-choose]").addEventListener("click", () => { confirm.close(); picker.showModal(); });
    $("[data-confirm-send]").addEventListener("click", () => {
      confirm.close();
      sendAnyway = true;
      form.requestSubmit();
    });
    confirm.addEventListener("click", (e) => { if (e.target === confirm) confirm.close(); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      if (!f.name.trim()) { err.hidden = false; form.elements.name.focus(); return; }
      const list = load();
      if (!list.length && !f.note.trim() && !sendAnyway) { confirm.showModal(); return; }
      sendAnyway = false;
      const lines = [copy.hello(f.name.trim())];
      lines.push(...orderLines(list), "");
      if (f.day) {
        const date = f.day.split("-").reverse().join("/");
        // Day and month swap places in English, so the day is also written out.
        lines.push(`${copy.day}: ${english ? `${$("#day-value").textContent} (${date})` : date}`);
      }
      lines.push(`${copy.period}: ${copy.periods[f.period]}`);
      if (f.note.trim()) lines.push(`${copy.note}: ${f.note.trim()}`);
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    });
  }
  render();
  form?.removeAttribute("data-pending");
})();
