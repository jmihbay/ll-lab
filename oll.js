import data from "./oll-data.js";
const groups = [
  [
    "Крест",
    [21, 22, 23, 24, 25, 26, 27],
    "Сосчитай жёлтые углы сверху. Поставь единственный верхний угол слева спереди. У 27 жёлтая наклейка спереди справа, у 26 она за стыком справа. При нуле две пары фар или две пустые грани дают 21. Одна одиночная наклейка на любой грани выдаёт 22.",
  ],
  [
    "Углы собраны",
    [20, 28, 57],
    "Все четыре угла сверху. Нет жёлтых рёбер сверху — 20. Два ребра напротив — 57, рядом — 28.",
  ],
  [
    "Точка",
    [1, 2, 3, 4, 17, 18, 19],
    "Сначала найди жёлтые углы сверху. Если их нет, у 1 каждая видимая грань симметрична. У 2 есть грань с двумя жёлтыми подряд.",
  ],
  [
    "Малые блоки",
    [5, 6, 7, 8, 9, 10, 11, 12],
    "Найди квадрат 2×2 или зигзаг. Мысленно поверни оба рисунка одинаково и проследи, где жёлтый угол примыкает к ребру сбоку.",
  ],
  [
    "Стрела",
    [13, 14, 15, 16],
    "Следи за углом у конца линии. Сравни, с какой стороны от линии он стоит и куда выходит жёлтая наклейка соседнего угла.",
  ],
  [
    "Три угла сбоку",
    [29, 30, 41, 42],
    "Найди два жёлтых угла сверху и изгиб рёбер. У 41 и 42 есть фары. Если они скрыты, сравни наклейки у стыка.",
  ],
  [
    "Буква P",
    [31, 32, 43, 44],
    "У 43 и 44 есть боковая полоса из трёх. Когда она скрыта, ориентируйся по положению короткого блока на видимой грани.",
  ],
  [
    "Линия и углы",
    [33, 34, 45, 46],
    "Проследи, где лежат два верхних угла относительно линии. Если они на одном конце, сравни фары. Если вдоль линии, ищи сплошную боковую полосу.",
  ],
  [
    "Диагональ",
    [35, 36, 37, 38, 39, 40],
    "Два жёлтых угла лежат по диагонали. Сначала отличи линию рёбер от изгиба. При изгибе найди блок из двух на боковой грани.",
  ],
  [
    "Изгиб",
    [47, 48, 49, 50, 53, 54],
    "Верх у всех шести одинаков с точностью до поворота. Ищи полосу из трёх, затем фары и блоки. Сравни, куда они направлены относительно изгиба.",
  ],
  [
    "Линия",
    [51, 52, 55, 56],
    "У 56 на обеих гранях фары. У 55 видна одна полоса и пустая грань. У 51 есть два боковых блока из двух. У 52 есть полоса и два одиночных угла.",
  ],
];
function rotate([top, ring]) {
  return [
    [..."630741852"].map((i) => top[i]).join(""),
    ring.slice(9) + ring.slice(0, 9),
  ];
}
const cases = data.map((state, i) => {
  const views = [state];
  for (let k = 1; k < 4; k++) views.push(rotate(views[k - 1]));
  return { id: i + 1, views };
});
function closest(c, view) {
  return c.views
    .slice()
    .sort((a, b) => distance(a, view) - distance(b, view))[0];
}
function distance([t, r], [u, s]) {
  return [...(t + r.slice(0, 6))].reduce(
    (sum, x, i) => sum + (x !== (u + s)[i]),
    0,
  );
}
function diagram([top, ring], iso = false, marked = []) {
  function grid(s, transform, offset) {
    return (
      '<g transform="' +
      transform +
      '">' +
      [...s]
        .map((x, i) => {
          const mark = marked.includes(i + offset);
          return (
            '<rect x="' +
            ((i % 3) * 30 + 2) +
            '" y="' +
            (Math.floor(i / 3) * 30 + 2) +
            '" width="26" height="26" rx="4" fill="' +
            (x === "y" ? "#ffda42" : "#41575b") +
            '" stroke="' +
            (mark ? "#ff6436" : "#192e32") +
            '" stroke-width="' +
            (mark ? 4 : 2) +
            '"/>'
          );
        })
        .join("") +
      "</g>"
    );
  }
  let sides = "";
  const transforms = [
    "translate(17 109)",
    "translate(117 107) rotate(-90)",
    "translate(107 15) rotate(180)",
    "translate(7 17) rotate(90)",
  ];
  for (let i = 0; i < 4; i++) {
    const row = ring.slice(i * 3, i * 3 + 3);
    if (iso && i > 1) break;
    if (iso)
      sides += grid(
        row + "......",
        i ? "matrix(.92 -.46 0 1 90 87)" : "matrix(.92 .46 0 1 7.2 45.6)",
        9 + i * 3,
      );
    else
      sides +=
        '<g transform="' +
        transforms[i] +
        '">' +
        [...row]
          .map((x, j) =>
            x === "y"
              ? '<rect x="' +
                (j * 30 + 2) +
                '" width="26" height="8" rx="2" fill="#ffda42" stroke="#192e32" stroke-width="2"/>'
              : "",
          )
          .join("") +
        "</g>";
  }
  return (
    '<svg aria-hidden="true" viewBox="' +
    (iso ? "0 0 180 182" : "0 0 124 124") +
    '">' +
    grid(
      top,
      iso ? "matrix(.92 -.46 .92 .46 7.2 45.6)" : "translate(17 17)",
      0,
    ) +
    sides +
    "</svg>"
  );
}
const main = document.querySelector("main");
const button = (a, label, on = false) =>
  '<button data-oll="' +
  a +
  '" class="' +
  (on ? "active" : "") +
  '">' +
  label +
  "</button>";
