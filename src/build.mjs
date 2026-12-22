// Generates the static pages at the repository root. Run: node src/build.mjs
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { business as b, services } from "./content.mjs";

// Content hash in the URL, so visitors never get a stale stylesheet or script after a deploy.
const asset = (path) => `${path}?v=${createHash("sha1").update(readFileSync(new URL(`../${path}`, import.meta.url))).digest("hex").slice(0, 8)}`;

const money = (v) => `R$\u00a0${v.toLocaleString("pt-BR")}`;
const waLink = (text) => `https://wa.me/${b.whatsapp}?text=${encodeURIComponent(text)}`;
const defaultWa = waLink("Olá! Gostaria de agendar um horário na Vivere.");

const img = (i, { eager = false, sizes = "" } = {}) =>
  `<img src="assets/img/${i.file}.webp" width="${i.w}" height="${i.h}" alt="${i.alt}"${i.pos ? ` style="object-position:${i.pos}"` : ""}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

const mirror = (i, cls = "", opts, label = "") =>
  `<span class="mirror ${cls}"><span class="glass">${img(i, opts)}</span>${label ? `<span class="label">${label}</span>` : ""}</span>`;

const monogram = `<svg class="mono" viewBox="0 0 100 100" aria-hidden="true"><use href="assets/monogram.svg#vv"/></svg>`;
const wordmark = `<span class="wm"><b>VIVERE</b><i>spa concept</i></span>`;

const navItems = [["index", "Início"], ...services.map((s) => [s.slug, s.menu ?? s.title])];

function page({ slug, title, description, body }) {
  const href = (s) => (s === "index" ? "./" : `${s}.html`);
  const nav = navItems
    .map(([s, label]) => `<a href="${href(s)}"${s === slug ? ' aria-current="page"' : ""}>${label}</a>`)
    .join("");
  const url = b.siteUrl + (slug === "index" ? "" : `${slug}.html`);
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
<!-- Concept proposal: keep out of search engines until the business approves it. -->
<meta name="robots" content="noindex">
<meta name="theme-color" content="#24130d">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${b.siteUrl}assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/italiana-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset("assets/styles.css")}">
<script src="${asset("assets/script.js")}" defer></script>
</head>
<body class="p-${slug} l-${slug}" data-page="${slug}">
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header class="top">
  <a class="brand" href="./" aria-label="Vivere Spa Concept, início">${monogram}${wordmark}</a>
  <nav id="menu" class="nav" aria-label="Principal">${nav}<a class="nav-wa" href="${defaultWa}" target="_blank" rel="noopener">WhatsApp ${b.phoneLabel}</a></nav>
  <a class="btn btn-gold top-cta" href="agendar.html"${slug === "agendar" ? ' aria-current="page"' : ""}>Agendar</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
</header>
<main id="conteudo">
${body}
</main>
<footer class="foot">
  <div class="foot-brand">${monogram}${wordmark}</div>
  <address>
    <a href="${b.maps}" target="_blank" rel="noopener">${b.street}<br>${b.district}</a>
    <a href="${defaultWa}" target="_blank" rel="noopener">WhatsApp ${b.phoneLabel}</a>
    ${b.instagram ? `<a href="https://www.instagram.com/${b.instagram}/" target="_blank" rel="noopener">Instagram @${b.instagram}</a>` : ""}
  </address>
  <nav aria-label="Rodapé">${nav}<a href="agendar.html">Agendar</a></nav>
  <p class="note">Proposta de site para a Vivere Spa Concept. Ainda não é o site oficial.</p>
</footer>
${slug === "agendar" ? "" : `<a class="tray" href="agendar.html" hidden><span data-tray-text aria-live="polite"></span><b>Continuar</b></a>`}
</body>
</html>
`;
  writeFileSync(new URL(`../${slug}.html`, import.meta.url), html);
}

/* ---------- Home ---------- */
const by = Object.fromEntries(services.map((s) => [s.slug, s]));
const heroMirror = (s, cls) =>
  `<a class="stand ${cls}" href="${s.slug}.html">${mirror(s.image, "", { eager: true }, s.menu ?? s.title)}</a>`;

