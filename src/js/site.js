(function () {
  // Avisa a la página que el script cargó (ver el aviso en base.njk).
  window.noirListo = true;

  // Botón fijo de WhatsApp (celular): se esconde cuando ya se ven los botones de Contacto.
  var waFijo = document.querySelector("[data-wa-fijo]");
  var ctas = document.querySelector(".contacto__ctas");
  if (waFijo && ctas && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      waFijo.classList.toggle("is-oculto", entries[0].isIntersecting);
    }, { threshold: 0.6 }).observe(ctas);
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector("[data-header]");
  var bar = document.querySelector("[data-progress]");
  function onScroll() {
    var y = window.scrollY;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    if (header) header.classList.toggle("is-solid", y > window.innerHeight * 0.8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  var els = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (reduced) {
    els.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }
  els.forEach(function (el) {
    var delay = parseFloat(el.getAttribute("data-delay") || "0");
    el.style.transitionDelay = delay + "s";
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
  els.forEach(function (el) { io.observe(el); });
  requestAnimationFrame(function () {
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.95) {
        el.classList.add("is-visible");
        io.unobserve(el);
      }
    });
  });
  var heroMedia = document.querySelector("[data-hero-media]");
  if (heroMedia) {
    requestAnimationFrame(function () { heroMedia.style.transform = "scale(1)"; });
  }
})();

// Filtro de proyectos por estado (Todos / Obras construidas / En obra / Proyectos).
(function () {
  var filtro = document.querySelector("[data-filtro]");
  if (!filtro) return;
  var items = Array.prototype.slice.call(document.querySelectorAll("#proyectos [data-estado]"));
  var vacio = document.querySelector("[data-filtro-vacio]");
  var botones = Array.prototype.slice.call(filtro.querySelectorAll("button"));
  filtro.hidden = false;
  botones.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-f"), visibles = 0;
      botones.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      items.forEach(function (el) {
        var ver = f === "todos" || el.getAttribute("data-estado") === f;
        el.hidden = !ver;
        if (ver) { visibles++; el.querySelectorAll("[data-reveal]").forEach(function (r) { r.classList.add("is-visible"); }); el.classList.add("is-visible"); }
      });
      if (vacio) vacio.hidden = visibles > 0;
    });
  });
})();

// Visor de fotos en la página de cada obra: se abre en grande, con flechas y se cierra con la X o Esc.
(function () {
  var fotos = Array.prototype.slice.call(document.querySelectorAll('.proyecto-page__portada, .proyecto-page__galeria img'));
  if (!fotos.length) return;
  var visor = document.createElement('div');
  visor.className = 'visor';
  visor.setAttribute('role', 'dialog');
  visor.setAttribute('aria-modal', 'true');
  visor.setAttribute('aria-label', 'Foto ampliada');
  visor.hidden = true;
  visor.innerHTML =
    '<button class="visor__cerrar" type="button" aria-label="Cerrar">&times;</button>' +
    '<button class="visor__flecha visor__flecha--ant" type="button" aria-label="Foto anterior">&#8249;</button>' +
    '<img class="visor__img" alt="">' +
    '<button class="visor__flecha visor__flecha--sig" type="button" aria-label="Foto siguiente">&#8250;</button>' +
    '<p class="visor__contador"></p>';
  document.body.appendChild(visor);
  var img = visor.querySelector('.visor__img');
  var contador = visor.querySelector('.visor__contador');
  var actual = 0, ultimoFoco = null;
  function mostrar(i) {
    actual = (i + fotos.length) % fotos.length;
    img.src = fotos[actual].currentSrc || fotos[actual].src;
    img.alt = fotos[actual].alt;
    contador.textContent = (actual + 1) + ' / ' + fotos.length;
  }
  function abrir(i) {
    ultimoFoco = document.activeElement;
    mostrar(i);
    visor.hidden = false;
    document.documentElement.classList.add('visor-abierto');
    visor.querySelector('.visor__cerrar').focus();
  }
  function cerrar() {
    visor.hidden = true;
    document.documentElement.classList.remove('visor-abierto');
    if (ultimoFoco) ultimoFoco.focus();
  }
  fotos.forEach(function (f, i) {
    f.classList.add('ampliable');
    f.tabIndex = 0;
    f.addEventListener('click', function () { abrir(i); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(i); } });
  });
  var sola = fotos.length < 2;
  visor.querySelectorAll('.visor__flecha').forEach(function (b) { b.hidden = sola; });
  visor.querySelector('.visor__cerrar').addEventListener('click', cerrar);
  visor.querySelector('.visor__flecha--ant').addEventListener('click', function (e) { e.stopPropagation(); mostrar(actual - 1); });
  visor.querySelector('.visor__flecha--sig').addEventListener('click', function (e) { e.stopPropagation(); mostrar(actual + 1); });
  visor.addEventListener('click', function (e) { if (e.target === visor) cerrar(); });
  document.addEventListener('keydown', function (e) {
    if (visor.hidden) return;
    if (e.key === 'Escape') cerrar();
    else if (e.key === 'ArrowLeft' && !sola) mostrar(actual - 1);
    else if (e.key === 'ArrowRight' && !sola) mostrar(actual + 1);
  });
  var x0 = null;
  visor.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener('touchend', function (e) {
    if (x0 === null || sola) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
  });
})();
