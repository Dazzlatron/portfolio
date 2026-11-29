/* Brands hub prototype (standalone). */
(function () {
  "use strict";

  /* ---------- Brand hub widget ----------
     Flow: brand tab > category card > file list (sortable). Collapsed by default, as in the design.
     TODO: swap HUB_DATA for the real source (SharePoint / CMS / JSON). Only CoStar's files come from the
     Figma file. The other brands use placeholder entries so every level can be exercised, and the
     "date" values (used by the "Newest" sort) are placeholders too. */
  var CATEGORIES = {
    marketing: { title: "Marketing Assets", lines: ["Logos, Teams backgrounds,", "Social Imagery, Canva"] },
    sales: { title: "Sales Enablement", lines: ["Pitch decks, one-pagers,", "talk tracks"] }
  };

  function file(name, type, size, date) {
    return { name: name, type: type, size: size, date: date, href: "#" };
  }

  function placeholderFiles(prefix) {
    return {
      marketing: [
        file(prefix + "-Brand-Guidelines.pdf", "pdf", "12MB", "2026-09-12"),
        file(prefix + " Teams Background", "image", "1.6MB", "2026-07-02"),
        file(prefix + " Logos", "folder", "2.3MB", "2026-05-20")
      ],
      sales: [
        file(prefix + "_Pitch Deck.ppt", "ppt", "9.6MB", "2026-10-01"),
        file(prefix + "_Talk Track.ppt", "ppt", "4.2MB", "2026-08-14")
      ]
    };
  }

  var HUB_DATA = {
    "costar-group": { label: "CoStar Group", hub: { title: "CoStar Group Hub", text: "Everything CoStar Group" }, files: placeholderFiles("CoStar-Group") },
    "costar": {
      label: "CoStar",
      hub: { title: "CoStar Hub", text: "Everything CoStar" },
      files: {
        marketing: [
          file("Brand-Guidlines-2026.pdf", "pdf", "76MB", "2026-10-20"),
          file("Costar Teams Background", "image", "1.6MB", "2026-08-03"),
          file("CoStar-Pitch-Deck.ppt", "ppt", "1.6MB", "2026-09-15"),
          file("Costar Logos", "folder", "2.3MB", "2026-06-11")
        ],
        sales: [
          file("CoStar_Group_Pitch Deck.ppt", "ppt", "9.6MB", "2026-10-05"),
          file("CoStar_Talk Track.ppt", "ppt", "9.6MB", "2026-09-01"),
          file("CoStar_Case Studies.ppt", "ppt", "9.6MB", "2026-07-22")
        ]
      }
    },
    "loopnet": { label: "LoopNet", hub: { title: "LoopNet Hub", text: "Everything LoopNet" }, files: placeholderFiles("LoopNet") },
    "homes": { label: "Homes.com", hub: { title: "Homes.com Hub", text: "Everything Homes.com" }, files: placeholderFiles("Homes.com") }
  };

  var hub = document.getElementById("hub");
  var hubPanel = document.getElementById("hubPanel");
  var hubCats = document.getElementById("hubCats");
  var hubFiles = document.getElementById("hubFiles");
  var hubCrumbs = document.getElementById("hubCrumbs");
  var hubList = document.getElementById("hubList");
  var brandTabs = Array.prototype.slice.call(hub.querySelectorAll(".hub__row--top .brand"));
  var sortButtons = Array.prototype.slice.call(hub.querySelectorAll(".seg__btn"));

  var hubState = { brand: null, cat: null, sort: "name" };
  var catsBrand = null; // which brand the category cards were last rendered for

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function fileIcon(type) {
    if (type === "pdf") {
      return '<span class="ficon"><span class="ficon__pdf"><img src="assets/file-pdf.png" alt=""></span></span>';
    }
    if (type === "ppt") {
      return '<span class="ficon"><span class="ficon__ppt"><img src="assets/file-pptx.png" alt=""></span></span>';
    }
    var src = type === "folder" ? "assets/file-folder.svg" : "assets/file-image.svg";
    return '<span class="ficon"><img class="ficon__full" src="' + src + '" alt=""></span>';
  }

  function sortedFiles(files) {
    var copy = files.slice();
    var byName = function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }); };
    if (hubState.sort === "newest") {
      copy.sort(function (a, b) { return b.date.localeCompare(a.date) || byName(a, b); });
    } else if (hubState.sort === "type") {
      copy.sort(function (a, b) { return a.type.localeCompare(b.type) || byName(a, b); });
    } else {
      copy.sort(byName);
    }
    return copy;
  }

  function renderCats(data) {
    var html = Object.keys(CATEGORIES).map(function (key) {
      var c = CATEGORIES[key];
      return '<button type="button" class="cat" data-cat="' + key + '" aria-pressed="false"><strong>' +
        escapeHtml(c.title) + "</strong><span>" + c.lines.map(escapeHtml).join("<br>") + "</span></button>";
    }).join("");
    html += '<a class="cat cat--hub" href="#"><span class="cat__text"><strong>' + escapeHtml(data.hub.title) +
      "</strong><span>" + escapeHtml(data.hub.text) + '</span></span><img src="assets/icon-external.svg" alt=""></a>';
    hubCats.innerHTML = html;
  }

  function renderHub() {
    var data = hubState.brand ? HUB_DATA[hubState.brand] : null;

    brandTabs.forEach(function (tab, i) {
      var on = tab.dataset.brand === hubState.brand;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on || (!hubState.brand && i === 0) ? 0 : -1;
    });

    hub.classList.toggle("is-open", !!data);
    hubPanel.hidden = !data;
    if (!data) { catsBrand = null; return; }

    hubPanel.setAttribute("aria-labelledby", "tab-" + hubState.brand);
    if (catsBrand !== hubState.brand) { renderCats(data); catsBrand = hubState.brand; }
    Array.prototype.forEach.call(hubCats.querySelectorAll("[data-cat]"), function (btn) {
      var on = btn.dataset.cat === hubState.cat;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });

    var cat = hubState.cat ? CATEGORIES[hubState.cat] : null;
    hubFiles.hidden = !cat;
    if (!cat) return;

    hubCrumbs.innerHTML =
      '<button type="button" data-crumb="root">Get to work</button><span class="crumbs__sep" aria-hidden="true">/</span>' +
      '<button type="button" data-crumb="brand">' + escapeHtml(data.label) + '</button><span class="crumbs__sep" aria-hidden="true">/</span>' +
      '<strong aria-current="page">' + escapeHtml(cat.title) + "</strong>";

    sortButtons.forEach(function (b) {
      var on = b.dataset.sort === hubState.sort;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });

    var files = sortedFiles(data.files[hubState.cat] || []);
    hubList.innerHTML = files.length ? files.map(function (f) {
      return '<li><a class="file" href="' + escapeHtml(f.href) + '">' + fileIcon(f.type) +
        '<span class="file__name">' + escapeHtml(f.name) + '</span><span class="file__size">' + escapeHtml(f.size) + "</span></a></li>";
    }).join("") : '<li class="files__empty">No files in this section yet.</li>';
  }

  function focusTab(brand) {
    var tab = hub.querySelector('.brand[data-brand="' + brand + '"]');
    if (tab) tab.focus();
  }

  hub.addEventListener("click", function (e) {
    var tab = e.target.closest(".hub__row--top .brand");
    if (tab) {
      // Clicking the open brand again collapses the widget.
      hubState.brand = hubState.brand === tab.dataset.brand ? null : tab.dataset.brand;
      hubState.cat = null;
      renderHub();
      return;
    }
    var cat = e.target.closest("[data-cat]");
    if (cat) {
      hubState.cat = hubState.cat === cat.dataset.cat ? null : cat.dataset.cat;
      renderHub();
      return;
    }
    var sort = e.target.closest("[data-sort]");
    if (sort) { hubState.sort = sort.dataset.sort; renderHub(); return; }
    var crumb = e.target.closest("[data-crumb]");
    if (crumb) {
      var returnTo = hubState.brand;
      if (crumb.dataset.crumb === "root") {
        hubState.brand = null; hubState.cat = null; renderHub(); focusTab(returnTo);
      } else {
        var lastCat = hubState.cat;
        hubState.cat = null; renderHub();
        var back = hubCats.querySelector('[data-cat="' + lastCat + '"]');
        if (back) back.focus();
      }
    }
  });

  hub.addEventListener("keydown", function (e) {
    var tab = e.target.closest(".hub__row--top .brand");
    if (tab && (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End")) {
      var i = brandTabs.indexOf(tab);
      if (e.key === "ArrowRight") i = (i + 1) % brandTabs.length;
      else if (e.key === "ArrowLeft") i = (i - 1 + brandTabs.length) % brandTabs.length;
      else if (e.key === "Home") i = 0;
      else i = brandTabs.length - 1;
      e.preventDefault();
      brandTabs[i].tabIndex = 0;
      brandTabs[i].focus();
      return;
    }
    if (e.key === "Escape" && hubState.brand) {
      if (hubState.cat) {
        var lastCat = hubState.cat;
        hubState.cat = null; renderHub();
        var card = hubCats.querySelector('[data-cat="' + lastCat + '"]');
        if (card) card.focus();
      } else {
        var b = hubState.brand;
        hubState.brand = null; renderHub(); focusTab(b);
      }
    }
  });

  renderHub();

})();
