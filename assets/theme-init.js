/* Apply the visitor's theme before the first paint. Loaded synchronously in <head>. */
(function () {
  "use strict";
  var root = document.documentElement;
  var key = "warpworkslab-theme";
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  var choice = null;
  var unsaved = false;

  function valid(value) { return value === "light" || value === "dark"; }

  function read() {
    if (unsaved) return;
    try {
      var saved = window.localStorage.getItem(key);
      choice = valid(saved) ? saved : null;
    } catch (error) { /* Keep the current choice in memory. */ }
  }

  function current() {
    return choice || (system.matches ? "dark" : "light");
  }

  function logos() {
    var sources = document.querySelectorAll('picture > source[srcset="/assets/brand/wordmark-white.svg"]');
    for (var i = 0; i < sources.length; i++) {
      var media = choice ? (choice === "dark" ? "all" : "not all") : "(prefers-color-scheme: dark)";
      if (sources[i].getAttribute("media") !== media) sources[i].setAttribute("media", media);
    }
  }

  function sync() {
    var dark = current() === "dark";
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", dark ? "true" : "false");
      var label = buttons[i].querySelector(".theme-toggle-label");
      if (label) label.textContent = dark ? "Light mode" : "Dark mode";
    }
  }

  function apply() {
    var theme = current();
    root.setAttribute("data-theme", theme);
    var color = theme === "dark" ? "#111111" : "#FFFFFF";
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].setAttribute("content", color);
      metas[i].removeAttribute("media");
    }
    var scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.setAttribute("content", theme);
    logos();
    sync();
  }

  read();
  apply();

  /* Mutation callbacks run before rendering, so logos match the theme on first paint. */
  var observer = new MutationObserver(function () { logos(); });
  observer.observe(root, { childList: true, subtree: true });

  var status = null;
  function ready() {
    observer.disconnect();
    logos();
    sync();
    status = document.createElement("span");
    status.className = "sr-only";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    document.body.appendChild(status);
  }
  document.addEventListener("DOMContentLoaded", ready);

  document.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("[data-theme-toggle]") : null;
    if (!button) return;
    choice = current() === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(key, choice);
      unsaved = false;
    } catch (error) {
      unsaved = true;
    }
    apply();
    if (status) status.textContent = choice === "dark" ? "Dark mode is on." : "Light mode is on.";
  });

  function followSystem() {
    if (!choice) apply();
  }
  if (system.addEventListener) system.addEventListener("change", followSystem);
  else if (system.addListener) system.addListener(followSystem);

  window.addEventListener("storage", function (event) {
    if (event.key === key || event.key === null) {
      unsaved = false;
      read();
      apply();
    }
  });
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
      read();
      apply();
    }
  });
})();
