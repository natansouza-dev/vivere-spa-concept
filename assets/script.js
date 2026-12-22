(() => {
  "use strict";
  const KEY = "vivere:selection";
  const WHATSAPP = "5567992441397";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = (v) => `R$\u00a0${v.toLocaleString("pt-BR")}`;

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
    return `${list.some((s) => s.from) ? "a partir de " : ""}${money(sum)}`;
  };
  const count = (n) => (n === 1 ? "1 serviço" : `${n} serviços`);

  function render() {
    const list = load();
    $$(".svc").forEach((b) => b.setAttribute("aria-pressed", list.some((s) => s.id === b.dataset.id)));
    // The page mirror glows a little brighter with each service chosen here.
    const here = $$(".svc[aria-pressed=true]").length;
    document.body.style.setProperty("--lit", Math.min(here, 5));
    const tray = $(".tray");
    if (tray) {
      tray.hidden = !list.length;
      $("[data-tray-text]").textContent = `${count(list.length)}, ${total(list)}`;
      document.body.classList.toggle("has-tray", !!list.length);
    }
    const chosen = $("[data-chosen]");
    if (chosen) {
      $("[data-empty]").hidden = !!list.length;
      chosen.replaceChildren(...list.map((s) => {
        const li = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = s.name;
        const price = document.createElement("span");
        price.textContent = `${s.from ? "a partir de " : ""}${money(s.price)}`;
        const rm = document.createElement("button");
        rm.type = "button";
        rm.textContent = "Tirar";
        rm.setAttribute("aria-label", `Tirar ${s.name}`);
        rm.addEventListener("click", () => save(load().filter((x) => x.id !== s.id)));
        li.append(name, price, rm);
        return li;
      }));
      if (list.length) {
        const li = document.createElement("li");
        li.className = "sum";
        li.textContent = `Total: ${total(list)}`;
        chosen.append(li);
      }
    }
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".svc");
    if (!b) return;
    const { id, name, area, price } = b.dataset;
    const list = load();
    save(list.some((s) => s.id === id)
      ? list.filter((s) => s.id !== id)
      : [...list, { id, name, area, price: Number(price), from: "from" in b.dataset }]);
  });
  // Restore state when the browser brings the page back from its cache.
  addEventListener("pageshow", render);

  /* Mobile menu */
  const burger = $(".burger");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.textContent = open ? "Fechar" : "Menu";
  };
  burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); burger.focus(); }
  });
  matchMedia("(min-width: 1080px)").addEventListener("change", () => setMenu(false));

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
    li.addEventListener("pointerenter", open);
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

  /* Booking form */
  const form = $("#booking");
  if (form) {
    const now = new Date();
    form.elements.day.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const err = $("#name-err");
    form.elements.name.setAttribute("aria-describedby", "name-err");
    form.elements.name.addEventListener("input", () => { err.hidden = true; });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      if (!f.name.trim()) { err.hidden = false; form.elements.name.focus(); return; }
      const list = load();
      const lines = [`Olá! Meu nome é ${f.name.trim()} e gostaria de agendar um horário na Vivere.`];
      if (list.length) {
        lines.push("", "Serviços:", ...list.map((s) => `- ${s.area}: ${s.name} (${s.from ? "a partir de " : ""}${money(s.price)})`), `Total: ${total(list)}`);
      }
      lines.push("");
      if (f.day) lines.push(`Dia: ${f.day.split("-").reverse().join("/")}`);
      lines.push(`Período: ${f.period}`);
      if (f.note.trim()) lines.push(`Mensagem: ${f.note.trim()}`);
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    });
  }
  render();
})();
