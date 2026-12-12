/* Seite „Funktionen“: Nachbauten auf die Rahmenbreite skalieren und erklärte Stellen hervorheben.
   Ein Punkt wird aktiv beim Antippen, mit der Tastatur, mit der Maus darüber oder beim Lesen
   (der Punkt auf Augenhöhe). Der Nachbau scrollt dann zu seiner Stelle und dunkelt den Rest ab. */
{
  const W = 393;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = window.matchMedia("(max-width: 52rem)");
  const all = [];

  document.querySelectorAll(".fx").forEach(sec => {
    const screen = sec.querySelector(".fx-screen");
    const scroller = screen && screen.querySelector(".scroller");
    const app = screen && screen.querySelector(".app");
    if (!scroller || !app) return;
    const bar = screen.querySelector(".a-tabbar");

    const fit = () => {
      const z = scroller.clientWidth / W;
      app.style.zoom = z;
      if (bar) bar.style.zoom = z;
    };
    new ResizeObserver(fit).observe(scroller);
    fit();

    const entries = [...sec.querySelectorAll("[data-to]")];
    let current = null;

    const activate = (li, scroll = true) => {
      if (li === current) return;
      current = li;
      entries.forEach(e => e.classList.toggle("is-on", e === li));
      screen.querySelectorAll(".is-on").forEach(el => el.classList.remove("is-on"));
      const key = li && li.dataset.to;
      const spot = key ? screen.querySelector('[data-spot="' + key + '"]') : null;
      screen.classList.toggle("focus", !!spot);
      if (!spot) return;
      spot.classList.add("is-on");
      if (scroll && !spot.closest(".a-tabbar")) {
        const box = scroller.getBoundingClientRect();
        const r = spot.getBoundingClientRect();
        const room = scroller.clientHeight - (bar ? bar.getBoundingClientRect().height : 0);
        const top = scroller.scrollTop + (r.top - box.top) - Math.max(16, (room - r.height) / 2);
        scroller.scrollTo({ top: Math.max(0, top), behavior: calm ? "auto" : "smooth" });
      }
    };

    entries.forEach(li => {
      li.addEventListener("click", () => activate(li));
      li.addEventListener("focus", () => activate(li));
      li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") activate(li); });
      li.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(li); }
      });
    });

    // Stelle im Nachbau antippen: passender Punkt wird aktiv
    screen.addEventListener("click", e => {
      const spot = e.target.closest("[data-spot]");
      if (!spot) return;
      const li = sec.querySelector('.fx-list [data-to="' + spot.dataset.spot + '"]') ||
                 sec.querySelector('[data-to="' + spot.dataset.spot + '"]');
      if (li) activate(li, false);
    });

    all.push({ sec, list: [...sec.querySelectorAll(".fx-list [data-to]")], screen, activate });
  });

  // Beim Lesen mitlaufen: aktiv ist der Punkt, dessen Mitte der Leselinie am nächsten liegt.
  // Breit: Mitte des Fensters. Schmal: ein Stück unterhalb des stehenbleibenden Nachbaus.
  let ticking = false;
  const follow = () => {
    ticking = false;
    const vh = window.innerHeight;
    for (const s of all) {
      const box = s.sec.getBoundingClientRect();
      if (box.bottom < 0 || box.top > vh) continue;
      let line = vh * 0.5;
      if (narrow.matches) {
        const stageBottom = s.screen.getBoundingClientRect().bottom;
        line = stageBottom + (vh - stageBottom) * 0.3;
      }
      let best = null, dist = Infinity;
      for (const li of s.list) {
        const r = li.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const d = Math.abs((r.top + r.bottom) / 2 - line);
        if (d < dist) { dist = d; best = li; }
      }
      if (best && dist < vh * 0.25) s.activate(best);
    }
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(follow); }
  }, { passive: true });
}
