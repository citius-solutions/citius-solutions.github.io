(function () {
  document.querySelectorAll(".social__link--soon").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
    });
  });

  const menuBtn = document.querySelector(".menu-btn");
  const drawer = document.getElementById("nav-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) drawer.removeAttribute("hidden");
      else drawer.setAttribute("hidden", "");
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        drawer.setAttribute("hidden", "");
      });
    });
  }

  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = document.getElementById("contact-form-status");
      const show = (ok, text) => {
        if (!status) return;
        status.hidden = false;
        status.className = "form__status " + (ok ? "is-ok" : "is-err");
        status.textContent = text;
      };
      if (form.company && form.company.value) { show(true, "Сообщение принято. Мы свяжемся с вами."); return; }
      if (!form.consent || !form.consent.checked) {
        show(false, "Чтобы отправить сообщение, отметьте согласие на обработку данных.");
        return;
      }
      const name = (form.name.value || "").trim();
      const reach = (form.reach.value || "").trim();
      const message = (form.message.value || "").trim();
      if (!reach) { show(false, "Укажите телефон или мессенджер, чтобы мы могли связаться."); return; }
      const phone = /^[+\d][\d\s()-]{9,}$/.test(reach) ? reach : "";
      const handle = !phone && reach ? reach : "";
      const body = {
        kind: "contact",
        name: name,
        phone: phone,
        contact: phone ? "call" : "site",
        handle: handle,
        ctx: message || "форма на главной странице сайта",
        summary: [
          ["Откуда", "форма «Коротко о задаче» на главной странице сайта"],
          ["Как связаться", reach],
          message ? ["Задача", message] : null
        ].filter(Boolean),
        page: "/",
        app: "site",
        sentAt: new Date().toISOString(),
        ua: navigator.userAgent || ""
      };
      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const t = ctl && setTimeout(function () { ctl.abort(); }, 15000);
      fetch("https://functions.yandexcloud.net/d4er32saq4116ddr72n3", {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body),
        signal: ctl && ctl.signal
      }).then(function (r) { return r.json(); }).then(function (r) {
        if (t) clearTimeout(t);
        if (r && r.ok) {
          show(true, "Сообщение принято. Мы свяжемся с вами.");
          form.reset();
        } else {
          show(false, "Не получилось отправить. Позвоните: +7 921 572-50-85 или напишите на citius.solutions.inn@yandex.ru");
        }
      }).catch(function () {
        if (t) clearTimeout(t);
        show(false, "Не получилось отправить. Позвоните: +7 921 572-50-85 или напишите на citius.solutions.inn@yandex.ru");
      }).finally(function () { if (btn) btn.disabled = false; });
    });
  }

  // Company film in a lightbox: loads only on click; desktop = horizontal, phones (<=768px) = vertical
  const modal = document.getElementById("film-modal");
  const film = modal && modal.querySelector(".film-modal__video");
  const watch = document.getElementById("watch-film");
  const mq = window.matchMedia("(max-width: 768px)");
  let lastFocus = null;
  const openFilm = () => {
    if (!modal || !film) return;
    const mobile = mq.matches;
    const src = film.dataset[mobile ? "srcMobile" : "srcDesktop"];
    film.poster = film.dataset[mobile ? "posterMobile" : "posterDesktop"] || "";
    if (film.getAttribute("src") !== src) film.setAttribute("src", src);
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("film-open");
    requestAnimationFrame(() => modal.classList.add("is-open"));
    film.muted = false;
    film.play().catch(() => {});
    modal.querySelector(".film-modal__close").focus({ preventScroll: true });
  };
  const closeFilm = () => {
    if (!modal || modal.hidden) return;
    film.pause();
    try { film.currentTime = 0; } catch (e) {}
    modal.classList.remove("is-open");
    document.body.classList.remove("film-open");
    setTimeout(() => { modal.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  if (watch && modal) {
    watch.addEventListener("click", (e) => { e.preventDefault(); openFilm(); });
    modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeFilm));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeFilm(); });
    if (location.hash === "#film") openFilm(); // deep link (may start muted/paused per browser policy)
  }

  // Inline section video: loads only on click
  document.querySelectorAll("[data-video]").forEach((card) => {
    const v = card.querySelector("video");
    const btn = card.querySelector(".video-card__play");
    if (!v || !btn) return;
    btn.addEventListener("click", () => {
      card.classList.add("is-playing");
      v.play().catch(() => {});
    });
    v.addEventListener("play", () => card.classList.add("is-playing"));
  });
})();

// Yandex.Metrika goals (counter 113852512)
(function () {
  var ID = 113852512;
  var goal = function (name) { try { if (typeof window.ym === "function") window.ym(ID, "reachGoal", name); } catch (e) {} };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/^tel:/i.test(href)) { goal("phone"); return; }
    if (/^https?:\/\/(www\.)?(t\.me|vk\.ru|vk\.com|max\.ru)\//i.test(href)) { goal("messenger"); return; }
    if (/обсудить объект/i.test(a.textContent || "")) goal("obsudit");
  }, true);
  var form = document.getElementById("contact-form");
  if (form) form.addEventListener("submit", function () { goal("obsudit"); }, true);
})();
