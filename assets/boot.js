// Runs before paint: marks JS as available and decides whether to show the intro.
(function () {
  var d = document.documentElement;
  d.classList.remove("no-js");
  d.classList.add("js");
  // GitHub Pages can't send frame-ancestors, so refuse to be shown inside
  // another site's frame (stops clickjacking around the buy buttons).
  if (window.top !== window.self) {
    d.classList.add("framed");
    try { window.top.location.replace(window.location.href); } catch (e) { /* blocked: stay hidden */ }
  }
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
