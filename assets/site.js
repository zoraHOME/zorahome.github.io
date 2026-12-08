/* Startseite: App-Vorschau im Handy-Rahmen.
   Tageszeit wie in der App (Bild, Farbe, Begrüßung), Countdown bis Heiligabend, aktuelle Woche,
   Skalierung auf die Rahmenbreite und ein kurzer Hinweis, dass man scrollen kann. */
{
  const phone = document.querySelector(".phone");
  const scroller = phone && phone.querySelector(".scroller");
  const app = phone && phone.querySelector("[data-app]");
  const tabs = phone && phone.querySelector(".a-tabs");

  if (phone && scroller && app) {
    // Tageszeit wie HomeDaypart in der App
    const now = new Date();
    const h = now.getHours();
    const part = h >= 5 && h < 11 ? "morning" : h >= 11 && h < 17 ? "day" : h >= 17 && h < 23 ? "evening" : "night";
    const greet = { morning: "Guten Morgen", day: "Hallo", evening: "Guten Abend", night: "Gute Nacht" }[part];
    const hero = app.querySelector("[data-hero]");
    hero.dataset.part = part;
    hero.querySelector("[data-hero-img]").src = "assets/hero-" + part + ".webp";
    hero.querySelector("[data-greeting]").textContent = greet + ", Anna";

    // Countdown bis Heiligabend (am 24. selbst: „Heute“)
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let eve = new Date(now.getFullYear(), 11, 24);
    if (eve < today) eve = new Date(now.getFullYear() + 1, 11, 24);
    const days = Math.round((eve - today) / 86400000);
    app.querySelector("[data-countdown]").textContent = days === 0 ? "Heute" : String(days);
    app.querySelector("[data-countdown-label]").textContent =
      days === 0 ? "ist Heiligabend" : (days === 1 ? "Tag" : "Tage") + " bis Heiligabend";

    // Diese Woche ab Montag, heute hervorgehoben, Beispiel-Punkte je Person
    const names = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
    const sample = [["kobalt"], ["ocker", "tomate"], [], ["moos"], ["ink", "kobalt"], ["beere"], ["tomate", "moos", "ocker"]];
    const meals = [true, true, false, true, true, false, true];
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const week = app.querySelector("[data-week]");
    let html = "";
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const isToday = d.getTime() === today.getTime();
      const dots = sample[i].map(c => '<i style="background:var(--' + c + ')"></i>').join("");
      html += '<div class="' + (isToday ? "today" : "") + '"><span>' + names[i] + "</span><b>" + d.getDate() +
        '</b><em>' + dots + "</em><small" + (meals[i] ? "" : ' class="off"') + "></small></div>";
    }
    week.innerHTML = html;

    // App ist für 393 pt Breite gebaut: auf die Rahmenbreite skalieren
    const fit = () => {
      const z = scroller.clientWidth / 393;
      app.style.zoom = z;
      if (tabs) tabs.style.zoom = z;
    };
    const fitObserver = new ResizeObserver(fit);
    fitObserver.observe(scroller);
    fit();

    // Einmal kurz anscrollen, damit klar ist, dass die Vorschau beweglich ist
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm && "IntersectionObserver" in window) {
      const peek = new IntersectionObserver(entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        peek.disconnect();
        setTimeout(() => {
          if (scroller.scrollTop > 0) return;
          scroller.scrollTo({ top: 160, behavior: "smooth" });
          setTimeout(() => { if (scroller.scrollTop >= 150) scroller.scrollTo({ top: 0, behavior: "smooth" }); }, 900);
        }, 2600);
      }, { threshold: 0.6 });
      peek.observe(phone);
    }
  }
}
