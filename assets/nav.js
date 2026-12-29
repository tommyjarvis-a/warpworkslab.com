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
