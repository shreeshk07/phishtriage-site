// Runs before paint: marks JS as available and decides whether to show the intro.
(function () {
  var d = document.documentElement;
  d.classList.remove("no-js");
  d.classList.add("js");
  try {
    var home = /\/(index\.html)?$/.test(location.pathname);
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (home && !calm && !sessionStorage.getItem("pt-seen")) {
      d.classList.add("first");
      sessionStorage.setItem("pt-seen", "1");
      // Never let the intro trap the page, even if the main script fails.
      setTimeout(function () { d.classList.add("loaded"); }, 3200);
    }
  } catch (e) { /* storage blocked: skip the intro */ }
})();
