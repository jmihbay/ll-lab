import {openOLL} from "./oll.js"
import { mirror, guide, pairs, memory } from "./mirrors.js";
import { cases, clue } from "./patterns.js";
import { lessons } from "./lessons.js";
const $ = (s) => document.querySelector(s),
  main = $("main");
const colors = [
  "#13aa71",
  "#ff902b",
  "#3077ee",
  "#eb4149",
  "#ffda42",
  "#b7c9c7",
];
const names = [...new Set(cases.map((c) => c.name))];
let stats = JSON.parse(localStorage.pllStats || "{}"),
  mode = 0,
  g = 0,
  index = 0,
  turn = 0,
  highlight = true,
  question,
  start,
  done = false,
  shift = 0,
  score = 0,
  total = 0;
const group = () => cases.filter((c) => c.group === g);
const btn = (label, action, active = false) =>
  '<button data-do="' +
  action +
  '" class="' +
  (active ? "active" : "") +
  '">' +
  label +
  "</button>";
const strip = (s) =>
  '<span class="strip">' +
  [...s].map((x) => '<i style="background:' + colors[x] + '"></i>').join("") +
  "</span>";
function mask(s) {
  let ids = [];
  for (let i of [0, 3]) {
    if (s[i] === s[i + 2]) ids.push(i, i + 2);
    for (let j of [i, i + 1]) if (s[j] === s[j + 1]) ids.push(j, j + 1);
  }
  if (!ids.length || g >= 4) ids.push(0, 5);
  if (g === 1 || g === 3) ids.push(1, 4);
  return ids;
}
function cube(c, rotate = 0, tint = 0, lit = false) {
  const s = (c.r + c.r).slice(rotate * 3, rotate * 3 + 6);
  function face(matrix, side) {
    let out =
      '<g transform="matrix(' +
      matrix +
      ')"><rect width="150" height="150" rx="6" fill="#182e32"/>';
    for (let i = 0; i < 9; i++) {
      let id = side * 3 + i,
        top = side === 2;
      let color = top ? 4 : i < 3 ? (+s[id] + tint) % 4 : (side + rotate) % 4;
      let focus =
        lit &&
        !top &&
        i < 3 &&
        (Array.isArray(lit) ? lit : mask(s)).includes(id);
      out +=
        '<rect x="' +
        ((i % 3) * 50 + 2.5) +
        '" y="' +
        (Math.floor(i / 3) * 50 + 2.5) +
        '" width="45" height="45" rx="6" fill="' +
        colors[color] +
        '" opacity="' +
        (lit && !focus ? 0.43 : 1) +
        '" stroke="' +
        (focus ? "white" : "none") +
        '" stroke-width="3"/>';
    }
    return out + "</g>";
  }
  return (
    '<svg viewBox="0 0 300 306" aria-label="Куб, вид на две грани">' +
    face(".9 -.44 .9 .44 15 78", 2) +
    face(".9 .44 0 1 15 78", 0) +
    face(".9 -.44 0 1 150 144", 1) +
    "</svg>"
  );
}
function explain(c) {
  let [a, b, x, y, e, f] = c.s;
  let facts = [
    "Цветов — " + new Set(c.s).size,
    a === f ? "края совпадают" : "края разные",
  ];
  for (let [l, m, r, side] of [
    [a, b, x, 0],
    [y, e, f, 1],
  ]) {
    let feature =
      l === r
        ? l === m
          ? "полоса"
          : "фары"
        : l === m || m === r
          ? (l === m) === !!side
            ? "внутренний блок"
            : "внешний блок"
          : "три разных";
    facts.push((side ? "справа " : "слева ") + feature);
  }
  return facts.join(" · ");
}
function sidebar() {
  return (
    "<aside><small>КУРС · 9 УРОКОВ</small>" +
    lessons
      .map(([title], i) =>
        btn("<span>0" + (i + 1) + "</span>" + title, "lesson" + i, g === i),
      )
      .join("") +
    "</aside>"
  );
}
let pairIndex = 0,
  angle = 0;
