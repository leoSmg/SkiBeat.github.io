// Link-Seite /p/ (geplanter Skitag, supabase/020_ski_plans.sql).
// Zeigt Gebiet, Tag, Treffpunkt und wie viele dabei sind (nie, wer) und lässt Gäste ohne App
// und ohne Konto mit Namen zusagen. Nur zwei öffentliche Funktionen, beide nur mit dem Token:
//   ski_plan_public(p_token, p_guest_key)            -> Anzeige (+ eigene frühere Antwort)
//   ski_plan_guest_answer(p_token, p_guest_key, p_name, p_answer)
// Der guest_key ist eine Zufallszahl im localStorage: eine zweite Antwort aus demselben Browser
// ändert die erste statt eine neue Person anzulegen. Alle Texte vom Server gehen nur über
// textContent in die Seite (kein innerHTML).
//
// Akzeptierte Formen: https://<domain>/p/<token> und https://<domain>/p/?t=<token>
(function () {
  var cfg = window.SKIBEAT || {};
  var TOKEN = /^[0-9a-f]{32}$/;
  var $ = function (id) { return document.getElementById(id); };

  function tokenFromLocation() {
    var q = new URLSearchParams(location.search).get("t");
    if (q) return q.toLowerCase();
    var m = location.pathname.match(/\/p\/([^\/?#]+)\/?$/);
    return m ? decodeURIComponent(m[1]).toLowerCase() : "";
  }

  function guestKey() {
    var k = null;
    try { k = localStorage.getItem("skibeat-guest-key"); } catch (e) {}
    if (!k || !TOKEN.test(k)) {
      var b = new Uint8Array(16);
      crypto.getRandomValues(b);
      k = Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      try { localStorage.setItem("skibeat-guest-key", k); } catch (e) {}
    }
    return k;
  }

  function rpc(fn, body) {
    return fetch(cfg.supabaseURL + "/rest/v1/rpc/" + fn, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": cfg.supabaseKey },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (r.status === 429) throw new Error("rate");
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }

  function show(id, on) { $(id).hidden = !on; }
  function error(text) { $("status").textContent = text; show("status", true); show("loading", false); }

  function dayText(iso) {
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    try { return d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }); }
    catch (e) { return iso; }
  }

  function render(plan) {
    $("title").textContent = "Skitag mit " + plan.host;
    $("day").textContent = dayText(plan.day);
    $("area").textContent = plan.area_name;
    var meet = [plan.meet_label, plan.meet_time ? "um " + plan.meet_time : null].filter(Boolean).join(" ");
    if (meet) {
      var dd = $("meet");
      dd.textContent = "";
      if (typeof plan.meet_lat === "number" && typeof plan.meet_lon === "number") {
        var a = document.createElement("a");
        a.href = "https://www.openstreetmap.org/?mlat=" + plan.meet_lat + "&mlon=" + plan.meet_lon + "#map=16/" + plan.meet_lat + "/" + plan.meet_lon;
        a.rel = "noopener noreferrer"; a.target = "_blank";
        a.textContent = meet;
        dd.appendChild(a);
      } else {
        dd.textContent = meet;
      }
      show("meet", true); show("meet-l", true);
    }
    $("going").textContent = plan.going === 1 ? "1 Person" : plan.going + " Leute";
    show("plan", true);
    show("loading", false);
    if (plan.state === "past") { error("Dieser Skitag ist vorbei."); return; }
    show("answer", true);
    if (plan.my_name) $("name").value = plan.my_name;
    else { try { $("name").value = localStorage.getItem("skibeat-guest-name") || ""; } catch (e) {} }
    if (plan.my_answer) answered(plan.my_answer);
  }

  function answered(a) {
    $("done").textContent = a === "yes" ? "Du bist dabei. Du kannst deine Antwort jederzeit hier ändern."
                                        : "Du hast abgesagt. Du kannst deine Antwort jederzeit hier ändern.";
    show("done", true);
  }

  var token = tokenFromLocation();
  var open = $("open"), store = $("store");
  if (cfg.appStoreURL) { store.href = cfg.appStoreURL; store.removeAttribute("aria-disabled"); }
  else { var t = store.querySelector("[data-soon]"); if (t) t.textContent = t.getAttribute("data-soon"); }

  if (!TOKEN.test(token)) { error("Dieser Link ist unvollständig. Bitte lass ihn dir noch einmal schicken."); return; }
  open.href = "skibeat://plan?t=" + token;
  open.removeAttribute("aria-disabled");
  if (!cfg.supabaseURL || !cfg.supabaseKey) { error("Diese Seite ist noch nicht fertig eingerichtet."); return; }

  var key = guestKey();
  var answer = "yes";
  Array.prototype.forEach.call(document.querySelectorAll("[data-answer]"), function (b) {
    b.addEventListener("click", function () { answer = b.getAttribute("data-answer"); });
  });

  function load() {
    return rpc("ski_plan_public", { p_token: token, p_guest_key: key }).then(function (rows) {
      if (!rows || !rows.length) { show("plan", false); show("answer", false); error("Diesen Skitag gibt es nicht (mehr). Vielleicht wurde er gelöscht."); return; }
      render(rows[0]);
    });
  }

  load().catch(function () { error("Keine Verbindung. Lade die Seite gleich noch einmal."); });

  $("answer").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = $("name").value.replace(/\s+/g, " ").trim();
    show("status", false);
    if (!name) { error("Bitte gib deinen Namen ein."); $("name").focus(); return; }
    try { localStorage.setItem("skibeat-guest-name", name); } catch (e) {}
    var buttons = document.querySelectorAll("[data-answer]");
    Array.prototype.forEach.call(buttons, function (b) { b.disabled = true; });
    rpc("ski_plan_guest_answer", { p_token: token, p_guest_key: key, p_name: name, p_answer: answer }).then(function (r) {
      var msg = {
        ok: null,
        past: "Dieser Skitag ist vorbei.",
        name: "Dieser Name geht leider nicht. Bitte nimm einen anderen (höchstens 30 Zeichen).",
        full: "Dieser Skitag ist voll.",
        rate: "Gerade antworten sehr viele. Versuch es in ein paar Minuten noch einmal.",
        invalid: "Dieser Link ist ungültig."
      }[r];
      if (msg) { error(msg); return; }
      answered(answer);
      return load();
    }).catch(function (e) {
      error(e && e.message === "rate" ? "Gerade antworten sehr viele. Versuch es in ein paar Minuten noch einmal." : "Keine Verbindung. Versuch es gleich noch einmal.");
    }).then(function () {
      Array.prototype.forEach.call(buttons, function (b) { b.disabled = false; });
    });
  });
})();
