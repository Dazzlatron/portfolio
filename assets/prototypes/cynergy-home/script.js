/* Cynergy home page behaviour.
   The Figma prototype is static, so interactions here are sensible defaults. */

(function () {
  "use strict";

  /* ---------- Banner: dismiss / restore ---------- */
  var banner = document.getElementById("banner");
  var bannerClose = document.getElementById("bannerClose");
  var navCollapse = document.getElementById("navCollapse");

  function setBanner(hidden) {
    banner.classList.toggle("is-hidden", hidden);
    navCollapse.setAttribute("aria-expanded", String(!hidden));
    navCollapse.setAttribute("aria-label", hidden ? "Show banner" : "Collapse banner");
  }

  bannerClose.addEventListener("click", function () { setBanner(true); });
  navCollapse.setAttribute("aria-expanded", "true");
  navCollapse.addEventListener("click", function () {
    setBanner(!banner.classList.contains("is-hidden"));
  });

  /* ---------- Main menu: dropdown panels ---------- */
  var navEl = document.querySelector(".main-nav");
  var navScrim = document.getElementById("navScrim");
  var menuTriggers = Array.prototype.slice.call(document.querySelectorAll("[data-panel]"));
  var openTrigger = null;

  function panelOf(trigger) { return document.getElementById(trigger.getAttribute("aria-controls")); }

  function placePanel(trigger, panel) {
    var nav = navEl.getBoundingClientRect();
    var t = trigger.getBoundingClientRect();
    var left = trigger.dataset.align === "center"
      ? t.left - nav.left + t.width / 2 - panel.offsetWidth / 2
      : t.left - nav.left - 24;
    left = Math.max(8, Math.min(left, nav.width - panel.offsetWidth - 8));
    panel.style.left = left + "px";
  }

  function closeMenus(returnFocus) {
    if (!openTrigger) return;
    var t = openTrigger;
    openTrigger = null;
    t.setAttribute("aria-expanded", "false");
    panelOf(t).hidden = true;
    navScrim.classList.remove("is-on");
    if (returnFocus) t.focus();
  }

  function openMenu(trigger) {
    closeMenus(false);
    var panel = panelOf(trigger);
    panel.hidden = false;
    placePanel(trigger, panel);
    trigger.setAttribute("aria-expanded", "true");
    navScrim.classList.add("is-on");
    openTrigger = trigger;
  }

  menuTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      if (openTrigger === trigger) closeMenus(false); else openMenu(trigger);
    });
  });
  navScrim.addEventListener("click", function () { closeMenus(false); });
  document.addEventListener("click", function (e) {
    if (openTrigger && !e.target.closest(".mpanel") && !e.target.closest("[data-panel]")) closeMenus(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && openTrigger) closeMenus(true);
  });
  window.addEventListener("resize", function () { closeMenus(false); });
  // Tabbing out of an open panel closes it.
  navEl.addEventListener("focusout", function (e) {
    if (openTrigger && e.relatedTarget && !navEl.contains(e.relatedTarget)) closeMenus(false);
  });

  /* ---------- Hero search ---------- */
  var heroSearch = document.getElementById("heroSearch");
  heroSearch.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = heroSearch.querySelector("input").value.trim();
    if (q) {
      // Replace with the real search results URL.
      window.location.href = "#search=" + encodeURIComponent(q);
    }
  });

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

  /* ---------- Values: select a value ---------- */
  var VALUES = [
    { title: "Integrity", text: "" },
    { title: "Respect for the individual", text: "" },
    { title: "Work-life balance", text: "" },
    {
      title: "Build awesome things",
      text: "We work passionately with great care to design and build awe-inspiring,  beautiful products that delight and improve the lives of billions of people. Design matters."
    },
    { title: "Keep the customer at the center of all we do", text: "" },
    { title: "Cohesive innovation", text: "" },
    { title: "The best team anywhere", text: "" },
    { title: "Continuous learning", text: "" },
    { title: "Embrace and drive change", text: "" },
    { title: "Be collaborative", text: "" }
    // TODO: add the approved description text for each value (only "Build awesome things" is in the design).
  ];

  var valueButtons = document.querySelectorAll(".value");
  var valueTitle = document.getElementById("valueTitle");
  var valueText = document.getElementById("valueText");

  valueButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = VALUES[Number(btn.dataset.value)];
      valueButtons.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      valueTitle.textContent = v.title;
      valueText.textContent = v.text;
    });
  });

  /* ---------- Kudos: pick a card to read the full recognition ---------- */
  var VALUE_ICONS = {
    team: { title: "The Best Teams Anywhere", icon: "assets/kudos-badge-1.png" },
    respect: { title: "Respect For The Individual", icon: "assets/kudos-badge-2.png" },
    customer: { title: "Keep The Customer At The Center Of All We Do", icon: "assets/kudos-badge-3.png" }
  };

  // TODO: replace with the real kudos feed. These entries come from the Figma design.
  var KUDOS = {
    "shane-foley": {
      name: "Shane Foley", role: "Marketing Manager", value: "team", photo: "assets/kudos-1.png",
      logo: { src: "assets/kudos-logo-costar.png", alt: "CoStar", h: 23 },
      text: "Shane is an amazing leader.  He does a wonderful job motivating and developing his team resulting in success for our employees and clients.  Recently, he has been supporting a new manager on the region.  Shane prioritizes their success through mentorship, coaching and process training.  He offers guidance while providing space for his peer to grow into role. Thank you, Shane!"
    },
    "joanna-korpiela": {
      name: "Joanna Korpiela", role: "Senior Manager, Hospitality Research", value: "team", photo: "assets/kudos-2.png",
      logo: { src: "assets/kudos-logo-str.png", alt: "STR", h: 26 },
      text: "Joanna has had an incredible impact on my career. Since day one, she has played a huge role in helping me grow into a management position, and one example that always stands out is how she helped me take ideas that started as rough concepts and turn them into meaningful initiatives by challenging my thinking, asking the right questions, and helping me see the bigger picture. She is the definition of a true people leader and I value her mentorship."
    },
    "annie-buck": {
      name: "Annie Buck", role: "Tenant Research Manager", value: "respect", photo: "assets/kudos-3.png",
      logo: { src: "assets/kudos-logo-group.svg", alt: "CoStar Group", h: 25 },
      text: "Annie leads with genuine care, compassion, and respect for the people around her. She is deeply invested in her team’s success and makes their growth and development a true priority. Annie takes the time to support, coach, and challenge her researchers, always pushing them to become better while making sure they know she is in their corner. She puts her people first, celebrates their successes, and creates an environment where they feel valued and supported. Her dedication to helping others grow and reach their full potential is a true reflection of what it means to Respect the Individual."
    },
    "justin-lundie": {
      name: "Justin Lundie", role: "Tenant Research Manager", value: "team", photo: "assets/kudos-4.png",
      logo: { src: "assets/kudos-logo-group-2.svg", alt: "CoStar Group", h: 25 },
      text: "Justin generously shares his time, knowledge, and expertise to help others succeed, whether it’s onboarding a new manager, providing guidance, or sharing insights that strengthen our entire region. His willingness to support others and follow through with encouragement and practical advice is a perfect example of what makes the Best Teams Anywhere. I’m incredibly grateful for his partnership and support."
    },
    "mary-oberdorf": {
      name: "Mary Oberdorf", role: "Senior Property Marketing Associate", value: "customer", photo: "assets/kudos-5.png",
      logo: { src: "assets/kudos-logo-group-2.svg", alt: "CoStar Group", h: 25 },
      text: "Mary went above and beyond in supporting a recent rebrand, partnering closely with the client and teams across Research, Sales, and Product to ensure a smooth and coordinated transition across our platforms. She brought the right teams together, navigated the details with care, and kept the client informed and supported throughout the process. Her dedication and collaborative approach truly reflect Keeping the Customer at the Center of All We Do."
    }
  };

  var kudoCards = Array.prototype.slice.call(document.querySelectorAll(".kudo[data-kudo]"));
  var kudoPanel = document.getElementById("kudoPanel");
  var openKudo = null;

  function placeNotch(card) {
    var p = kudoPanel.getBoundingClientRect();
    var c = card.getBoundingClientRect();
    var last = kudoCards[kudoCards.length - 1].getBoundingClientRect();
    kudoPanel.style.setProperty("--notch", Math.round(c.left - p.left + c.width / 2) + "px");
    // When the cards wrap onto several rows the notch would point at the wrong row, so hide it.
    kudoPanel.classList.toggle("no-notch", c.bottom < last.bottom - 1);
  }

  function showKudo(id, focusPanel) {
    var k = KUDOS[id];
    var card = kudoCards.filter(function (c) { return c.dataset.kudo === id; })[0];
    if (!k || !card) return;
    var v = VALUE_ICONS[k.value];
    document.getElementById("kpPhoto").src = k.photo;
    document.getElementById("kpPhoto").alt = k.name;
    document.getElementById("kpName").textContent = k.name;
    document.getElementById("kpRole").textContent = k.role;
    document.getElementById("kpBadge").src = v.icon;
    document.getElementById("kpValue").textContent = v.title;
    document.getElementById("kpText").textContent = k.text;
    var logo = document.getElementById("kpLogo");
    logo.src = k.logo.src; logo.alt = k.logo.alt; logo.style.height = k.logo.h + "px";
    document.getElementById("kpCopy").textContent = "Copy link";
    kudoCards.forEach(function (c) {
      var on = c === card;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-expanded", String(on));
    });
    kudoPanel.hidden = false;
    placeNotch(card);
    openKudo = id;
  }

  function hideKudo(returnFocus) {
    if (!openKudo) return;
    var card = kudoCards.filter(function (c) { return c.dataset.kudo === openKudo; })[0];
    kudoPanel.hidden = true;
    kudoCards.forEach(function (c) { c.classList.remove("is-active"); c.setAttribute("aria-expanded", "false"); });
    openKudo = null;
    if (returnFocus && card) card.focus();
  }

  kudoCards.forEach(function (card) {
    card.addEventListener("click", function () {
      if (openKudo === card.dataset.kudo) hideKudo(false); else showKudo(card.dataset.kudo);
    });
    card.addEventListener("keydown", function (e) {
      var i = kudoCards.indexOf(card);
      if (e.key === "ArrowRight" && kudoCards[i + 1]) { e.preventDefault(); kudoCards[i + 1].focus(); }
      if (e.key === "ArrowLeft" && kudoCards[i - 1]) { e.preventDefault(); kudoCards[i - 1].focus(); }
    });
  });

  document.querySelector(".kudos-wrap").addEventListener("keydown", function (e) { if (e.key === "Escape") hideKudo(true); });
  window.addEventListener("resize", function () {
    if (!openKudo) return;
    var card = kudoCards.filter(function (c) { return c.dataset.kudo === openKudo; })[0];
    placeNotch(card);
  });

  document.getElementById("kpCopy").addEventListener("click", function () {
    var btn = this;
    var url = window.location.href.split("#")[0] + "#kudo-" + openKudo;
    function done() {
      btn.textContent = "Link copied";
      setTimeout(function () { btn.textContent = "Copy link"; }, 2000);
    }
    try {
      navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url); done(); });
    } catch (err) { fallbackCopy(url); done(); }
  });

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (err) { /* nothing more to try */ }
    document.body.removeChild(ta);
  }

  // Deep link: index.html#kudo-annie-buck opens that card.
  if (/^#kudo-/.test(window.location.hash)) {
    var wanted = window.location.hash.slice(6);
    if (KUDOS[wanted]) showKudo(wanted);
  }

  /* ---------- Events location dropdown ---------- */
  var locationBtn = document.getElementById("locationBtn");
  var LOCATIONS = ["London", "New York", "Washington DC", "Sydney"];
  var locIndex = 0;
  locationBtn.addEventListener("click", function () {
    // Placeholder behaviour: cycle through offices. Swap for a real dropdown when the list is known.
    locIndex = (locIndex + 1) % LOCATIONS.length;
    locationBtn.firstChild.nodeValue = LOCATIONS[locIndex] + " ";
  });
})();