function pairCases() {
  return cases.filter((c) => pairs[pairIndex].split(" ").includes(c.name));
}
function pairMenu() {
  return (
    "<aside><small>ЗЕРКАЛЬНЫЕ ПАРЫ</small>" +
    pairs
      .map((p, i) => btn(p.replace(" ", " / "), "pair" + i, i === pairIndex))
      .join("") +
    "</aside>"
  );
}
function compare(c) {
  const h = guide(c);
  return (
    '<div class="tip"><small>ПОСЛЕ ОПРЕДЕЛЕНИЯ СЕМЕЙСТВА</small><h2>' +
    h.prompt +
    '</h2><div class="pair">' +
    [c, mirror(c)]
      .map(
        (v) =>
          "<article><strong>" +
          v.name +
          " · " +
          guide(v).side +
          "</strong>" +
          cube(v, 0, 0, highlight && guide(v).ids) +
          "</article>",
      )
      .join("") +
    "</div></div>"
  );
}
function mirrors() {
  const views = pairCases().filter(
    (c) => c.name === pairs[pairIndex].split(" ")[0],
  );
  const c = views[angle];
  main.innerHTML =
    pairMenu() +
    "<section><div><small>ЗЕРКАЛА · " +
    (angle + 1) +
    " / " +
    views.length +
    "</small><h1>" +
    pairs[pairIndex].replace(" ", " или ") +
    "?</h1>" +
    memory[pairIndex] +
    '</div><div class="row">' +
    views
      .map((v, i) =>
        btn(i + 1 + " · " + lessons[v.group][0], "angle" + i, i === angle),
      )
      .join("") +
    "</div><div><b>" +
    lessons[c.group][0] +
    "</b><br>" +
    lessons[c.group][2] +
    "</div>" +
    compare(c) +
    '<div class="row">' +
    btn("Подсветка", "light", highlight) +
    btn("Следующий ракурс", "angle" + ((angle + 1) % views.length)) +
    btn("Тренировать пару", "mode5", true) +
    "</div><small>В упражнении смешаны все ракурсы этой пары. Попробуй назвать ответ до нажатия кнопки.</small></section>";
}
function learn() {
  let list = group(),
    c = list[index],
    other = guide(c) ? mirror(c) : list.find((x) => x.name[0] !== c.name[0]);
  let [title, intro, rule] = lessons[g];
  main.innerHTML =
    sidebar() +
    "<section><div><small>УРОК 0" +
    (g + 1) +
    " / 09</small><h1>" +
    title +
    "</h1><p>" +
    intro +
    "</p><b>" +
    rule +
    "</b></div>" +
    (guide(c) && !turn
      ? compare(c) +
        "<div>" +
        btn("Все ракурсы этой пары", "pair" + pairs.indexOf(guide(c).pair)) +
        "</div>"
      : '<div class="pair">' +
        [c, other]
          .map(
            (v, i) =>
              "<article><strong>" +
              v.name +
              "</strong>" +
              cube(v, i ? 0 : turn, 0, highlight && (i || !turn)) +
              "<div>" +
              explain(v) +
              "<br><b>" +
              clue(v) +
              "</article>",
          )
          .join("") +
        "</div>") +
    '<div class="row">' +
    btn("Подсветка", "light", highlight) +
    btn("↻ Первый куб · " + turn * 90 + "°", "turn") +
    '<small>Подписи для 0°. Л и П — грани, позиции 1–3 слева направо. ↔ противоположные цвета, → следующий в цикле 🟩 🟧 🟦 🟥 🟩, ← предыдущий. Эти признаки однозначно определяют ответ внутри урока.</small></div><div class="row">' +
    list
      .map((v, i) => btn(v.name + " · " + (i + 1), "case" + i, i === index))
      .join("") +
    "</div><details><summary>Как различать варианты и выбрать AUF</summary>Читай верхний ряд слева направо. Запоминай, где стоит блок и куда указывает цвет ребра. Красный и оранжевый противоположны, как синий и зелёный. Для каждого варианта ниже дан начальный ход перед указанным алгоритмом. После него совмести слой с центрами." +
    list
      .map(
        (v) =>
          "<p>" +
          strip(v.s) +
          " <b>" +
          v.name +
          " · " +
          v.auf +
          "</b><br><code>" +
          v.alg +
          "</code></p>",
      )
      .join("") +
    '</details><div class="row">' +
    btn("Закрепить урок →", "mode1", true) +
    btn(
      g === 8 ? "К общей практике" : "Следующий урок",
      g === 8 ? "mode2" : "lesson" + (g + 1),
    ) +
    "</div></section>";
  $("aside .active").scrollIntoView({ block: "nearest", inline: "center" });
}
function pick() {
  const pool =
    mode === 5
      ? pairCases()
      : (mode === 1 ? group() : cases).filter((x) => x !== question);
  const weight = (x) => {
    let s = stats[x.key];
    return s ? 1 + (4 * s.errors) / (s.n + 1) : 2;
  };
  let r = Math.random() * pool.reduce((a, x) => a + weight(x), 0);
  question = pool.find((x) => (r -= weight(x)) <= 0) || pool[0];
  shift = Math.floor(Math.random() * 4);
  done = false;
  const options =
    mode === 5
      ? pairs[pairIndex].split(" ")
      : mode === 1
        ? [...new Set(group().map((x) => x.name))]
        : names;
  main.innerHTML =
    (mode === 5 ? pairMenu() : mode === 1 ? sidebar() : "") +
    '<section class="' +
    (mode === 2 ? "wide" : "") +
    '"><div class="row"><strong>' +
    (mode === 5
      ? "Зеркала · " + pairs[pairIndex].replace(" ", " / ")
      : mode === 1
        ? lessons[g][0]
        : "Все PLL") +
    "</strong> · " +
    score +
    " из " +
    total +
    "</div><article>" +
    cube(question, 0, shift) +
    '</article><div class="row answers">' +
    options.map((n) => btn(n, "answer" + n)).join("") +
    '</div><div id="feedback">Какой PLL? Выбери точный вариант.</div></section>';
  start = performance.now();
}
function answer(n) {
  if (done) return;
  done = true;
  const c = question,
    ok = n === c.name,
    t = (performance.now() - start) / 1000;
  let s = (stats[c.key] ??= { n: 0, errors: 0, time: 0 });
  s.n++;
  s.errors += +!ok;
  s.time += t;
  total++;
  score += +ok;
  localStorage.pllStats = JSON.stringify(stats);
  document.querySelectorAll(".answers button").forEach((b) => {
    b.disabled = true;
    if (b.textContent === c.name) b.className = "active";
    else if (b.textContent === n) b.className = "wrong";
  });
  const h = guide(c);
  if (h) $("main article").innerHTML = cube(c, 0, shift, h.ids);
  const wrong =
    h && mirror(c).name === n
      ? mirror(c)
      : cases
          .filter((x) => x.name === n)
          .sort((a, b) => distance(a, c) - distance(b, c))[0];
  $("#feedback").innerHTML =
    '<h2 class="' +
    (ok ? "" : "wrong") +
    '">' +
    (ok ? "Верно" : "Это " + c.name) +
    " · " +
    t.toFixed(2) +
    " с</h2><p>" +
    (h ? h.prompt + " <b>" + c.name + " · " + h.side + "</b></p><p>" : "") +
    explain(c) +
    "</p><p>" +
    lessons[c.group][2] +
    "</p>" +
    (!ok
      ? "<p>" +
        strip(c.key) +
        " " +
        c.name +
        "　" +
        strip(wrong.key) +
        " " +
        n +
        "<br><small>Сравни от одинакового левого цвета. Справа вариант твоего ответа.</small></p>"
      : "") +
    "<p><b>Начальный AUF " +
    c.auf +
    "</b> · <code>" +
    c.alg +
    "</code></p>" +
    btn("Дальше · пробел", "next", true) +
    " " +
    btn("Разобрать", "review") +
    (h ? " " + btn("Сравнить зеркала", "study") : "");
}
function distance(a, b) {
  return [...a.key].filter((x, i) => x !== b.key[i]).length;
}
function report() {
  let rows = cases
    .filter((c) => stats[c.key])
    .sort((a, b) => stats[b.key].errors - stats[a.key].errors);
  main.innerHTML =
    '<section class="wide"><h1>Моя практика</h1>Ракурсы · ' +
    rows.length +
    ' / 71<progress max="71" value="' +
    rows.length +
    '"></progress>' +
    rows
      .map((c) => {
        let s = stats[c.key];
        return (
          '<div class="row">' +
          strip(c.s) +
          btn(c.name, "view" + cases.indexOf(c)) +
          " " +
          (s.n - s.errors) +
          " из " +
          s.n +
          " · " +
          (s.time / s.n).toFixed(2) +
          " с в среднем</div>"
        );
      })
      .join("") +
    "</section>";
}
function render() {
  $("nav").innerHTML = [
    "Курс PLL",
    "Закрепление",
    "Тренажёр PLL",
    "Прогресс PLL",
    "Зеркала",
    "OLL",
  ]
    .map((x, i) => btn(x, "mode" + (i===5?6:i), (i===5?6:i) === mode || (i === 4 && mode === 5)))
    .join("");
  if (mode === 6) openOLL(); else if (mode === 4) mirrors();
  else if (!mode) learn();
  else if (mode === 3) report();
  else pick();
}
document.addEventListener("click", (e) => {
  let a = e.target.closest("button")?.dataset.do;
  if (!a) return;
  if (a.startsWith("answer")) return answer(a.slice(6));
  if (a.startsWith("mode")) {
    mode = +a.slice(4);
    score = total = 0;
  }
  if (a.startsWith("pair")) {
    pairIndex = +a.slice(4);
    mode = 4;
    angle = 0;
  }
  if (a.startsWith("angle")) angle = +a.slice(5);
  if (a === "study") {
    mode = 4;
    pairIndex = pairs.indexOf(guide(question).pair);
    angle = pairCases()
      .filter((c) => c.name === pairs[pairIndex].split(" ")[0])
      .findIndex((c) => c === question || mirror(c) === question);
  }
  if (a.startsWith("lesson")) {
    g = +a.slice(6);
    index = 0;
    score = total = 0;
  }
  if (a.startsWith("case")) index = +a.slice(4);
  if (a === "light") highlight = !highlight;
  if (a === "review" || a.startsWith("view")) {
    let c = a === "review" ? question : cases[+a.slice(4)];
    mode = 0;
    g = c.group;
    index = group().indexOf(c);
  }
  turn = a === "turn" ? (turn + 1) % 4 : 0;
  render();
});
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && done && (mode === 1 || mode === 2 || mode === 5)) {
    e.preventDefault();
    pick();
  }
});
render();
