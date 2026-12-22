// All business content lives here. Prices were transcribed from the Vivere service catalog.
// Price format: [name, price, { from: true, note: "..." }]. `from` renders "a partir de".

export const business = {
  name: "Vivere Spa Concept",
  phoneLabel: "(67) 99244-1397",
  whatsapp: "5567992441397",
  street: "R. Yokoama, 22",
  district: "Vila Palmira, Campo Grande, MS",
  maps: "https://www.google.com/maps/search/?api=1&query=Vivere%20spa%20concept%20R.%20Yokoama%20Vila%20Palmira%20Campo%20Grande%20MS",
  // The storefront and the catalog show different handles. Fill in once confirmed.
  instagram: "",
  siteUrl: "https://natansouza-dev.github.io/vivere-spa-concept/",
};

const from = { from: true };

export const services = [
  {
    slug: "cabelo",
    teaser: "Corte, cor, tratamentos e penteados",
    title: "Cabelo",
    summary: "Cortes, tratamentos, coloração e finalização.",
    image: { file: "penteado-semi-preso", w: 808, h: 1207, alt: "Penteado semi preso em cabelo com mechas loiras e ondas" },
    detail: { file: "penteado-tranca", w: 900, h: 1482, alt: "Penteado preso com trança lateral e coque baixo", caption: "Penteado com trança e coque" },
    groups: [
      ["Corte e finalização", [
        ["Corte", 150],
        ["Escova", 80, from],
        ["Finalização", 80, from],
        ["Lavagem", 40],
        ["Penteado", 180, from],
      ]],
      ["Cor e mechas", [
        ["Coloração", 250, from],
        ["Mechas, ½ cabeça", 380],
        ["Mechas loiras", 600, from],
        ["Morena iluminada", 500, from],
        ["Retoque de raiz", 160],
        ["Ruivo", 350, from],
        ["Tonalização", 120, from],
      ]],
      ["Tratamentos", [
        ["Acidificante", 180],
        ["Blond Revolution", 250],
        ["Dark Oil", 220],
        ["Hidra Hair", 200],
        ["Infusion", 250],
        ["Metal Detox", 250],
        ["Nutrição Wella", 160],
      ]],
      ["Alisamento", [
        ["Alisamento sem formol", 290, from],
      ]],
    ],
    onRequest: "Reconstrução Truss",
  },
  {
    slug: "unhas",
    teaser: "Manicure, pedicure, gel e spa dos pés",
    title: "Unhas",
    summary: "Cuidados e beleza para mãos e pés.",
    image: { file: "unhas-vinho", w: 900, h: 1482, alt: "Mão com unhas esmaltadas em tom vinho e anéis dourados" },
    detail: { file: "spa-dos-pes", w: 960, h: 901, alt: "Produtos para os pés em uma bandeja de madeira com toalha", caption: "Produtos do spa dos pés" },
    groups: [
      ["Manicure", [
        ["Mão tradicional", 55],
        ["Pé e mão tradicional", 95],
        ["Esmaltação simples", 30],
        ["Esmaltação em gel (mãos)", 95],
        ["Esmaltação em gel (pés e mãos)", 190],
      ]],
      ["Gel e alongamento", [
        ["Banho de gel", 150, { from: true, note: "Camada de gel sobre a unha natural" }],
        ["Unha de gel", 180, from],
        ["Soft Gel", 120],
        ["Unidade Soft Gel", 12],
        ["Manutenção de Soft Gel", 105],
        ["Remoção de gel", 30],
        ["Adicional de Top Coat", 10],
      ]],
      ["Pedicure", [
        ["Pé tradicional", 55],
        ["Esmaltação em gel (pés)", 95],
        ["Spa dos pés", 55],
        ["Plástica dos pés", 85],
        ["Podologia", 150],
        ["Reconstrução de unha", 15],
      ]],
    ],
    onRequest: "Blindagem de unhas e pé retrô",
  },
  {
    slug: "olhar",
    teaser: "Cílios, sobrancelhas e maquiagem",
    title: "Olhar e maquiagem",
    menu: "Olhar",
    summary: "Cílios, sobrancelhas e maquiagem.",
    tagline: "Realce sua beleza em cada detalhe.",
    image: { file: "cabelo-iluminado", w: 810, h: 621, alt: "Rosto de mulher com sobrancelhas definidas e cabelo iluminado", pos: "62% 50%" },
    groups: [
      ["Cílios", [
        ["Lash Lifting", 150, { note: "Curva os cílios naturais, sem extensão" }],
        ["Brow Lamination + Lash Lifting", 280],
      ]],
      ["Sobrancelhas", [
        ["Design de sobrancelhas", 45],
        ["Sobrancelhas com henna", 60],
        ["Tintura de sobrancelhas", 65],
        ["Brow Lamination", 150, { note: "Alinha os fios da sobrancelha" }],
      ]],
      ["Maquiagem", [
        ["Maquiagem", 180],
        ["Maquiagem artística", 230],
        ["Maquiagem para noiva", 250],
      ]],
    ],
  },
  {
    slug: "depilacao",
    teaser: "Rosto, corpo, pernas e virilha",
    title: "Depilação",
    summary: "Rosto, corpo, pernas e virilha.",
    image: { file: "orquidea", w: 620, h: 1136, alt: "Vaso branco com orquídea amarela na recepção do spa" },
    groups: [
      ["Rosto", [
        ["Buço", 15],
        ["Buço e queixo", 20],
        ["Costeleta", 20],
        ["Nariz", 8],
        ["Orelha", 18],
        ["Rosto com cera (exceto sobrancelhas)", 60],
      ]],
      ["Corpo", [
        ["Abdômen", 40],
        ["Axila", 25],
        ["Braço", 40],
        ["Costas", 40],
        ["Faixa", 18],
        ["Nádegas", 40],
        ["Seios", 18],
      ]],
      ["Pernas e pés", [
        ["Coxas", 45],
        ["Meia perna (roll-on)", 50],
        ["Meia perna (linha)", 97],
        ["Perna inteira (roll-on)", 65],
        ["Perna inteira (linha)", 150],
        ["Dedos dos pés", 20],
      ]],
      ["Virilha", [
        ["Virilha simples", 60],
        ["Virilha completa com extra", 70],
        ["Extra", 35],
      ]],
    ],
  },
  {
    slug: "estetica",
    teaser: "Massagem, drenagem e cuidados com a pele",
    title: "Estética e massagem",
    menu: "Estética",
    summary: "Cuidados faciais e corporais.",
    image: { file: "lavatorio", w: 1117, h: 898, alt: "Poltrona clara com a luz do sol entrando pela cortina do spa", pos: "20% 50%" },
    groups: [
      ["Massagem e drenagem", [
        ["Massagem relaxante", 120],
        ["Drenagem linfática", 120, { note: "Massagem leve, de toque suave" }],
        ["Massagem com drenagem", 180],
      ]],
      ["Limpeza e hidratação facial", [
        ["Limpeza de Pele Simples", 120],
        ["Limpeza de Pele Premium", 150],
        ["Hidratação facial", 70],
      ]],
      ["Tratamentos faciais", [
        ["Dermaplaning", 100, { note: "Remove pelos finos e células mortas do rosto" }],
        ["Dermaplaning + Limpeza de Pele", 200],
        ["Dermaplaning + Limpeza de Pele Premium", 230],
        ["Microagulhamento", 300],
        ["Peeling", 200],
      ]],
    ],
    onRequest: "Massagem modeladora",
  },
];
