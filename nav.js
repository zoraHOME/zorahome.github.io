/* Schmale Fenster: Menü kommt von der Seite (dialog). Schließt mit X, Escape,
   Tippen daneben und nach Auswahl eines Links. */
{
  const button = document.querySelector(".nav-btn");
  const drawer = document.getElementById("drawer");
  if (button && drawer && typeof drawer.showModal === "function") {
    const close = () => { if (drawer.open) drawer.close(); };
    button.addEventListener("click", () => {
      drawer.showModal();
      button.setAttribute("aria-expanded", "true");
    });
    drawer.addEventListener("close", () => {
      button.setAttribute("aria-expanded", "false");
      button.focus();
    });
    drawer.querySelector(".drawer-close").addEventListener("click", close);
    // Tippen auf den abgedunkelten Rand (außerhalb der Fläche) schließt
    drawer.addEventListener("click", e => {
      if (e.target !== drawer) return;
      const r = drawer.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    });
    drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", close));
    // Wird das Fenster breit, gibt es das Seitenmenü nicht mehr
    window.matchMedia("(min-width: 48.01rem)").addEventListener("change", e => { if (e.matches) close(); });
  }
}
