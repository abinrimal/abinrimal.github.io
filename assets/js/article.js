// Article enhancements — progressive enhancement only.
// Everything here degrades gracefully without JavaScript.
(function () {
  "use strict";
  var body = document.getElementById("article-body");
  if (!body) return;

  // Heading anchors
  var headings = body.querySelectorAll("h2[id], h3[id]");
  headings.forEach(function (h) {
    var a = document.createElement("a");
    a.className = "heading-anchor";
    a.href = "#" + h.id;
    a.textContent = "#";
    a.setAttribute("aria-label", "Link to section: " + h.textContent.trim());
    h.appendChild(a);
  });

  // Table of contents (only rendered for longer articles / toc: true)
  var tocList = document.getElementById("article-toc-list");
  if (tocList && headings.length > 1) {
    headings.forEach(function (h) {
      var li = document.createElement("li");
      if (h.tagName === "H3") li.className = "toc-level-3";
      var link = document.createElement("a");
      link.href = "#" + h.id;
      link.textContent = h.textContent.replace(/#$/, "").trim();
      li.appendChild(link);
      tocList.appendChild(li);
    });

    // Highlight the section currently in view
    var tocLinks = tocList.querySelectorAll("a");
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            tocLinks.forEach(function (l) {
              l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id);
            });
          }
        });
      }, { rootMargin: "-20% 0px -70% 0px" });
      headings.forEach(function (h) { observer.observe(h); });
    }

    // Mobile collapsible TOC
    var toggle = document.getElementById("article-toc-toggle");
    var toc = document.getElementById("article-toc");
    if (toggle && toc) {
      toggle.addEventListener("click", function () {
        var open = toc.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
  }

  // Reading progress (only present on longer articles)
  var progress = document.getElementById("reading-progress");
  if (progress) {
    var update = function () {
      var rect = body.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      progress.style.width = (total > 0 ? (done / total) * 100 : 0) + "%";
    };
    document.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  // Code blocks: language label + copy button
  body.querySelectorAll("div.highlight, figure.highlight").forEach(function (block) {
    var code = block.querySelector("code");
    if (!code) return;
    var lang = "";
    (code.className + " " + block.className).split(/\s+/).forEach(function (cls) {
      if (cls.indexOf("language-") === 0) lang = cls.replace("language-", "");
    });
    var bar = document.createElement("div");
    bar.className = "code-block__bar";
    var label = document.createElement("span");
    label.textContent = lang || "code";
    bar.appendChild(label);
    if (navigator.clipboard) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-block__copy";
      btn.textContent = "Copy";
      btn.addEventListener("click", function () {
        navigator.clipboard.writeText(code.innerText).then(function () {
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = "Copy"; }, 2000);
        });
      });
      bar.appendChild(btn);
    }
    block.insertBefore(bar, block.firstChild);
  });

  // Copy article link
  var copyBtn = document.getElementById("copy-link");
  var status = document.getElementById("copy-status");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(window.location.href).then(function () {
        if (status) status.textContent = "Copied";
      });
    });
  }
})();