page({
  slug: "index",
  title: "Vivere Spa Concept | Cabelo, unhas, estética e massagem em Campo Grande",
  description: "Salão e spa na Vila Palmira, em Campo Grande. Veja os serviços, os preços e agende pelo WhatsApp.",
  body: `
<section class="hero">
  <div class="hero-copy">
    <h1><span>Vivere</span> <small>Spa Concept</small></h1>
    <p>Cabelo, unhas, estética e massagem em um só lugar, na Vila Palmira, em Campo Grande.</p>
    <div class="actions">
      <a class="btn btn-gold" href="#servicos">Ver serviços e preços</a>
      <a class="btn btn-line" href="${defaultWa}" target="_blank" rel="noopener">Chamar no WhatsApp</a>
    </div>
  </div>
  <div class="stands">
    ${heroMirror(by.unhas, "s2")}
    ${heroMirror(by.cabelo, "s1")}
    ${heroMirror(by.estetica, "s3")}
  </div>
</section>

<section class="gallery" id="servicos">
  <h2>Serviços e preços</h2>
  <ul class="panels">
    ${services.map((s, i) => `<li class="l-${s.slug}${i ? "" : " open"}"><a class="panel" href="${s.slug}.html">
      ${img(s.image)}
      <span class="panel-copy">
        <span class="panel-name">${s.title}</span>
        <span class="panel-more"><span>${s.teaser}</span><b>Ver preços</b></span>
      </span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

<section class="space">
  <figure class="space-wide"><img src="assets/img/lavatorio.webp" width="1117" height="898" alt="Lavatórios e poltronas claras em frente à estante de produtos" loading="lazy" decoding="async"></figure>
  <div class="space-copy">
    <h2>Conheça o espaço</h2>
    <p>Lavatórios com poltronas reclináveis, espelhos iluminados e prateleiras de esmaltes para você escolher a cor.</p>
  </div>
  ${mirror({ file: "espelhos", w: 900, h: 1482, alt: "Espelhos ovais iluminados e cadeiras do salão" }, "space-mirror")}
</section>

<section class="how">
  <div>
    <h2>Como agendar</h2>
    <ol>
      <li><b>Escolha os serviços</b><span>Toque no que você quer. O site soma os valores.</span></li>
      <li><b>Diga o melhor dia</b><span>Informe o dia e o período que você prefere.</span></li>
      <li><b>Envie pelo WhatsApp</b><span>O spa responde e confirma o horário com você.</span></li>
    </ol>
    <a class="btn btn-dark" href="agendar.html">Agendar agora</a>
  </div>
  <figure class="chat">
    <figcaption>Exemplo do pedido que chega no WhatsApp</figcaption>
    <p>Olá! Gostaria de agendar um horário na Vivere.</p>
    <p><b>Serviços</b><br>Unhas: Spa dos pés (R$ 55)<br>Estética: Massagem relaxante (R$ 120)</p>
    <p><b>Total: R$ 175</b><br>Período: Tarde</p>
  </figure>
</section>

<section class="place">
  <img src="assets/img/fachada.webp" width="1690" height="871" alt="Fachada da Vivere Spa Concept com vagas de estacionamento na frente" loading="lazy" decoding="async">
  <div class="place-copy">
    <h2>Onde fica</h2>
    <p>${b.street}<br>${b.district}</p>
    <p>Vagas para estacionar na frente.</p>
    <a class="btn btn-gold" href="${b.maps}" target="_blank" rel="noopener">Abrir no Google Maps</a>
  </div>
</section>`,
});

/* ---------- Service pages ---------- */
const item = (s) => ([name, price, o = {}]) => `<li><button class="svc" type="button" aria-pressed="false" data-id="${s.slug}:${name}" data-name="${name}" data-area="${s.menu ?? s.title}" data-price="${price}"${o.from ? " data-from" : ""}>
        <span class="tick" aria-hidden="true"></span>
        <span class="svc-name">${name}${o.note ? `<small>${o.note}</small>` : ""}</span>
        <span class="svc-price">${o.from ? "<small>a partir de</small> " : ""}${money(price)}</span>
      </button></li>`;

services.forEach((s, n) => {
  const next = services[(n + 1) % services.length];
  page({
    slug: s.slug,
    title: `${s.title}: serviços e preços | Vivere Spa Concept`,
    description: `${s.summary} Veja os preços e agende pelo WhatsApp na Vivere, em Campo Grande.`,
    body: `
<section class="studio l-${s.slug}">
  <div class="studio-mirror">${mirror(s.image, "big", { eager: true })}</div>
  <div class="studio-menu">
    <h1>${s.title}</h1>
    <p class="intro">${s.tagline ?? s.summary}</p>
    <ul class="jump">${s.groups.map(([g], i) => `<li><a href="#g${i + 1}">${g}</a></li>`).join("")}</ul>
    <p class="hint">Toque nos serviços que você quer. No fim, você envia o pedido pelo WhatsApp.</p>
    ${s.groups.map(([g, items], i) => `<div class="group" id="g${i + 1}">
      <h2>${g}</h2>
      <ul>${items.map(item(s)).join("")}</ul>
    </div>`).join("\n    ")}
    ${s.onRequest ? `<p class="ask"><b>Também fazemos:</b> ${s.onRequest}. <a href="${waLink(`Olá! Gostaria de saber o valor de: ${s.onRequest}.`)}" target="_blank" rel="noopener">Consulte o valor no WhatsApp</a></p>` : ""}
  </div>
</section>
${s.detail ? `<figure class="detail l-${s.slug}">${mirror(s.detail)}<figcaption>${s.detail.caption}</figcaption></figure>` : ""}
<a class="next l-${next.slug}" href="${next.slug}.html"><small>Ver também</small><span>${next.title}</span></a>`,
  });
});

/* ---------- Booking ---------- */
page({
  slug: "agendar",
  title: "Agendar horário | Vivere Spa Concept",
  description: "Escolha os serviços, diga o melhor dia e envie o pedido pelo WhatsApp da Vivere.",
  body: `
<section class="book">
  <div class="book-form">
    <h1>Agendar horário</h1>
    <p class="lead">Preencha e envie. A Vivere responde no WhatsApp para confirmar o horário.</p>
    <form id="booking" novalidate>
      <fieldset>
        <legend>Serviços escolhidos</legend>
        <ul class="chosen" data-chosen></ul>
        <p class="empty" data-empty>Você ainda não escolheu nenhum serviço. Pode escolher aqui embaixo ou só contar o que quer na mensagem.</p>
        <div class="areas">${services.map((s) => `<a href="${s.slug}.html">${s.menu ?? s.title}</a>`).join("")}</div>
      </fieldset>
      <label>Seu nome<input name="name" autocomplete="given-name" required></label>
      <p class="err" id="name-err" hidden>Escreva seu nome para a Vivere saber quem está chamando.</p>
      <label>Melhor dia <em>opcional</em><input name="day" type="date"></label>
      <fieldset class="periods">
        <legend>Período</legend>
        ${["Qualquer horário", "Manhã", "Tarde"].map((p, i) => `<label><input type="radio" name="period" value="${p}"${i ? "" : " checked"}><span>${p}</span></label>`).join("")}
      </fieldset>
      <label>Mensagem <em>opcional</em><textarea name="note" rows="3"></textarea></label>
      <button class="btn btn-gold" type="submit">Enviar pelo WhatsApp</button>
    </form>
  </div>
  <aside class="book-side">
    ${mirror({ file: "unhas-rose", w: 900, h: 1482, alt: "Mão com unhas em tom rosé e uma unha com brilho", pos: "60% 50%" }, "big", { eager: true })}
    <address><b>${b.street}</b><br>${b.district}<br><a href="${b.maps}" target="_blank" rel="noopener">Abrir no Google Maps</a></address>
  </aside>
</section>`,
});
console.log("Built", services.length + 2, "pages");
