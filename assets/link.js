// Link-Seiten /i/ (Einladung) und /s/ (geteilter Tages-Standort).
// Ist die App installiert, öffnet iOS den Link per Universal Link direkt in der App
// und diese Seite wird gar nicht geladen. Sonst landen wir hier.
//
// Akzeptierte Formen (beide müssen auch in der App verstanden werden):
//   https://<domain>/i/<token>     (hübsch; statische Hosts: _redirects oder 404.html)
//   https://<domain>/i/?t=<token>  (Fallback, funktioniert auf jedem Host)
(function () {
  var cfg = window.SKIBEAT || {};
  var kind = document.body.getAttribute("data-kind");          // "invite" | "share"
  var seg = kind === "invite" ? "i" : "s";
  var TOKEN = /^[A-Za-z0-9_-]{4,128}$/;

  function tokenFromLocation() {
    var q = new URLSearchParams(location.search).get("t");
    if (q) return q;
    var m = location.pathname.match(new RegExp("/" + seg + "/([^/?#]+)/?$"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  var token = tokenFromLocation();
  var open = document.getElementById("open");
  var store = document.getElementById("store");
  var status = document.getElementById("status");

  if (TOKEN.test(token)) {
    open.href = "skibeat://" + kind + "?t=" + encodeURIComponent(token);
    open.removeAttribute("aria-disabled");
  } else {
    open.setAttribute("aria-disabled", "true");
    status.hidden = false;
  }

  if (cfg.appStoreURL) {
    store.href = cfg.appStoreURL;
    store.removeAttribute("aria-disabled");
  } else {
    store.setAttribute("aria-disabled", "true");
    var t = store.querySelector("[data-soon]");
    if (t) t.textContent = t.getAttribute("data-soon");
  }
})();
