// Generates the static pages at the repository root. Run: node src/build.mjs
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { business as b, looks, services } from "./content.mjs";

// Content hash in the URL, so visitors never get a stale stylesheet or script after a deploy.
const asset = (path) => `${path}?v=${createHash("sha1").update(readFileSync(new URL(`../${path}`, import.meta.url))).digest("hex").slice(0, 8)}`;

const money = (v) => `R$\u00a0${v.toLocaleString("pt-BR")}`;
const waLink = (text) => `https://wa.me/${b.whatsapp}?text=${encodeURIComponent(text)}`;
const defaultWa = waLink("Olá! Gostaria de agendar um horário na Vivere.");

// Photos come from src/export_images.py: AVIF in several widths, WebP for older browsers.
const sizes = JSON.parse(readFileSync(new URL("./images.json", import.meta.url)));
const img = ({ file, alt, pos }, { eager = false, width = "50vw" } = {}) => {
  const [w, h] = sizes[file];
  const path = `assets/img/${file}`;
  const avif = [400, 640, 900].filter((x) => x < w).map((x) => `${path}-${x}.avif ${x}w`).concat(`${path}.avif ${w}w`).join(", ");
  return `<picture><source type="image/avif" srcset="${avif}" sizes="${width}"><img src="${path}-640.webp" srcset="${path}-640.webp 640w, ${path}.webp ${w}w" sizes="${width}" width="${w}" height="${h}" alt="${alt}"${pos ? ` style="object-position:${pos}"` : ""}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
};
// A photo that may come alive. The page always ships the photo; the script lays a silent
// looping clip over it only in browsers that play video inside the page.
const clip = (name, alt, opts) => `<span class="live" data-clip="assets/video/${name}.mp4">${img({ file: name, alt }, opts)}</span>`;

const mirror = (i, cls = "", opts, label = "") =>
  `<span class="mirror ${cls}"><span class="glass">${opts?.video ? clip(opts.video, i.alt, { width: "(max-width:820px) 54vw, 24vw", ...opts }) : img(i, { width: "(max-width:820px) 54vw, 24vw", ...opts })}</span>${label ? `<span class="label">${label}</span>` : ""}</span>`;

const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#${name}"/></svg>`;
const instagramUrl = `https://www.instagram.com/${b.instagram}/`;

const dayNames = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const hoursTable = () => `<div class="hours">
      <p class="status" data-status hidden></p>
      <dl>${[1, 2, 3, 4, 5, 6, 0].map((d) => `<div data-day="${d}"><dt>${dayNames[d]}</dt><dd>${b.hours[d] ? b.hours[d].join(" às ") : "Fechado"}</dd></div>`).join("")}</dl>
    </div>`;

const priceList = new Map(services.flatMap((s) => s.groups.flatMap(([, items]) => items.map((i) => [i[0], i]))));
const lookServices = (l) => l.services.map((name) => {
  const found = priceList.get(name);
  if (!found) throw new Error(`Unknown service "${name}" in look "${l.title}"`);
  const [, price, o = {}] = found;
  return `${name}|${o.from ? "desde " : ""}${money(price)}`;
}).join(";");
const lookButton = (l, width) => `<button class="look" type="button" data-area="${l.area}" data-title="${l.title}" data-note="${l.note}" data-services="${lookServices(l)}" data-full="assets/img/${l.file}.webp" data-ratio="${(sizes[l.file][0] / sizes[l.file][1]).toFixed(4)}"${l.video ? ` data-video="assets/video/${l.video}.mp4"` : ""}>
      ${l.video ? clip(l.video, "", { width }) : img({ file: l.file, alt: "" }, { width })}
      <span>${l.title}</span>
    </button>`;
const arrow = (attr, label, path) =>
  `<button class="lb-arrow" type="button" ${attr} aria-label="${label}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="${path}"/></svg></button>`;
const lightbox = `<dialog class="lightbox" aria-label="Foto do catálogo">
  <div class="lb-card">
    <div class="lb-photo">
      <div class="lb-stage" data-stage></div>
      ${arrow("data-prev", "Foto anterior", "M27 16H5M13 8l-8 8 8 8")}
      ${arrow("data-next", "Próxima foto", "M5 16h22M19 8l8 8-8 8")}
    </div>
    <div class="lb-copy">
      <h2 data-lb-title></h2>
      <p class="lb-note" data-lb-note></p>
      <div class="lb-services">
        <h3>Serviços relacionados</h3>
        <dl data-lb-services></dl>
      </div>
      <a class="btn btn-gold" data-lb-ask target="_blank" rel="noopener">Quero um parecido</a>
      <a class="lb-prices" data-lb-prices>Ver todos os preços</a>
    </div>
    <button class="lb-close" type="button" data-close aria-label="Fechar"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 8l16 16M24 8L8 24"/></svg></button>
  </div>
</dialog>`;
const beforeAfter = `<div class="ba" style="--x:50%">
    ${img({ file: "cachos-depois", alt: "Depois: cachos definidos com mechas loiras" }, { width: "(max-width:820px) 100vw, 40vw" })}
    <div class="ba-before">${img({ file: "cachos-antes", alt: "Antes: cabelo cacheado escuro, sem mechas" }, { width: "(max-width:820px) 100vw, 40vw" })}</div>
    <span class="ba-tag l">Antes</span><span class="ba-tag r">Depois</span>
    <i class="ba-line" aria-hidden="true"></i>
    <input type="range" min="0" max="100" value="50" aria-label="Arraste para comparar o antes e o depois">
  </div>`;

// An <img>, because Safari does not paint gradients from an external <use>.
const monogram = `<img class="mono" src="assets/monogram.svg" width="44" height="44" alt="">`;
const wordmark = `<span class="wm"><b>VIVERE</b><i>spa concept</i></span>`;

const navItems = [["index", "Início"], ...services.map((s) => [s.slug, s.menu ?? s.title]), ["catalogo", "Catálogo"]];

function page({ slug, title, description, body }) {
  // The booking page has a single main button, the one that sends the request.
  const booking = slug === "agendar";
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
<link rel="preload" href="assets/fonts/albert-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset("assets/styles.css")}">
<script src="${asset("assets/script.js")}" defer></script>
</head>
<body class="p-${slug} l-${slug}" data-page="${slug}" data-hours='${JSON.stringify(b.hours)}'>
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header class="top">
  <a class="brand" href="./" aria-label="Vivere Spa Concept, início">${monogram}${wordmark}</a>
  <nav id="menu" class="nav" aria-label="Principal">${nav}<a class="nav-wa" href="${defaultWa}" target="_blank" rel="noopener">WhatsApp ${b.phoneLabel}</a></nav>
  <a class="round top-ig" href="${instagramUrl}" target="_blank" rel="noopener" aria-label="Instagram da Vivere">${icon("instagram")}</a>
${booking ? "" : `<a class="btn btn-gold top-cta" href="agendar.html">Agendar</a>`}
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu"><i></i><i></i><i></i></button>
</header>
<main id="conteudo">
${body}
</main>
<footer class="foot">
  <div class="foot-grid">
    <div class="foot-lead">
      ${booking ? "<h2>Contato</h2>" : `<p class="foot-call">Seu momento de cuidado começa aqui.</p>
      <a class="btn btn-gold" href="agendar.html">Agendar horário</a>`}
      <div class="social">
        <a class="round" href="${instagramUrl}" target="_blank" rel="noopener" aria-label="Instagram">${icon("instagram")}</a>
        <a class="round" href="${defaultWa}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon("whatsapp")}</a>
        <a class="handle" href="${instagramUrl}" target="_blank" rel="noopener">@${b.instagram}</a>
      </div>
    </div>
    <section><h2>Horários</h2>${hoursTable()}</section>
    <section><h2>Endereço</h2>
      <address>${b.street}<br>${b.district}</address>
      <a href="${b.maps}" target="_blank" rel="noopener">Abrir no Google Maps</a>
      <a href="${defaultWa}" target="_blank" rel="noopener">${b.phoneLabel}</a>
    </section>
    <nav aria-label="Rodapé"><h2>Páginas</h2>${nav}</nav>
  </div>
  <p class="foot-word" aria-hidden="true">VIVERE</p>
</footer>
${slug === "agendar" ? "" : `<a class="tray" href="agendar.html" hidden><span data-tray-text aria-live="polite"></span><b>Continuar</b></a>`}
${body.includes('class="look"') ? lightbox : ""}
</body>
</html>
`;
  writeFileSync(new URL(`../${slug}.html`, import.meta.url), html);
}

/* ---------- Home ---------- */
const by = Object.fromEntries(services.map((s) => [s.slug, s]));
const heroMirror = (s, cls, opts = {}) =>
  `<a class="stand ${cls}" href="${s.slug}.html">${mirror(s.image, "", { eager: true, ...opts }, s.menu ?? s.title)}</a>`;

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
    ${heroMirror(by.cabelo, "s1", { video: "castanho-ondas" })}
    ${heroMirror(by.olhar, "s3")}
  </div>
</section>

<section class="gallery" id="servicos">
  <h2>Serviços e preços</h2>
  <ul class="panels">
    ${services.map((s, i) => `<li class="l-${s.slug}${i ? "" : " open"}"><a class="panel" href="${s.slug}.html">
      ${s.video ? clip(s.video, "", { width: "(max-width:820px) 100vw, 42vw" }) : img(s.image, { width: "(max-width:820px) 100vw, 42vw" })}
      <span class="panel-copy">
        <span class="panel-name">${s.title}</span>
        <span class="panel-more"><span>${s.teaser}</span><b>Ver preços</b></span>
      </span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

<section class="change">
  ${beforeAfter}
  <div class="change-copy">
    <h2>Antes e depois</h2>
    <p>Mechas loiras em cabelo cacheado, feitas na Vivere. Arraste a linha para comparar.</p>
    <a class="btn btn-gold" href="cabelo.html#g2">Ver preços de mechas</a>
  </div>
</section>

<section class="teaser">
  <div class="teaser-head"><h2>Catálogo de trabalhos</h2><a href="catalogo.html">Ver catálogo completo</a></div>
  <div class="teaser-row">
    ${["unhas-onca", "loiro-sereia", "maquiagem-olhar", "unhas-azul-dourado", "penteado-tranca-coque"].map((f) => lookButton(looks.find((l) => l.file === f), "(max-width:820px) 60vw, 20vw")).join("\n    ")}
  </div>
</section>

<section class="space">
  <div class="space-copy">
    <h2>Conheça o espaço</h2>
    <p>Lavatórios com poltronas reclináveis, espelhos iluminados e prateleiras de esmaltes para você escolher a cor.</p>
  </div>
  <figure class="space-wide">${img({ file: "lavatorio", alt: "Lavatórios e poltronas claras em frente à estante de produtos" }, { width: "(max-width:820px) 100vw, 45vw" })}</figure>
  ${mirror({ file: "espelhos", alt: "Espelhos ovais iluminados e cadeiras do salão" }, "space-mirror")}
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
  ${img({ file: "fachada", alt: "Fachada da Vivere Spa Concept com vagas de estacionamento na frente" }, { width: "(max-width:820px) 100vw, 60vw" })}
  <div class="place-copy">
    <h2>Onde fica</h2>
    <p>${b.street}<br>${b.district}</p>
    <p>Terça a sexta, 08:30 às 18:00.<br>Sábado, 08:00 às 18:00.</p>
    <p class="status" data-status hidden></p>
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
  <div class="studio-mirror">${mirror(s.image, "big", { eager: true, video: s.video })}</div>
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
${s.slug === "cabelo" ? `<section class="change">${beforeAfter}<div class="change-copy"><h2>Antes e depois</h2><p>Mechas loiras em cabelo cacheado, feitas na Vivere. Arraste a linha para comparar.</p></div></section>` : ""}
${looks.some((l) => l.area === s.slug) ? `<section class="teaser">
  <div class="teaser-head"><h2>Trabalhos feitos</h2><a href="catalogo.html#${s.slug}">Ver todos no catálogo</a></div>
  <div class="teaser-row">${looks.filter((l) => l.area === s.slug).slice(0, 5).map((l) => lookButton(l, "(max-width:820px) 60vw, 20vw")).join("")}</div>
</section>` : ""}
<a class="next l-${next.slug}" href="${next.slug}.html"><small>Ver também</small><span>${next.title}</span></a>`,
  });
});

/* ---------- Catalog ---------- */
const areas = [["todos", "Todos"], ["cabelo", "Cabelo"], ["unhas", "Unhas"], ["olhar", "Maquiagem e sobrancelhas"]];
page({
  slug: "catalogo",
  title: "Catálogo de trabalhos | Vivere Spa Concept",
  description: "Fotos e vídeos de cabelo, unhas, sobrancelhas e maquiagem feitos na Vivere, em Campo Grande.",
  body: `
<section class="cat">
  <div class="cat-head">
    <h1>Catálogo</h1>
    <p>Toque em uma foto para ver de perto e pedir um trabalho parecido.</p>
    <div class="filters" role="group" aria-label="Filtrar catálogo">${areas.map(([id, label], i) => `<button type="button" data-filter="${id}" aria-pressed="${!i}">${label}</button>`).join("")}</div>
  </div>
  <div class="cat-grid">
    ${looks.map((l) => lookButton(l, "(max-width:820px) 50vw, 25vw")).join("\n    ")}
  </div>
</section>`,
});

/* ---------- Booking ---------- */
page({
  slug: "agendar",
  title: "Agendar horário | Vivere Spa Concept",
  description: "Escolha os serviços, diga o melhor dia e envie o pedido pelo WhatsApp da Vivere.",
  body: `
<form class="book" id="booking" novalidate data-pending>
  <div class="book-form">
    <h1>Agendar horário</h1>
    <p class="lead">Preencha e envie. A Vivere confirma o horário pelo WhatsApp.</p>
    <div class="fields" data-fields>
    <h2 class="fields-title">Seus dados</h2>
    <div class="pair">
      <div><label>Seu nome<input name="name" autocomplete="given-name" required></label>
        <p class="err" id="name-err" hidden>Escreva seu nome.</p></div>
      <div><span class="day-label" id="day-label">Melhor dia <em>opcional</em></span>
        <input type="hidden" name="day">
        <button class="day-field" type="button" data-day-open aria-haspopup="dialog" aria-labelledby="day-label day-value"><span id="day-value">Escolher dia</span><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 8h22v19H5zM5 14h22M11 4v7M21 4v7"/></svg></button></div>
    </div>
    <fieldset class="periods">
      <legend>Período</legend>
      ${["Qualquer horário", "Manhã", "Tarde"].map((p, i) => `<label><input type="radio" name="period" value="${p}"${i ? "" : " checked"}><span>${p}</span></label>`).join("")}
    </fieldset>
    <label>Mensagem <em>opcional</em><textarea name="note" rows="2"></textarea></label>
    </div>
  </div>
  <section class="order">
    <div class="order-photo">${img({ file: "unhas-francesinha", alt: "Mãos com francesinha perolada e anel dourado", pos: "50% 72%" }, { eager: true, width: "(max-width:1040px) 100vw, 480px" })}</div>
    <div class="services" data-services>
    <h2>Serviços escolhidos</h2>
    <ul class="chosen" data-chosen tabindex="-1"></ul>
    <p class="empty" data-empty>Nenhum serviço ainda. Você também pode contar o que quer na mensagem.</p>
    <button class="add" type="button" data-add aria-haspopup="dialog">Adicionar um serviço</button>
    </div>
    <div class="send" data-send>
      <button class="btn btn-gold" type="submit">${icon("whatsapp")}Enviar pelo WhatsApp</button>
      <p>O WhatsApp abre com o pedido pronto. É só tocar em enviar.</p>
    </div>
  </section>
</form>
<dialog class="cal" aria-label="Escolher o dia">
  <div class="cal-top">
    <button type="button" data-cal-prev aria-label="Mês anterior"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M27 16H5M13 8l-8 8 8 8"/></svg></button>
    <h2 data-cal-title aria-live="polite"></h2>
    <button type="button" data-cal-next aria-label="Próximo mês"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16h22M19 8l8 8-8 8"/></svg></button>
  </div>
  <div class="cal-week" aria-hidden="true">${dayNames.map((d) => `<span>${d.slice(0, 3)}</span>`).join("")}</div>
  <div class="cal-days" data-cal-days></div>
  <div class="cal-foot"><button type="button" data-cal-clear>Qualquer dia</button><button type="button" data-cal-close>Fechar</button></div>
</dialog>
<dialog class="picker" aria-labelledby="picker-title">
  <h2 id="picker-title">Qual serviço você quer adicionar?</h2>
  <nav aria-label="Áreas">
    ${services.map((s) => `<a href="${s.slug}.html"><span class="oval">${img({ ...s.image, alt: "" }, { width: "200px" })}</span><b>${s.title}</b></a>`).join("\n    ")}
  </nav>
  <button class="picker-close" type="button" data-picker-close>Fechar</button>
</dialog>`,
});
console.log("Built", services.length + 3, "pages");
