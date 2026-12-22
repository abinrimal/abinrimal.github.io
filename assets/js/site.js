// Site-wide progressive enhancement: reveal-on-scroll for home sections.
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = document.querySelectorAll(".work-row, .experience-item, .expertise-group, .featured-article");
  if (reduce || !("IntersectionObserver" in window)) return;
  items.forEach(function (el) { el.classList.add("reveal"); });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  items.forEach(function (el) { observer.observe(el); });
})();
