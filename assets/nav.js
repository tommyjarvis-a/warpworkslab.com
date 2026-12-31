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
