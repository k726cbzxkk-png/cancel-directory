const grid = document.getElementById("grid");
const cards = Array.from(grid.children);
const chips = document.querySelectorAll(".chip");
const sortSel = document.getElementById("sort");
const toggle = document.getElementById("see-all");
const title = document.getElementById("list-title");
const search = document.getElementById("search");
const empty = document.getElementById("empty");
const TOP = 5;

const state = { cat: "all", showAll: false, query: "" };

// Kategoria nga adresa (p.sh. /#streaming)
const hash = location.hash.slice(1);
if ([...chips].some((c) => c.dataset.cat === hash)) state.cat = hash;

const byPop = (a, b) => b.dataset.pop - a.dataset.pop;

function render() {
  const sort = sortSel.value;
  const q = state.query.trim().toLowerCase();
  const searching = q !== "";

  // Kërkimi kërkon në të gjitha kategoritë
  let list = cards.filter((c) =>
    searching
      ? c.dataset.name.includes(q)
      : state.cat === "all" || c.dataset.category === state.cat
  );
  const total = list.length;

  // "See all / See less" vetëm në pamjen "All", pa kërkim
  const canLimit = !searching && state.cat === "all";
  const limited = canLimit && !state.showAll;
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

  if (searching) {
    title.textContent = `Results for “${search.value.trim()}” (${total})`;
  } else if (state.cat === "all") {
    title.textContent = limited ? "Most popular" : `All services (${total})`;
  } else {
    const active = [...chips].find((c) => c.dataset.cat === state.cat);
    title.textContent = `${active.textContent} (${total})`;
  }

  toggle.hidden = !(canLimit && total > TOP);
  toggle.textContent = state.showAll ? "See less" : `See all ${total}`;
  empty.hidden = total !== 0;

  chips.forEach((c) => {
    const on = !searching && c.dataset.cat === state.cat;
    c.classList.toggle("is-active", on);
    c.setAttribute("aria-pressed", on);
  });
}

chips.forEach((chip) =>
  chip.addEventListener("click", () => {
    state.cat = chip.dataset.cat;
    state.showAll = false;
    state.query = "";
    search.value = "";
    history.replaceState(null, "", state.cat === "all" ? location.pathname : "#" + state.cat);
    render();
  })
);

toggle.addEventListener("click", () => {
  state.showAll = !state.showAll;
  render();
});

search.addEventListener("input", () => {
  state.query = search.value;
  render();
});

sortSel.addEventListener("change", render);

render();