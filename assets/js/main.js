/* REI SOLUTIONS — site interactions. No analytics, no trackers, no API keys. */
(function () {
  "use strict";

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Mobile navigation */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* Active nav state (also set in markup; this keeps it correct if pages move) */
  var page = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a[data-page]").forEach(function (link) {
    if (link.getAttribute("data-page") === page) {
      link.setAttribute("aria-current", "page");
    } else if (page !== "404.html") {
      link.removeAttribute("aria-current");
    }
  });

  /* Scroll reveal, respecting reduced motion */
  var revealEls = document.querySelectorAll(".reveal");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var button = item.querySelector(".faq-q");
    var panel = item.querySelector(".faq-a");
    if (!button || !panel) return;
    button.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
    });
  });

  /* Contact form: compose a mailto: in the visitor's own email app.
     There is no backend on GitHub Pages, so nothing is "submitted" here. */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = new FormData(form);
      var name = (data.get("name") || "").toString().trim();
      var email = (data.get("email") || "").toString().trim();
      var company = (data.get("company") || "").toString().trim();
      var type = (data.get("project-type") || "").toString().trim();
      var budget = (data.get("budget") || "").toString().trim();
      var message = (data.get("message") || "").toString().trim();

      var subject = "Project enquiry — " + (type || "General") + (name ? " — " + name : "");
      var lines = [
        "Name: " + name,
        "Email: " + email,
        "Company / organisation: " + (company || "—"),
        "Project type: " + (type || "—"),
        "Budget range: " + (budget || "—"),
        "",
        "Project details:",
        message,
        "",
        "— Sent from the REI SOLUTIONS contact page"
      ];
      var href = "mailto:reyhan.business21@gmail.com" +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));

      var status = document.getElementById("form-status");
      if (status) {
        status.textContent = "Opening your email app with the message ready to send. " +
          "If nothing opens, email us directly at reyhan.business21@gmail.com.";
      }
      window.location.href = href;
    });
  }
})();