let group = 0,
  current = cases[20],
  angle = 0,
  all = false,
  answered = false,
  score = 0,
  total = 0;
const pool = () => groups[group][1].map((n) => cases[n - 1]);
const random = (a) => a[Math.floor(Math.random() * a.length)];
function compare(other) {
  const view = current.views[angle],
    alt = closest(other, view);
  const ids = [...(view[0] + view[1].slice(0, 6))].flatMap((x, i) =>
    x !== (alt[0] + alt[1])[i] ? [i] : [],
  );
  const labels = [
    "сверху слева",
    "сверху по центру",
    "сверху справа",
    "слева",
    "в центре",
    "справа",
    "спереди слева",
    "спереди по центру",
    "спереди справа",
    "на передней грани слева",
    "на передней грани по центру",
    "на передней грани справа",
    "на правой грани у стыка",
    "на правой грани по центру",
    "на правой грани сзади",
  ];
  const id = ids.find((i) => i >= 9) ?? ids[0];
  return (
    '<div class="pair">' +
    [view, alt]
      .map(
        (s, i) =>
          "<article><strong>OLL " +
          (i ? other : current).id +
          "</strong>" +
          diagram(s, true, ids) +
          "</article>",
      )
      .join("") +
    "</div><div>Посмотри " +
    labels[id] +
    ". У OLL " +
    current.id +
    " здесь " +
    ((view[0] + view[1])[id] === "y" ? "жёлтая наклейка" : "боковой цвет") +
    ". Контур отмечает все видимые отличия.</div>"
  );
}
function nearest(list) {
  return list
    .filter((c) => c !== current)
    .sort(
      (a, b) =>
        distance(closest(a, current.views[angle]), current.views[angle]) -
        distance(closest(b, current.views[angle]), current.views[angle]),
    );
}
function draw() {
  const [title, ids, tip] = groups[group];
  main.innerHTML =
    "<aside><small>КУРС OLL</small>" +
    groups
      .map(([name], i) => button("g" + i, name, group === i))
      .join("") +
    "</aside><section><div><small>OLL · " +
    ids.length +
    " случаев</small><h1>" +
    title +
    "</h1>" +
    tip +
    '</div><div class="row">' +
    ids.map((n) => button("c" + n, "OLL " + n, n === current.id)).join("") +
    "</div>" +
    compare(nearest(pool())[0]) +
    '<div class="row">' +
    button("rotate", "↻ Ракурс " + (angle + 1) + " / 4") +
    button("practice", "Закрепить группу", true) +
    button("mixed", "Все 57 OLL") +
    "</div></section>";
}
function quiz() {
  const list = all ? cases : pool();
  current = random(list.filter((c) => c !== current));
  angle = Math.floor(Math.random() * 4);
  answered = false;
  const similar = nearest(list);
  const options = [current, similar[0]];
  const candidates = similar.slice(1, 7);
  while (options.length < 4 && candidates.length) {
    const index = Math.floor(Math.random() * candidates.length);
    options.push(...candidates.splice(index, 1));
  }
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  main.innerHTML =
    '<section class="wide"><div class="row">' +
    button("course", "← К уроку") +
    "<b>" +
    (all ? "Все 57 OLL" : groups[group][0]) +
    " · " +
    score +
    " из " +
    total +
    "</b></div><article>" +
    diagram(current.views[angle], true) +
    '</article><div>Выбери вид сверху. Рисунок можно мысленно поворачивать. Жёлтые полоски по краям показывают боковые наклейки.</div><div class="pictures">' +
    options
      .map((c) => button("a" + c.id, diagram(c.views[0]) + "OLL " + c.id))
      .join("") +
    '</div><div id="result" aria-live="polite"></div></section>';
}
function answer(id) {
  if (answered) return;
  answered = true;
  total++;
  const ok = current.id === id;
  score += Number(ok);
  for (const b of main.querySelectorAll(".pictures button")) {
    b.disabled = true;
    if (b.dataset.oll === "a" + current.id) b.className = "active";
    else if (b.dataset.oll === "a" + id) b.className = "wrong";
  }
  document.querySelector("#result").innerHTML =
    "<h2>" +
    (ok ? "Верно" : "Это OLL " + current.id) +
    " · " +
    score +
    " из " +
    total +
    "</h2>" +
    button("next", "Дальше", true) +
    " " +
    button("course", "Разобрать группу") +
    (ok ? "" : compare(cases[id - 1]));
}
export function openOLL() {
  draw();
}
document.addEventListener("click", (e) => {
  const action = e.target.closest("button")?.dataset.oll;
  if (!action) return;
  if (action.startsWith("a")) return answer(+action.slice(1));
  if (action === "next") return quiz();
  if (action === "mixed" || action === "practice") {
    all = action === "mixed";
    score = total = 0;
    return quiz();
  }
  if (action === "course")
    group = groups.findIndex(([, ids]) => ids.includes(current.id));
  else if (action.startsWith("g")) {
    group = +action.slice(1);
    current = pool()[0];
  } else if (action.startsWith("c")) current = cases[+action.slice(1) - 1];
  angle = action === "rotate" ? (angle + 1) % 4 : 0;
  openOLL();
});
