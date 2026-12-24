document.getElementById("year").textContent = new Date().getFullYear();

const viewer = document.getElementById("viewer");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Rows that move on their own and can be swiped or dragged
document.querySelectorAll(".slider.auto").forEach((row) => {
  const items = Array.from(row.children);
  const addCopy = () => items.forEach((item) => {
    const copy = item.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("a, button").forEach((el) => (el.tabIndex = -1));
    if (copy.matches("button")) copy.tabIndex = -1;
    row.appendChild(copy);
  });
  // length of one full set
  const setWidth = () => row.children[items.length].offsetLeft - items[0].offsetLeft;

  addCopy();
  const copies = Math.ceil(window.screen.width / Math.max(setWidth(), 1)) + 2;
  for (let i = 0; i < copies; i++) addCopy();

  let position = setWidth();
  row.scrollLeft = position;
  let hover = false, touching = false, dragging = false, moved = false;
  let resumeAt = 0, last = 0, startX = 0, startScroll = 0;

  const wait = () => (resumeAt = performance.now() + 2000);

  row.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
  row.addEventListener("pointerleave", () => { hover = false; dragging = false; });
  row.addEventListener("touchstart", () => (touching = true), { passive: true });
  ["touchend", "touchcancel"].forEach((n) =>
    row.addEventListener(n, () => { touching = false; wait(); }));
  row.addEventListener("wheel", wait, { passive: true });

  // drag with a mouse
  row.addEventListener("pointerdown", (e) => {
    moved = false;
    if (e.pointerType !== "mouse") return;
    dragging = true;
    startX = e.clientX;
    startScroll = row.scrollLeft;
  });
  row.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    if (Math.abs(e.clientX - startX) > 5) moved = true;
    row.scrollLeft = startScroll - (e.clientX - startX);
  });
  window.addEventListener("pointerup", () => (dragging = false));

  row.addEventListener("click", (e) => {
    if (moved) { e.preventDefault(); return; }
    const shot = e.target.closest(".shot");
    if (!shot) return;
    const big = viewer.querySelector("img");
    big.src = shot.querySelector("img").src;
    big.alt = shot.querySelector("img").alt;
    viewer.showModal();
  });

  function tick(now) {
    const step = Math.min(now - last, 50) / 1000;
    last = now;
    const width = setWidth();
    const busy = hover || touching || dragging || viewer.open ||
      row.contains(document.activeElement) || now < resumeAt;

    if (Math.abs(row.scrollLeft - position) > 2) position = row.scrollLeft; // visitor moved it
    if (!busy) position += step * (calm ? 15 : 40);

    if (!touching && !dragging && width > 0) {
      if (position >= width * 1.5) { position -= width; row.scrollLeft = position; }
      else if (position < width * 0.5) { position += width; row.scrollLeft = position; }
      else if (!busy) row.scrollLeft = position;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
});

// click outside the large image to close it
viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });

// sections fade in as you scroll
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        watcher.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });
  document.querySelectorAll(".reveal").forEach((el) => watcher.observe(el));
}

// phone menu (three lines)
const menuButton = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
document.addEventListener("click", (event) => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});
