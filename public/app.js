const grid = document.getElementById("grid");
const cards = Array.from(grid.children);
const chips = document.querySelectorAll(".chip");
const sortSel = document.getElementById("sort");
const seeAll = document.getElementById("see-all");
const title = document.getElementById("list-title");
const TOP = 5;

const state = { cat: "all", showAll: false};


const hash = location.hash.slice(1);
if([...chips].some((c) => c.dataset.cat === hash)) state.cat = hash;

const byPop = (a, b) => b.dataset.pop - a.dataset.pop;

function render() {
  const sort = sortSel.value;
  let list = cards.filter((c) => state.cat === "all" || c.dataset.category === state.cat);
  const limited = state.cat === "all" && !state.showAll;
  const total = list.length;

  if (limited) list = list.sort(byPop).slice(0, TOP);

  list.sort((a, b) => {
    if (sort === "easy") return a.dataset.diff - b.dataset.diff || byPop(a, b);
    if (sort === "hard") return b.dataset.diff - a.dataset.diff || byPop(a, b);
    return byPop(a, b);
  });

  cards.forEach((c) => (c.hidden = true));
  list.forEach((c) => {
    c.hidden = false;
    grid.appendChild(c);
  });

  const activeChip = [...chips].find((c) => c.dataset.cat === state.cat);
  title.textContent = 
    state.cat === "all"
    ? limited ? "Most popular" : `All services (${total})`
    : `${activeChip.textContent} (${total})`;

  seeAll.hidden = !(limited && total > TOP);
  seeAll.textContent = `See all ${total}`;

  chips.forEach((c) => {
    const on = c.dataset.cat === state.cat;
    c.classList.toggle("is-active", on);
    c.setAttribute("aria-pressed", on);
  });
}

chips.forEach((chip) =>
  chip.addEventListener("click", () => {
    state.cat = chip.dataset.cat;
    state.showAll = false;
    history.replaceState(null, "", state.cat === "all" ? location.pathname : "#" + state.cat);
    render();
  })
);

seeAll.addEventListener("click", () => {
  state.showAll = true;
  render();
});

sortSel.addEventListener("change", render);

render();