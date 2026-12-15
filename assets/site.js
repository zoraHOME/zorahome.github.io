/* Startseite: App-Vorschau im Handy-Rahmen.
   Tageszeit wie in der App (Bild, Farbe, Begrüßung), Countdown bis Heiligabend, aktuelle Woche,
   Skalierung auf die Rahmenbreite und ein kurzer Hinweis, dass man scrollen kann. */
{
  const phone = document.querySelector(".phone");
  const scroller = phone && phone.querySelector(".scroller");
  const app = phone && phone.querySelector("[data-app]");
  const tabs = phone && phone.querySelector(".a-tabbar");

  if (phone && scroller && app) {
    // Tageszeit wie HomeDaypart in der App
    const now = new Date();
    const h = now.getHours();
    const part = h >= 5 && h < 11 ? "morning" : h >= 11 && h < 17 ? "day" : h >= 17 && h < 23 ? "evening" : "night";
    const en = document.documentElement.lang === "en";
    const greet = (en
      ? { morning: "Good morning", day: "Hello", evening: "Good evening", night: "Good night" }
      : { morning: "Guten Morgen", day: "Hallo", evening: "Guten Abend", night: "Gute Nacht" })[part];
    const hero = app.querySelector("[data-hero]");
    hero.dataset.part = part;
    const img = hero.querySelector("[data-hero-img]");
    // Pfad relativ zur Seite beibehalten (Startseite: assets/, englische Seite: ../assets/)
    img.src = img.getAttribute("src").replace(/hero-[a-z]+\.webp$/, "hero-" + part + ".webp");
    hero.querySelector("[data-greeting]").textContent = greet + ", Anna";

    // Countdown bis Heiligabend (am 24. selbst: „Heute“)
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let eve = new Date(now.getFullYear(), 11, 24);
    if (eve < today) eve = new Date(now.getFullYear() + 1, 11, 24);
    const days = Math.round((eve - today) / 86400000);
    app.querySelector("[data-countdown]").textContent = days === 0 ? (en ? "Today" : "Heute") : String(days);
    app.querySelector("[data-countdown-label]").textContent = en
      ? (days === 0 ? "is Christmas Eve" : (days === 1 ? "day" : "days") + " until Christmas Eve")
      : (days === 0 ? "ist Heiligabend" : (days === 1 ? "Tag" : "Tage") + " bis Heiligabend");

    // Diese Woche ab Montag, heute hervorgehoben, Beispiel-Punkte je Person
    const names = en ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] : ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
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

    // Einmal langsam durch die Vorschau scrollen: hinunter, kurz halten, wieder hoch, dann Ruhe.
    // Sobald jemand selbst wischt, scrollt oder eine Taste drückt, hört es sofort auf.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm && "IntersectionObserver" in window) {
      let stopped = false;
      let frame = 0;
      const stop = () => { stopped = true; cancelAnimationFrame(frame); };
      ["wheel", "touchstart", "pointerdown", "keydown"].forEach(type =>
        scroller.addEventListener(type, stop, { passive: true, once: true }));

      const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const glide = (from, to, ms) => new Promise(done => {
        const start = performance.now();
        const step = now => {
          if (stopped) return done(false);
          const t = Math.min(1, (now - start) / ms);
          scroller.scrollTop = from + (to - from) * ease(t);
          if (t < 1) frame = requestAnimationFrame(step); else done(true);
        };
        frame = requestAnimationFrame(step);
      });
      const wait = ms => new Promise(r => setTimeout(r, ms));

      const tour = new IntersectionObserver(async entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        tour.disconnect();
        await wait(1800);
        if (stopped || scroller.scrollTop > 0) return;
        const bottom = scroller.scrollHeight - scroller.clientHeight;
        if (bottom <= 0) return;
        const down = Math.min(11000, Math.max(6000, bottom * 9));
        if (!(await glide(0, bottom, down))) return;
        await wait(900);
        if (stopped) return;
        await glide(scroller.scrollTop, 0, Math.max(2500, down * 0.45));
      }, { threshold: 0.6 });
      tour.observe(phone);
    }
  }
}
