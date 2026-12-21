// Generic list filter: buttons[data-filter] + input[data-search] over [data-item][data-cat][data-text]
const items = [...document.querySelectorAll<HTMLElement>("[data-item]")];
const buttons = [
  ...document.querySelectorAll<HTMLButtonElement>("[data-filter]"),
];
const input = document.querySelector<HTMLInputElement>("[data-search]");
const sort = document.querySelector<HTMLSelectElement>("[data-sort]");
const empty = document.querySelector<HTMLElement>("[data-empty]");
let cat = "";

function apply() {
  const q = input?.value.trim().toLowerCase() ?? "";
  let shown = 0;
  for (const el of items) {
    const ok =
      (!cat || el.dataset.cat === cat) && (!q || el.dataset.text!.includes(q));
    el.hidden = !ok;
    if (ok) shown++;
  }
  empty && (empty.hidden = shown > 0);
}

buttons.forEach((b) =>
  b.addEventListener("click", () => {
    cat = b.dataset.filter!;
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    apply();
  }),
);
input?.addEventListener("input", apply);
document.querySelector("[data-clear]")?.addEventListener("click", () => {
  cat = "";
  if (input) input.value = "";
  buttons.forEach((x) =>
    x.setAttribute("aria-pressed", String(x.dataset.filter === "")),
  );
  apply();
});

const by: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
  "date-desc": (a, b) => b.dataset.date!.localeCompare(a.dataset.date!),
  "date-asc": (a, b) => a.dataset.date!.localeCompare(b.dataset.date!),
  title: (a, b) =>
    a.dataset.title!.localeCompare(b.dataset.title!, "pt-BR", {
      sensitivity: "base",
      numeric: true,
    }),
};
sort?.addEventListener("change", () =>
  items.sort(by[sort.value]).forEach((el) => el.parentElement!.append(el)),
);
