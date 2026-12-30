// Divinity Games: one script for every page.
// The site still works if this file fails to load.

// Opening scene: types Mr. Blue's lines one at a time, then shows the choices.
const box = document.querySelector(".dialogue");
if (box) {
  const lines = [...box.querySelectorAll(".lines p")];
  const texts = lines.map(line => line.textContent);
  const controls = box.querySelector(".controls");
  const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  let timer = null;

  const stopTyping = () => {
    clearInterval(timer);
    timer = null;
    lines[current].textContent = texts[current];
  };

  const showChoices = () => {
    stopTyping();
    lines.forEach(line => line.classList.remove("now"));
    current = lines.length - 1;
    lines[current].classList.add("now");
    controls.hidden = true;
    box.classList.replace("playing", "finished");
  };

  const show = index => {
    lines[current].classList.remove("now");
    current = index;
    const line = lines[current];
    line.classList.add("now");
    if (instant) return;

    // The untyped part stays in the page but invisible, so nothing jumps around.
    let typed = 0;
    const rest = document.createElement("span");
    rest.className = "untyped";
    timer = setInterval(() => {
      typed += 1;
      if (typed >= texts[current].length) return stopTyping();
      rest.textContent = texts[current].slice(typed);
      line.replaceChildren(texts[current].slice(0, typed), rest);
    }, 22);
  };

  const next = () => {
    if (timer) return stopTyping();
    if (current + 1 < lines.length - 1) return show(current + 1);
    showChoices();
    box.querySelector(".choices a").focus({ preventScroll: true });
  };

  box.classList.add("playing");
  controls.hidden = false;
  controls.querySelector(".next-line").addEventListener("click", next);
  controls.querySelector(".skip-lines").addEventListener("click", showChoices);
  show(0);
}

// Updates page: turns the character profiles into a character select screen.
// Without this script, all the profiles simply show one after another.
document.querySelectorAll(".select").forEach(select => {
  const panels = [...select.querySelectorAll(".character")];
  const roster = document.createElement("div");
  roster.className = "roster";
  roster.setAttribute("role", "tablist");
  roster.setAttribute("aria-label", "Choose a character");

  const pick = (index, focus) => {
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", i === index);
      tab.tabIndex = i === index ? 0 : -1;
    });
    if (focus) tabs[index].focus();
  };

  const tabs = panels.map((panel, i) => {
    const tab = document.createElement("button");
    const face = document.createElement("img");
    const name = document.createElement("span");
    tab.type = "button";
    tab.className = panel.id;
    tab.id = panel.id + "-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    face.src = panel.dataset.face;
    face.alt = "";
    name.textContent = panel.querySelector("h4").textContent;
    tab.append(face, name);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => pick(i));
    tab.addEventListener("keydown", event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (step) { event.preventDefault(); pick((i + step + panels.length) % panels.length, true); }
    });
    return tab;
  });

  roster.append(...tabs);
  select.prepend(roster);
  select.classList.add("playable");
  pick(0);
});
