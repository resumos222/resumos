/* resumos.eu · modo claro/escuro para os resumos (escolha guardada e igual em todas as páginas) */
(function () {
  var d = document.documentElement, t = null;
  try { t = localStorage.getItem("tema"); } catch (e) {}
  d.setAttribute("data-theme", t === "dark" ? "dark" : "light");

  function meta() {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", d.getAttribute("data-theme") === "dark" ? "#0f1112" : "#f6f7f7");
  }
  function set(v) {
    d.setAttribute("data-theme", v);
    try { localStorage.setItem("tema", v); } catch (e) {}
    meta();
  }
  var ICON = '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
             '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
  function add() {
    meta();
    if (document.getElementById("temaBtn")) return;
    var h = document.querySelector("header.cover") || document.querySelector("header.top .top-in") || document.querySelector("body > header");
    if (!h) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "temaBtn"; b.className = "tema-btn";
    b.setAttribute("aria-label", "Mudar entre modo claro e escuro");
    b.title = "Modo claro / escuro";
    b.innerHTML = ICON;
    b.onclick = function () { set(d.getAttribute("data-theme") === "dark" ? "light" : "dark"); };
    h.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
})();
