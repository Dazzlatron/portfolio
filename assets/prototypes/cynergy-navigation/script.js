/* ==========================================================================
   Cynergy navigation
   Main menu items and the stock ticker open their dropdown on click.
   - Only one dropdown is open at a time.
   - Clicking the open item again, clicking elsewhere, pressing Escape,
     or tabbing out of the dropdown closes it.
   ========================================================================== */

(function () {
  "use strict";

  var items = Array.prototype.slice.call(document.querySelectorAll("[data-dropdown]"));

  function parts(item) {
    return {
      trigger: item.querySelector("[aria-controls]"),
      panel: item.querySelector(".panel")
    };
  }

  function isOpen(item) {
    return !parts(item).panel.hidden;
  }

  // Keep a panel inside the window on narrower screens
  function keepOnScreen(panel) {
    var gutter = 12;
    panel.style.marginLeft = "";
    var rect = panel.getBoundingClientRect();
    var overshoot = rect.right - (document.documentElement.clientWidth - gutter);
    if (overshoot > 0) {
      var shift = Math.min(overshoot, Math.max(rect.left - gutter, 0));
      panel.style.marginLeft = -shift + "px";
    }
  }

  function open(item) {
    items.forEach(function (other) {
      if (other !== item) close(other);
    });
    var p = parts(item);
    p.panel.hidden = false;
    p.trigger.setAttribute("aria-expanded", "true");
    keepOnScreen(p.panel);
  }

  function close(item) {
    var p = parts(item);
    p.panel.hidden = true;
    p.trigger.setAttribute("aria-expanded", "false");
  }

  function closeAll() {
    items.forEach(close);
  }

  items.forEach(function (item) {
    var p = parts(item);

    p.trigger.addEventListener("click", function () {
      if (isOpen(item)) {
        close(item);
      } else {
        open(item);
      }
    });

    // Close when keyboard focus leaves the item entirely
    item.addEventListener("focusout", function (event) {
      var next = event.relatedTarget;
      if (next && !item.contains(next)) close(item);
    });
  });

  // Click outside any dropdown
  document.addEventListener("click", function (event) {
    items.forEach(function (item) {
      if (isOpen(item) && !item.contains(event.target)) close(item);
    });
  });

  // Escape closes and returns focus to the trigger that opened it
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    items.forEach(function (item) {
      if (isOpen(item)) {
        close(item);
        if (item.contains(document.activeElement)) parts(item).trigger.focus();
      }
    });
  });

  // Panel positions depend on the window width, so close them if it changes
  window.addEventListener("resize", closeAll);

  // Placeholder links in this demo should not jump the page to the top
  document.querySelectorAll('a[href="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
    });
  });

  // Make sure everything starts closed
  closeAll();
})();
