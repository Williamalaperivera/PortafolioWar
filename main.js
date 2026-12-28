// Idioma (ES / EN) y menú móvil
(function () {
  var raiz = document.documentElement;
  var nodos = document.querySelectorAll("[data-i18n]");
  var meta = document.querySelector('meta[name="description"]');
  var ES = { _title: document.title, _desc: meta.content };
  nodos.forEach(function (n) { ES[n.dataset.i18n] = n.innerHTML; });

  function poner(idioma) {
    var textos = idioma === "en" ? window.EN : ES;
    nodos.forEach(function (n) { n.innerHTML = textos[n.dataset.i18n] || ES[n.dataset.i18n]; });
    document.title = textos._title;
    meta.content = textos._desc;
    raiz.lang = idioma;
    if (window.dividirTitulos) window.dividirTitulos();
    document.querySelectorAll("[data-en-href]").forEach(function (a) {
      if (!a.dataset.esHref) a.dataset.esHref = a.getAttribute("href");
      a.setAttribute("href", idioma === "en" ? a.dataset.enHref : a.dataset.esHref);
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === idioma));
    });
  }

  // Orden: enlace con ?lang=en, elección guardada, idioma del navegador
  var pedido = new URLSearchParams(location.search).get("lang"), guardado = null;
  try { guardado = localStorage.getItem("idioma"); } catch (e) {}
  var navegador = (navigator.language || "es").toLowerCase().indexOf("es") === 0 ? "es" : "en";
  var inicial = [pedido, guardado, navegador].find(function (x) { return x === "es" || x === "en"; });
  if (inicial === "en") poner("en");

  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      poner(b.dataset.lang);
      try { localStorage.setItem("idioma", b.dataset.lang); } catch (e) {}
    });
  });

  var menu = document.getElementById("menu"), abrir = document.querySelector(".abrir");
  function mover(abierto) {
    menu.classList.toggle("abierto", abierto);
    abrir.setAttribute("aria-expanded", String(abierto));
  }
  abrir.addEventListener("click", function () { mover(!menu.classList.contains("abierto")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) mover(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("abierto")) { mover(false); abrir.focus(); }
  });
})();

// Animaciones de entrada y salida. Se omiten si el visitante pidió menos movimiento.
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var raiz = document.documentElement;
  var LETRAS = ".gigante, .nombre, .titular, .caso h3, .real h3, .obra h3, .otros h3, .puente h3, .compania h3, .carrera h3, .google h3, .libre h2, .anios";
  var PALABRAS = ".puesto h4, .logros dt, .cursos strong, .puente dt, .otros dt, .caso dt, .real dt, .grupos h3";
  var BLOQUES = ".cargo, .resumen, .datos, .acciones, .cabeza .enlace, .fotos img, .cuerpo > p, .cuerpo dd, .cuerpo .boton, .obra .foto, .obra p, .obra .enlace, .otros dd, .fichas li, .puente dd, .compania p, .logros dd, .carrera p, .cursos .anio, .cursos strong + span, .insignias li, .google > .boton, .libre li, .contacto .marco > div > p, .contacto .boton, .vias a";

  // Envuelve cada palabra (y cada letra) sin alterar las etiquetas internas
  function dividir(el, porLetra) {
    if (el.querySelector(".pal")) return;
    if (porLetra && /^H\d$/.test(el.tagName)) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    var i = 0;
    (function recorrer(nodo) {
      Array.from(nodo.childNodes).forEach(function (h) {
        if (h.nodeType === 1) return recorrer(h);
        if (h.nodeType !== 3) return;
        var trozo = document.createDocumentFragment();
        h.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) return trozo.appendChild(document.createTextNode(" "));
          var pal = document.createElement("i");
          pal.className = "pal";
          if (porLetra) {
            pal.setAttribute("aria-hidden", "true");
            Array.from(p).forEach(function (l) {
              var let_ = document.createElement("i");
              let_.className = "let";
              let_.style.setProperty("--i", i++);
              let_.textContent = l;
              pal.appendChild(let_);
            });
          } else {
            pal.style.setProperty("--i", i++ * 2);
            pal.textContent = p;
          }
          trozo.appendChild(pal);
        });
        h.replaceWith(trozo);
      });
    })(el);
  }
  window.dividirTitulos = function () {
    document.querySelectorAll(LETRAS).forEach(function (e) { dividir(e, true); });
    document.querySelectorAll(PALABRAS).forEach(function (e) { e.classList.add("por-palabra"); dividir(e, false); });
  };
  window.dividirTitulos();

  var bloques = document.querySelectorAll(BLOQUES);
  bloques.forEach(function (e) {
    var lugar = Array.prototype.indexOf.call(e.parentNode.children, e);
    e.classList.add("entra");
    e.style.setProperty("--n", lugar % 5);
  });
  raiz.classList.add("anima");

  // Entra al aparecer; sale hacia arriba o hacia abajo según por dónde se vaya
  var ojo = new IntersectionObserver(function (lista) {
    lista.forEach(function (x) {
      x.target.classList.toggle("visto", x.isIntersecting);
      if (!x.isIntersecting) x.target.classList.toggle("arriba", x.boundingClientRect.top < innerHeight / 2);
    });
  }, { rootMargin: "-13% 0px -7% 0px" });
  requestAnimationFrame(function () {
    raiz.classList.add("anima-lista");
    document.querySelectorAll(LETRAS + ", " + PALABRAS).forEach(function (e) { ojo.observe(e); });
    bloques.forEach(function (e) { ojo.observe(e); });
  });
})();
