/* Phone menu: Escape closes it and returns focus to the Menu button.
   Opening and closing otherwise use native <details>/<summary>. */
(function () {
  "use strict";
  var menu = document.querySelector("details.phone-menu");
  if (!menu) return;
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !menu.open) return;
    menu.open = false;
    var summary = menu.querySelector("summary");
    if (summary) summary.focus();
  });
})();

/* Desktop and tablet site menu: a disclosure button and a panel of links. */
(function () {
  "use strict";
  var menu = document.querySelector(".site-menu");
  var phone = document.querySelector("details.phone-menu");

  document.addEventListener("click", function (event) {
    if (phone && phone.open && !phone.contains(event.target)) phone.open = false;
  });
  if (!menu) return;
  var button = menu.querySelector(".site-menu-button");
  var panel = menu.querySelector(".site-menu-panel");

  function setOpen(open, restoreFocus) {
    panel.hidden = !open;
    button.setAttribute("aria-expanded", open ? "true" : "false");
    if (restoreFocus) button.focus();
  }
  button.addEventListener("click", function () {
    setOpen(panel.hidden, false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      setOpen(false, true);
    } else if (event.target === button && event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true, false);
      var first = panel.querySelector("a");
      if (first) first.focus();
    }
  });
  document.addEventListener("click", function (event) {
    if (!panel.hidden && (!menu.contains(event.target) || event.target.closest(".site-menu-panel a"))) {
      setOpen(false, false);
    }
  });
  menu.addEventListener("focusout", function (event) {
    if (!panel.hidden && event.relatedTarget && !menu.contains(event.relatedTarget)) {
      setOpen(false, false);
    }
  });
  var narrow = window.matchMedia("(max-width: 600px)");
  narrow.addEventListener("change", function () {
    setOpen(false, false);
  });
})();

/* Close either menu when one of its links is activated. */
(function () {
  "use strict";
  var menus = [
    { panel: document.querySelector("#site-menu-panel"), trigger: document.querySelector(".site-menu-button"), phone: false },
    { panel: document.querySelector("details.phone-menu"), trigger: document.querySelector("details.phone-menu > summary"), phone: true }
  ];
  menus.forEach(function (item) {
    if (!item.panel || !item.trigger) return;
    item.panel.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a[href]") : null;
      if (!link || !item.panel.contains(link)) return;
      if (item.phone) item.panel.open = false;
      else {
        item.panel.hidden = true;
        item.trigger.setAttribute("aria-expanded", "false");
      }

      var url = new URL(link.href, window.location.href);
      var samePage = url.origin === window.location.origin &&
        url.pathname === window.location.pathname && url.search === window.location.search;
      var modified = event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || (link.target && link.target !== "_self") || link.hasAttribute("download");
      var target = null;
      if (samePage && !modified && url.hash.length > 1) {
        var id = url.hash.slice(1);
        try { id = decodeURIComponent(id); } catch (error) { /* Use the literal fragment. */ }
        target = document.getElementById(id);
      }

      if (target) {
        /* Let the browser finish following the link, then move focus into the section. */
        window.setTimeout(function () {
          if (!target.hasAttribute("tabindex")) {
            target.setAttribute("tabindex", "-1");
            target.setAttribute("data-menu-target", "");
          }
          target.focus({ preventScroll: true });
        }, 0);
      } else {
        item.trigger.focus({ preventScroll: true });
      }
    });
  });
})();
