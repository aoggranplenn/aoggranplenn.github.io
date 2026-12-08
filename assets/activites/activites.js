(() => {
  const menu = document.getElementById("menu-toggle");
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.checked) {
      menu.checked = false;
      menu.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-header")) menu.checked = false;
  });

  const cards = [...document.querySelectorAll(".ap-grid > *")];
  const filters = document.querySelector(".ap-filters");
  if (filters) {
    const buttons = [...filters.querySelectorAll("button")];
    const counter = document.getElementById("ap-count");
    const kind = cards[0].matches("figure") ? "photo" : "projet";

    function applyFilter(topic) {
      const current = buttons.find(button => button.dataset.filter === topic) || buttons[0];
      const selected = current.dataset.filter;
      for (const button of buttons) {
        button.setAttribute("aria-pressed", String(button === current));
      }
      for (const card of cards) {
        card.hidden = selected !== "tous" && card.dataset.topic !== selected;
      }
      const total = cards.filter(card => !card.hidden).length;
      counter.textContent = total + " " + kind + (total === 1 ? "" : "s");
    }

    for (const button of buttons) {
      button.addEventListener("click", () => {
        const name = button.dataset.filter;
        applyFilter(name);
        const link = new URL(location.href);
        link.hash = name === "tous" ? "" : name;
        if (link.href !== location.href) history.pushState(null, "", link.href);
      });
    }
    window.addEventListener("popstate", () => applyFilter(location.hash.slice(1)));
    applyFilter(location.hash.slice(1));
    filters.hidden = false;
  }

  const viewer = document.querySelector(".ap-viewer");
  if (!viewer.showModal) return;

  const image = viewer.querySelector(".ap-large");
  const caption = document.getElementById("ap-caption");
  const position = document.getElementById("ap-position");
  const arrows = viewer.querySelectorAll("[data-step]");
  let slides = [];
  let index = 0;

  function show(next) {
    index = (next + slides.length) % slides.length;
    const source = slides[index].querySelector("img");
    image.src = source.src;
    image.alt = source.alt;
    caption.textContent = source.alt;
    position.textContent = (index + 1) + " / " + slides.length;
  }

  for (const card of cards) {
    const link = card.querySelector(".ap-picture");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      slides = cards.filter(item => !item.hidden);
      for (const arrow of arrows) arrow.hidden = slides.length === 1;
      show(slides.indexOf(card));
      viewer.showModal();
    });
  }
  for (const arrow of arrows) {
    arrow.addEventListener("click", () => show(index + Number(arrow.dataset.step)));
  }
  viewer.querySelector(".ap-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  let start;
  image.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  image.addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
    start = null;
  });
})();
