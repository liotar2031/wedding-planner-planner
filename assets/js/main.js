(function () {
  "use strict";

  var doc = document;
  var header = doc.getElementById("site-header");
  var nav = doc.getElementById("site-nav");
  var navToggle = doc.querySelector(".nav-toggle");

  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        navToggle.focus();
      }
    });

    doc.addEventListener("click", function (event) {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeNav();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) closeNav();
    });
  }

  var filterButtons = Array.prototype.slice.call(doc.querySelectorAll(".filter-btn"));
  var productCards = Array.prototype.slice.call(doc.querySelectorAll(".product-card"));
  var filterStatus = doc.getElementById("filter-status");

  function applyFilter(filter) {
    var activeButton = filterButtons.find(function (button) {
      return button.dataset.filter === filter;
    });
    if (!activeButton) return;

    filterButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", button === activeButton ? "true" : "false");
    });

    var shown = 0;
    productCards.forEach(function (card) {
      var categories = (card.dataset.categories || "").split(/\s+/);
      var match = filter === "all" || categories.indexOf(filter) !== -1;
      card.hidden = !match;
      if (match) shown += 1;
    });

    if (filterStatus) {
      if (filter === "all") {
        filterStatus.textContent = "Showing all " + shown + " planners.";
      } else {
        filterStatus.textContent =
          "Showing " + shown + (shown === 1 ? " planner" : " planners") + " in " + activeButton.dataset.label + ".";
      }
    }
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyFilter(button.dataset.filter);
    });
  });

  Array.prototype.slice.call(doc.querySelectorAll('a[href^="#product-"]')).forEach(function (link) {
    link.addEventListener("click", function () {
      applyFilter("all");
    });
  });

  Array.prototype.slice.call(doc.querySelectorAll("[data-filter-link]")).forEach(function (link) {
    link.addEventListener("click", function (event) {
      var filter = link.dataset.filterLink;
      var target = doc.getElementById(link.getAttribute("href").slice(1));
      if (!filter || !target) return;
      event.preventDefault();
      applyFilter(filter);
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var revealItems = Array.prototype.slice.call(doc.querySelectorAll("[data-reveal]"));
  function revealAll() {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion && revealItems.length) {
    doc.documentElement.classList.add("reveal-ready");
    revealItems.forEach(function (item, index) {
      if (item.classList.contains("product-card") || item.classList.contains("match-card") || item.classList.contains("benefit")) {
        item.style.transitionDelay = (index % 3) * 70 + "ms";
      }
    });

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });

    // Safety net: content must never stay hidden if an observer callback is missed.
    window.setTimeout(revealAll, 2500);
  } else {
    revealAll();
  }

  var mobileCta = doc.getElementById("mobile-cta");
  var hero = doc.getElementById("hero");
  var footer = doc.getElementById("site-footer");
  var heroVisible = true;
  var footerVisible = false;

  function updateMobileCta() {
    if (!mobileCta) return;
    var show = !heroVisible && !footerVisible;
    mobileCta.classList.toggle("is-visible", show);
    mobileCta.inert = !show;
  }

  if (mobileCta && hero && footer && "IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        heroVisible = entries[0].isIntersecting;
        updateMobileCta();
      },
      { threshold: 0.05 }
    ).observe(hero);

    new IntersectionObserver(
      function (entries) {
        footerVisible = entries[0].isIntersecting;
        updateMobileCta();
      },
      { threshold: 0.05 }
    ).observe(footer);
  }
})();
