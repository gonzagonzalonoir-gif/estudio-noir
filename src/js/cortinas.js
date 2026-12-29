// Cortinas: arma el pedido de presupuesto con las medidas y lo abre en WhatsApp.
(function () {
  var form = document.querySelector("[data-presu]");
  if (!form) return;
  var lista = form.querySelector("[data-ventanas]");
  var tpl = document.querySelector("[data-ventana-tpl]");
  var previa = document.querySelector("[data-previa]");
  var dibujo = previa.querySelector(".ventana");
  var texto = previa.querySelector("[data-previa-texto]");
  var TELAS = { blackout: "roller blackout", sunscreen: "roller sunscreen", traslucida: "roller filtro de luz", natural: "roller natural", bandas: "bandas verticales", asesorar: "a definir, necesito asesoramiento" };
  var MIN = 20, MAX = 600;
  form.hidden = previa.hidden = false;

  function num(input) {
    var v = input.value.trim().replace(",", ".");
    return /^\d+(\.\d+)?$/.test(v) ? parseFloat(v) : NaN;
  }
  function campo(v, n) { return v.querySelector('[name="' + n + '"]'); }
  function ventanas() { return Array.prototype.slice.call(lista.children); }
  function fmt(n) { return String(n).replace(".", ","); }

  function numerar() {
    var vs = ventanas();
    vs.forEach(function (v, i) {
      v.querySelector("legend").textContent = "Ventana " + (i + 1);
      var q = v.querySelector("[data-quitar]");
      q.hidden = vs.length < 2;
      q.setAttribute("aria-label", "Quitar ventana " + (i + 1));
    });
  }
  function dibujar(v) {
    var a = num(campo(v, "ancho")), h = num(campo(v, "alto"));
    var ok = a >= MIN && a <= MAX && h >= MIN && h <= MAX;
    var w = ok ? a : 150, t = ok ? h : 120, tela = campo(v, "tela").value;
    // La ventana se dibuja en proporción dentro de una caja cuadrada.
    dibujo.style.width = (w >= t ? 100 : (w / t) * 100) + "%";
    dibujo.style.aspectRatio = w + " / " + t;
    dibujo.setAttribute("data-tela", tela === "asesorar" ? "traslucida" : tela);
    texto.textContent = ok ? fmt(a) + " × " + fmt(h) + " cm" : "Cargá las medidas y mirá la proporción";
  }
  function agregar() {
    lista.appendChild(tpl.content.cloneNode(true));
    numerar();
    var v = lista.lastElementChild;
    dibujar(v);
    return v;
  }
  function revisar(v) {
    var malos = [], msg = "";
    ["ancho", "alto"].forEach(function (n) {
      var i = campo(v, n), x = num(i), mal = !(x >= MIN && x <= MAX);
      if (mal) {
        malos.push(i);
        if (!msg) msg = x > 0 && x < 10 ? "Parece que está en metros. Escribilo en centímetros: " + fmt(Math.round(x * 100)) + "."
          : i.value.trim() === "" ? "Falta el " + n + " de la ventana."
          : "Revisá el " + n + ": tiene que estar entre " + MIN + " y " + MAX + " cm.";
      }
      i.setAttribute("aria-invalid", String(mal));
    });
    var e = v.querySelector(".vent__error");
    e.textContent = msg; e.hidden = !msg;
    return malos[0];
  }

  lista.addEventListener("input", function (e) {
    var v = e.target.closest(".vent");
    dibujar(v);
    if (!v.querySelector(".vent__error").hidden) revisar(v);
  });
  lista.addEventListener("focusin", function (e) { dibujar(e.target.closest(".vent")); });
  lista.addEventListener("click", function (e) {
    if (!e.target.closest("[data-quitar]")) return;
    e.target.closest(".vent").remove();
    numerar();
    dibujar(lista.lastElementChild);
    campo(lista.lastElementChild, "ancho").focus();
  });
  form.querySelector("[data-agregar]").addEventListener("click", function () { campo(agregar(), "ancho").focus(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var malo = ventanas().map(revisar).filter(Boolean)[0];
    if (malo) { malo.focus(); return; }
    var lineas = ventanas().map(function (v, i) {
      var amb = campo(v, "ambiente").value.trim();
      return (i + 1) + ") " + (amb ? amb + ": " : "") + fmt(num(campo(v, "ancho"))) + " cm de ancho x " +
        fmt(num(campo(v, "alto"))) + " cm de alto. Cortina: " + TELAS[campo(v, "tela").value] + ". Colocación: " + (campo(v, "lugar").value || "a definir") + ".";
    });
    var nombre = form.elements.nombre.value.trim();
    var msg = "Hola, quiero presupuesto para cortinas a medida. Estas son las medidas de la ventana:\n\n" + lineas.join("\n") + (form.elements.motor.checked ? "\n\nQuiero cotizar las roller con motor." : "") + (nombre ? "\n\nMi nombre: " + nombre : "");
    var link = document.createElement("a");
    link.href = "https://wa.me/" + form.getAttribute("data-wa") + "?text=" + encodeURIComponent(msg);
    link.target = "_blank"; link.rel = "noopener";
    document.body.appendChild(link); link.click(); link.remove();
  });

  agregar();

  // El botón fijo de WhatsApp (celular) se esconde mientras se ve el formulario.
  var fijo = document.querySelector("[data-wa-fijo]");
  if (fijo && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      fijo.classList.toggle("is-oculto", es[0].isIntersecting);
    }).observe(form);
  }
})();
