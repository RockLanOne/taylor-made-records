(() => {
  "use strict";
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const closeMenu = () => {
    toggle?.setAttribute("aria-expanded", "false");
    nav?.classList.remove("is-open");
  };
  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      toggle?.getAttribute("aria-expanded") === "true"
    ) {
      closeMenu();
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-header")) closeMenu();
  });
  nav
    ?.querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", closeMenu));
  const media = window.matchMedia("(min-width: 901px)");
  media.addEventListener("change", closeMenu);

  const flyers = document.querySelectorAll("[data-lightbox]");
  if (flyers.length && typeof HTMLDialogElement !== "undefined") {
    const dialog = document.createElement("dialog");
    dialog.className = "flyer-dialog";
    dialog.setAttribute("aria-labelledby", "flyer-title");
    dialog.innerHTML =
      '<div class="flyer-dialog-bar"><span class="flyer-dialog-title" id="flyer-title"></span><button class="flyer-dialog-close" type="button" autofocus>Close</button></div><img alt="">';
    document.body.append(dialog);
    const photo = dialog.querySelector("img");
    const title = dialog.querySelector("#flyer-title");
    let returnFocus;
    flyers.forEach((link) =>
      link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        returnFocus = link;
        photo.src = link.href;
        photo.alt = link.querySelector("img").alt;
        title.textContent = link
          .getAttribute("aria-label")
          .replace(/^View (the )?/i, "");
        dialog.showModal();
        document.body.classList.add("modal-open");
      }),
    );
    dialog
      .querySelector("button")
      .addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        )
          dialog.close();
      }
    });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      photo.removeAttribute("src");
      returnFocus?.focus();
    });
  }

  const form = document.querySelector("#contact-form");
  if (!form) return;
  const inquiry = document.querySelector("#cf-inquiry");
  const map = {
    artist: "Artist Inquiry",
    business: "Business Inquiry",
    ar: "A&R Position",
    creative: "Creative Assistant Position",
  };
  const selected =
    map[new URLSearchParams(window.location.search).get("inquiry")];
  if (selected) inquiry.value = selected;
  const subject = form.querySelector('[name="_subject"]');
  const updateSubject = () => {
    subject.value = "Taylor Made Records: " + inquiry.value;
  };
  inquiry.addEventListener("change", updateSubject);
  updateSubject();
  const errorBox = document.querySelector("#form-error");
  const button = form.querySelector('button[type="submit"]');
  const showError = (message) => {
    errorBox.textContent = message;
    errorBox.hidden = false;
  };
  let sending = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    errorBox.hidden = true;
    const payload = new FormData(form);
    if (!payload.get("cf-turnstile-response")) {
      showError(
        "Please complete the security check. If it does not load, email INFO@TAYLORMADERECORDS.US or call (404) 685-0288.",
      );
      return;
    }
    sending = true;
    button.disabled = true;
    button.textContent = "Sending Message";
    form.setAttribute("aria-busy", "true");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: payload,
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("send failed");
      const result = await response.json();
      if (String(result.success) !== "true") throw new Error("send failed");
      form.hidden = true;
      document.querySelector(".form-intro").hidden = true;
      const thanks = document.querySelector("#form-thanks");
      thanks.hidden = false;
      thanks.focus();
    } catch (error) {
      showError(
        error.name === "AbortError"
          ? "Delivery could not be confirmed. Please contact INFO@TAYLORMADERECORDS.US or call (404) 685-0288."
          : "Your message could not be sent. Please try again or email INFO@TAYLORMADERECORDS.US.",
      );
      if (window.turnstile) window.turnstile.reset();
    } finally {
      clearTimeout(timeout);
      sending = false;
      button.disabled = false;
      button.textContent = "Send Message";
      form.removeAttribute("aria-busy");
    }
  });
})();

(() => {
  "use strict";
  const form = document.querySelector("#submission-form");
  if (!form) return;
  const errorBox = document.querySelector("#submission-error");
  const button = form.querySelector('button[type="submit"]');
  const showError = (message) => {
    errorBox.textContent = message;
    errorBox.hidden = false;
  };
  let sending = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    errorBox.hidden = true;
    const payload = new FormData(form);
    if (!payload.get("cf-turnstile-response")) {
      showError(
        "Please complete the security check. If it does not load, email INFO@TAYLORMADERECORDS.US or call (404) 685-0288.",
      );
      return;
    }
    sending = true;
    button.disabled = true;
    button.textContent = "Sending Submission";
    form.setAttribute("aria-busy", "true");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: payload,
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("send failed");
      const result = await response.json();
      if (String(result.success) !== "true") throw new Error("send failed");
      form.hidden = true;
      document.querySelector(".form-intro").hidden = true;
      const thanks = document.querySelector("#submission-thanks");
      thanks.hidden = false;
      thanks.focus();
    } catch (error) {
      showError(
        error.name === "AbortError"
          ? "Delivery could not be confirmed. Please contact INFO@TAYLORMADERECORDS.US or call (404) 685-0288."
          : "Your submission could not be sent. Please try again or email INFO@TAYLORMADERECORDS.US.",
      );
      if (window.turnstile) window.turnstile.reset();
    } finally {
      clearTimeout(timeout);
      sending = false;
      button.disabled = false;
      button.textContent = "Submit Music";
      form.removeAttribute("aria-busy");
    }
  });
})();
