// Taalkeuze NL/EN. De keuze wordt onthouden als de browser dat toelaat.
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  if (saved === "nl" || saved === "en") {
    root.lang = saved;
  } else if ((navigator.language || "").toLowerCase().indexOf("nl") !== 0) {
    root.lang = "en";
  }
  document.getElementById("lang").addEventListener("click", function () {
    root.lang = root.lang === "nl" ? "en" : "nl";
    try { localStorage.setItem("lang", root.lang); } catch (e) {}
  });
})();
