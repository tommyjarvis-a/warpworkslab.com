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
    var selected = choice || "system";
    var radios = document.querySelectorAll("[data-theme-choice]");
    for (var i = 0; i < radios.length; i++) {
      var checked = radios[i].getAttribute("data-theme-choice") === selected;
      radios[i].setAttribute("aria-checked", checked ? "true" : "false");
      radios[i].setAttribute("tabindex", checked ? "0" : "-1");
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

  function select(radio) {
    var value = radio.getAttribute("data-theme-choice");
    if (value !== "system" && !valid(value)) return;
    choice = valid(value) ? value : null;
    try {
      if (choice) window.localStorage.setItem(key, choice);
      else window.localStorage.removeItem(key);
      unsaved = false;
    } catch (error) {
      unsaved = true;
    }
    apply();
    if (status) {
      var mode = current() === "dark" ? "Dark mode is on." : "Light mode is on.";
      status.textContent = choice ? mode : "Theme follows the system setting. " + mode;
    }
  }

  document.addEventListener("click", function (event) {
    var radio = event.target.closest ? event.target.closest("[data-theme-choice]") : null;
    if (radio) select(radio);
  });

  document.addEventListener("keydown", function (event) {
    var radio = event.target.closest ? event.target.closest("[data-theme-choice]") : null;
    if (!radio || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    var group = radio.closest('[role="radiogroup"]');
    if (!group) return;
    var radios = Array.prototype.slice.call(group.querySelectorAll("[data-theme-choice]"));
    var index = radios.indexOf(radio);
    var next;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % radios.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + radios.length) % radios.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = radios.length - 1;
    else return;
    event.preventDefault();
    radios[next].focus();
    select(radios[next]);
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
