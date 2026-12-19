/* =========================================================
   Carta · lógica de escenas, fotos, ficha, carta y efectos
   ========================================================= */
(() => {
  "use strict";

  const C = window.CARTA || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibrar = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };
  const lista = (v) => (Array.isArray(v) ? v : []);
  const texto = (v) => (typeof v === "string" ? v : "");
  const elem = (tag, clase, contenido) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (contenido != null) el.textContent = contenido;
    return el;
  };

  /* ---------- Retrasos de entrada (data-d) ----------
     Se ponen desde acá y no con style="" en el HTML para que la
     política de seguridad (CSP) no necesite permitir estilos inline. */
  $$("[data-d]").forEach((el) => el.style.setProperty("--d", (parseFloat(el.dataset.d) || 0) + "s"));

  /* ---------- Rellenar textos desde contenido.js ---------- */
  const leer = (ruta) => ruta.split(".").reduce((o, k) => (o == null ? o : o[k]), C);
  $$("[data-campo]").forEach((el) => {
    const v = leer(el.dataset.campo);
    if ((typeof v === "string" && v !== "") || typeof v === "number") el.textContent = v;
  });
  if (C.para) document.title = `Una carta para ${C.para}`;

  /* ---------- Escenas ---------- */
  const escenas = {};
  $$(".escena").forEach((el) => {
    escenas[el.id.replace("escena-", "")] = el;
    el.tabIndex = -1;
  });
  const anuncio = $("#anuncio");
  let actual = "sobre";
  let cambiando = false;
  document.body.dataset.escena = actual;

  const alEntrar = {};
  const alSalir = {};

  function ir(nombre) {
    if (cambiando || nombre === actual || !escenas[nombre]) return;
    cambiando = true;
    if (alSalir[actual]) alSalir[actual]();
    const vieja = escenas[actual];
    const nueva = escenas[nombre];
    vieja.classList.add("saliendo");
    vieja.classList.remove("activa");
    actual = nombre;
    document.body.dataset.escena = nombre;
    nueva.classList.remove("saliendo");
    requestAnimationFrame(() => {
      nueva.classList.add("activa");
      nueva.focus({ preventScroll: true });
      anuncio.textContent = nueva.getAttribute("aria-label") || "";
      if (alEntrar[nombre]) alEntrar[nombre]();
    });
    setTimeout(() => {
      vieja.classList.remove("saliendo");
      cambiando = false;
    }, 900);
  }

  // Efectos que corren antes de cambiar de escena; devuelven la espera en ms
  const efectos = {
    cortar() {
      $("#entrada").classList.add("cortada");
      vibrar([10, 40, 10]);
      return reducido ? 0 : 750;
    },
  };

  // Botones con data-ir
  $$("[data-ir]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (cambiando) return;
      onda(e, b);
      vibrar();
      const efecto = efectos[b.dataset.efecto];
      const espera = efecto ? efecto() : reducido ? 0 : 260;
      setTimeout(() => ir(b.dataset.ir), espera);
    })
  );

  function onda(e, el) {
    if (!el.classList.contains("boton")) return;
    const r = el.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const s = elem("span", "onda");
    s.style.width = s.style.height = d + "px";
    s.style.left = (e.clientX || r.left + r.width / 2) - r.left - d / 2 + "px";
    s.style.top = (e.clientY || r.top + r.height / 2) - r.top - d / 2 + "px";
    el.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }

  // Imagen con marco vacío si no carga
  const iconoCamara =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.8l1.4-2h6.6l1.4 2h1.8A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.8"/></svg>';
  function ponerFoto(marco, src, alt, etiquetaVacia, alCargar) {
    const vacia = elem("div", "foto-vacia");
    vacia.innerHTML = iconoCamara;
    vacia.appendChild(elem("small", null, etiquetaVacia));
    marco.appendChild(vacia);
    if (!src) return;
    const img = new Image();
    img.alt = alt;
    img.decoding = "async";
    img.draggable = false;
    img.onload = () => {
      img.classList.add("cargada");
      vacia.remove();
      if (alCargar) alCargar(img);
    };
    img.onerror = () => img.remove();
    img.src = src;
    marco.appendChild(img);
  }

  /* ---------- 1 · Sobre ---------- */
  const sobre = $("#sobre");
  sobre.addEventListener("click", () => {
    if (sobre.classList.contains("abierto")) return;
    sobre.classList.add("abierto");
    vibrar(15);
    musica.iniciar();
    chispas.estallido(sobre);
    setTimeout(() => ir("entrada"), reducido ? 300 : 1700);
  });

  /* ---------- 2 · Entrada ---------- */
  const datos = $("#entrada-datos");
  lista(C.entrada && C.entrada.datos).forEach((par) => {
    if (!Array.isArray(par)) return;
    const caja = elem("div");
    caja.append(elem("dt", null, texto(par[0])), elem("dd", null, texto(par[1])));
    datos.appendChild(caja);
  });
  alEntrar.entrada = () => $("#entrada").classList.remove("cortada");

  /* ---------- 3 · Fotos (figuritas) ---------- */
  const fotos = lista(C.fotos).filter((f) => f && typeof f === "object");
  const mesa = $("#mesa");
  const progreso = $("#progreso");
  const contador = $("#contador");
  const tocaFotos = $("#toca-fotos");
  const escFotos = escenas.fotos;
  const cargadas = [];
  const salidasDerecha = new Set();
  let iFoto = 0;

  const tarjetas = fotos.map((f, i) => {
    const el = elem("figure", "figurita");
    const r = Math.random() * 6 - 3;
    el.style.setProperty("--r", r.toFixed(2) + "deg");
    el.style.setProperty("--r-sign", r >= 0 ? 1 : -1);

    const cabeza = elem("div", "figurita-cabeza");
    cabeza.append(elem("span", "figurita-num", String(i + 1).padStart(2, "0")), elem("span", "figurita-escudo"));
    cabeza.lastChild.setAttribute("aria-hidden", "true");
    const marco = elem("div", "figurita-marco");
    const pie = elem("figcaption", "figurita-texto", texto(f.texto));
    el.append(cabeza, marco, pie);

    ponerFoto(marco, texto(f.src), texto(f.texto) || `Foto ${i + 1}`, `foto ${i + 1}`, (img) => {
      // el marco toma la forma de la foto (horizontal o vertical)
      marco.style.setProperty("--ar", (img.naturalWidth / img.naturalHeight).toFixed(3));
      cargadas[i] = f.src;
    });
    mesa.appendChild(el);

    const barra = elem("span");
    barra.appendChild(elem("i"));
    progreso.appendChild(barra);
    return el;
  });

  function pintarFotos() {
    tarjetas.forEach((t, i) => {
      t.classList.remove("actual", "siguiente", "pasada", "hacia-derecha", "arrastrando");
      t.style.setProperty("--dx", 0);
      if (i < iFoto) t.classList.add("pasada");
      else if (i === iFoto) t.classList.add("actual");
      else if (i === iFoto + 1) t.classList.add("siguiente");
      if (i < iFoto && salidasDerecha.has(i)) t.classList.add("hacia-derecha");
      t.setAttribute("aria-hidden", i === iFoto ? "false" : "true");
    });
    $$("span", progreso).forEach((b, i) => {
      b.classList.toggle("hecho", i < iFoto);
      b.classList.toggle("actual", i === iFoto);
    });
    contador.textContent = fotos.length ? `${iFoto + 1}/${fotos.length}` : "";
  }

  // dir: 1 adelante, -1 atrás. haciaDerecha: hacia dónde sale volando.
  function moverFoto(dir, haciaDerecha = false) {
    if (actual !== "fotos" || cambiando) return;
    tocaFotos.classList.add("oculta");
    vibrar();
    if (dir > 0) {
      if (haciaDerecha) salidasDerecha.add(iFoto); else salidasDerecha.delete(iFoto);
      if (iFoto >= fotos.length - 1) {
        const t = tarjetas[iFoto];
        t.classList.remove("actual", "arrastrando");
        t.classList.add("pasada");
        t.classList.toggle("hacia-derecha", haciaDerecha);
        return ir("antes");
      }
    } else if (iFoto === 0) {
      return;
    }
    iFoto += dir;
    pintarFotos();
  }

  $$(".zona").forEach((z) => {
    z.addEventListener("click", () => moverFoto(+z.dataset.dir));
    z.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); moverFoto(+z.dataset.dir); }
    });
  });

  // Arrastrar la figurita: si se suelta lejos, sale volando
  const UMBRAL = 70;
  let arrastre = null;
  let deslizo = false;
  escFotos.addEventListener("pointerdown", (e) => {
    if (actual !== "fotos" || cambiando || !tarjetas[iFoto]) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    arrastre = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, activo: false };
  });
  escFotos.addEventListener("pointermove", (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const dx = e.clientX - arrastre.x0;
    const dy = e.clientY - arrastre.y0;
    if (!arrastre.activo) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
      arrastre.activo = true;
      try { escFotos.setPointerCapture(e.pointerId); } catch (_) {}
      tarjetas[iFoto].classList.add("arrastrando");
      tocaFotos.classList.add("oculta");
    }
    arrastre.dx = dx;
    tarjetas[iFoto].style.setProperty("--dx", dx.toFixed(1));
  });
  function soltar(e) {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const { activo, dx } = arrastre;
    arrastre = null;
    if (!activo) return;
    deslizo = true;
    setTimeout(() => (deslizo = false), 50);
    if (e.type !== "pointercancel" && Math.abs(dx) > UMBRAL) {
      moverFoto(1, dx > 0);
    } else {
      const t = tarjetas[iFoto];
      t.classList.remove("arrastrando");
      t.style.setProperty("--dx", 0);
    }
  }
  escFotos.addEventListener("pointerup", soltar);
  escFotos.addEventListener("pointercancel", soltar);
  escFotos.addEventListener("click", (e) => { if (deslizo) { e.stopPropagation(); deslizo = false; } }, true);

  document.addEventListener("keydown", (e) => {
    if (actual !== "fotos") return;
    if (e.key === "ArrowRight") moverFoto(1);
    if (e.key === "ArrowLeft") moverFoto(-1);
  });

  alEntrar.fotos = () => {
    if (!fotos.length) return setTimeout(() => ir("antes"), 950);
    pintarFotos();
  };

  /* ---------- 4 · Antes y ahora ---------- */
  const AA = C.antesAhora || {};
  const comparacion = $("#comparacion");
  const pieTiempo = $(".pie-tiempo");
  const btnAntes = $("#btn-antes");
  ponerFoto($("#marco-antes"), texto(AA.antes && AA.antes.src), "Nosotros de chicos", "antes");
  ponerFoto($("#marco-ahora"), texto(AA.ahora && AA.ahora.src), "Nosotros ahora", "ahora");
  let pasoAA = 0;
  let relojAA = null;

  function siguientePasoAA() {
    clearTimeout(relojAA);
    if (pasoAA >= 3) return;
    pasoAA++;
    if (pasoAA <= 2) comparacion.classList.add("paso" + pasoAA);
    if (pasoAA === 2) vibrar(12);
    if (pasoAA === 3) {
      pieTiempo.classList.add("visible");
      setTimeout(() => btnAntes.classList.remove("boton-oculto"), reducido ? 0 : 500);
      return;
    }
    relojAA = setTimeout(siguientePasoAA, reducido ? 400 : pasoAA === 1 ? 1500 : 1300);
  }
  alEntrar.antes = () => {
    pasoAA = 0;
    comparacion.classList.remove("paso1", "paso2");
    pieTiempo.classList.remove("visible");
    btnAntes.classList.add("boton-oculto");
    relojAA = setTimeout(siguientePasoAA, reducido ? 100 : 500);
  };
  alSalir.antes = () => clearTimeout(relojAA);
  escenas.antes.addEventListener("click", () => {
    if (actual === "antes" && pasoAA > 0) siguientePasoAA();
  });

  /* ---------- 5 · Ficha técnica ---------- */
  const F = C.ficha || {};
  const cajaStats = $("#stats");
  const fichaGeneral = $("#ficha-general");
  const generalNum = $("#general-num");
  const btnFicha = $("#btn-ficha");
  const relojesFicha = [];
  const stats = lista(F.stats)
    .filter((s) => s && typeof s.nombre === "string")
    .map((s) => {
      const valor = Math.max(0, Math.min(100, Number(s.valor) || 0));
      const li = elem("li", "stat");
      const num = elem("span", "stat-valor", "0");
      const barra = elem("span", "stat-barra");
      const relleno = elem("i");
      barra.appendChild(relleno);
      li.style.setProperty("--v", valor);
      li.append(elem("span", "stat-nombre", s.nombre), num, barra);
      if (typeof s.nota === "string" && s.nota) {
        li.classList.add("picante");
        li.appendChild(elem("small", "stat-nota", s.nota));
      }
      cajaStats.appendChild(li);
      return { li, num, valor, corto: texto(s.corto) || s.nombre.slice(0, 3) };
    });

  function contar(el, hasta, ms) {
    if (reducido) { el.textContent = hasta; return; }
    const escena = actual;
    const t0 = performance.now();
    const paso = (ahora) => {
      const p = Math.min(1, (ahora - t0) / ms);
      el.textContent = Math.round(hasta * (1 - Math.pow(1 - p, 3)));
      if (p < 1 && actual === escena) requestAnimationFrame(paso);
      else el.textContent = hasta;
    };
    requestAnimationFrame(paso);
  }

  alEntrar.ficha = () => {
    relojesFicha.forEach(clearTimeout);
    relojesFicha.length = 0;
    btnFicha.classList.add("boton-oculto");
    fichaGeneral.classList.remove("visible");
    generalNum.textContent = "0";
    stats.forEach((s) => { s.li.classList.remove("lleno"); s.num.textContent = "0"; });
    const base = reducido ? 0 : 900;
    const paso = reducido ? 0 : 420;
    stats.forEach((s, i) => {
      relojesFicha.push(setTimeout(() => {
        s.li.classList.add("lleno");
        contar(s.num, s.valor, 1000);
        vibrar(5);
      }, base + i * paso));
    });
    const fin = base + stats.length * paso + (reducido ? 0 : 700);
    relojesFicha.push(setTimeout(() => {
      generalNum.textContent = Number(F.general) || "";
      fichaGeneral.classList.add("visible");
      vibrar(15);
    }, fin));
    relojesFicha.push(setTimeout(() => btnFicha.classList.remove("boton-oculto"), fin + (reducido ? 0 : 600)));
  };
  alSalir.ficha = () => relojesFicha.forEach(clearTimeout);

  /* ---------- 5 bis · Carta TOTY ---------- */
  const T = C.toty || {};
  const toty = $("#toty");
  const totyEscenario = $(".toty-escenario");
  const totyGiro = $(".toty-giro");
  const totyGeneral = $("#toty-general");
  const totyFoto = $("#toty-foto");
  const btnToty = $("#btn-toty");
  const relojesToty = [];
  if (texto(T.foto)) totyFoto.src = T.foto; else totyFoto.remove();
  if (texto(T.logo)) $("#toty-logo").src = T.logo; else $(".toty-escudo").remove();
  const totyStats = stats.map((s) => {
    const fila = elem("span", "toty-stat");
    const num = elem("b", null, "0");
    fila.append(num, elem("i", null, s.corto));
    $("#toty-stats").appendChild(fila);
    return { fila, num, valor: s.valor };
  });
  toty.setAttribute("aria-label", `Carta de ${texto(T.nombre)}, valoración ${Number(F.general) || ""}. Tocá para girarla`);

  alEntrar.toty = () => {
    const luego = (fn, ms) => relojesToty.push(setTimeout(fn, reducido ? 0 : ms));
    relojesToty.length = 0;
    totyEscenario.classList.remove("viva");
    btnToty.classList.add("boton-oculto");
    totyGeneral.textContent = "0";
    totyStats.forEach((s) => { s.fila.classList.remove("lleno"); s.num.textContent = "0"; });
    totyGiro.className = "toty-giro puesta entrando";
    luego(() => {
      totyEscenario.classList.add("viva");
      chispas.estallido(toty);
      vibrar([15, 40, 25]);
      contar(totyGeneral, Number(F.general) || 0, 1100);
    }, 1700);
    totyStats.forEach((s, i) => luego(() => {
      s.fila.classList.add("lleno");
      contar(s.num, s.valor, 600);
      vibrar(5);
    }, 2500 + i * 220));
    luego(() => btnToty.classList.remove("boton-oculto"), 2900 + totyStats.length * 220);
  };
  alSalir.toty = () => relojesToty.forEach(clearTimeout);
  totyGiro.addEventListener("animationend", (e) => {
    if (e.target === totyGiro) totyGiro.classList.remove("entrando", "girando");
  });

  // Se inclina siguiendo el dedo; un toque la hace girar
  let toqueToty = null;
  toty.addEventListener("pointerdown", (e) => {
    toqueToty = { x: e.clientX, y: e.clientY, activo: true, movio: false };
    try { toty.setPointerCapture(e.pointerId); } catch (_) {}
  });
  toty.addEventListener("pointermove", (e) => {
    if (!toqueToty || !toqueToty.activo || reducido) return;
    const dx = e.clientX - toqueToty.x;
    const dy = e.clientY - toqueToty.y;
    if (!toqueToty.movio && Math.hypot(dx, dy) < 8) return;
    toqueToty.movio = true;
    toty.classList.add("tocando");
    const tope = (v, m) => Math.max(-m, Math.min(m, v));
    toty.style.setProperty("--ry", tope(dx * 0.3, 40).toFixed(1));
    toty.style.setProperty("--rx", tope(dy * -0.2, 25).toFixed(1));
  });
  ["pointerup", "pointercancel"].forEach((tipo) => toty.addEventListener(tipo, () => {
    if (toqueToty) toqueToty.activo = false;
    toty.classList.remove("tocando");
    toty.style.setProperty("--ry", 0);
    toty.style.setProperty("--rx", 0);
  }));
  toty.addEventListener("click", () => {
    const arrastro = toqueToty && toqueToty.movio;
    toqueToty = null;
    if (arrastro || reducido || !totyEscenario.classList.contains("viva")) return;
    totyGiro.classList.remove("entrando");
    totyGiro.classList.add("girando");
    chispas.estallido(toty);
    vibrar(12);
  });

  /* ---------- 7 · Carta ---------- */
  const cuerpo = $("#cuerpo-carta");
  lista(C.carta && C.carta.parrafos).forEach((item) => {
    if (typeof item === "string") {
      cuerpo.appendChild(elem("p", "revela", item));
    } else if (item && typeof item.cita === "string") {
      const bq = elem("blockquote", "cita revela");
      bq.appendChild(elem("p", null, item.cita));
      if (typeof item.ref === "string" && item.ref) bq.appendChild(elem("cite", null, item.ref));
      cuerpo.appendChild(bq);
    }
  });
  if (!(C.carta && C.carta.posdata)) $("#posdata").remove();
  try {
    $("#fecha").textContent = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  } catch (_) {}

  const escCarta = escenas.carta;
  const pistaScroll = $("#scroll-pista");
  let observador = null;

  alEntrar.carta = () => {
    escCarta.scrollTop = 0;
    pistaScroll.classList.remove("oculta");
    const revelables = $$(".revela", escCarta);
    revelables.forEach((el) => el.classList.remove("visible"));
    if (observador) observador.disconnect();
    if (!("IntersectionObserver" in window)) {
      revelables.forEach((el) => el.classList.add("visible"));
      return;
    }
    observador = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          observador.unobserve(en.target);
        }
      });
    }, { root: escCarta, threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    setTimeout(() => revelables.forEach((el) => observador.observe(el)), reducido ? 0 : 1100);
  };
  escCarta.addEventListener("scroll", () => {
    if (escCarta.scrollTop > 40) pistaScroll.classList.add("oculta");
  }, { passive: true });

  /* ---------- 8 · Final: gol ---------- */
  const escFinal = escenas.final;
  const flotantes = $("#flotantes");
  const arco = $("#arco");
  const pelota = $("#pelota");
  const tocaFinal = $("#toca-final");
  // abajo, lejos del texto principal
  const lugares = [[2, 60], [74, 62], [5, 79], [71, 81]];
  let relojGol = null;

  function armarFlotantes() {
    flotantes.textContent = "";
    cargadas.filter(Boolean).slice(0, lugares.length).forEach((src, i) => {
      const m = elem("div", "mini");
      const [x, y] = lugares[i];
      m.style.setProperty("--x", x + Math.random() * 5 + "%");
      m.style.setProperty("--y", y + Math.random() * 4 + "%");
      m.style.setProperty("--r", (Math.random() * 24 - 12).toFixed(1) + "deg");
      m.style.setProperty("--dur", (7 + Math.random() * 5).toFixed(1) + "s");
      m.style.setProperty("--del", (1.6 + i * 0.25).toFixed(2) + "s");
      const img = new Image();
      img.alt = "";
      img.src = src;
      img.draggable = false;
      m.appendChild(img);
      flotantes.appendChild(m);
    });
  }

  // Calcula hacia dónde va la pelota (centro del arco) y la patea
  function patear() {
    clearTimeout(relojGol);
    pelota.classList.remove("pateada", "lista");
    pelota.style.setProperty("--kx", "0px");
    void pelota.offsetWidth; // reinicia la animación
    const a = arco.getBoundingClientRect();
    const p = pelota.getBoundingClientRect();
    const dx = (Math.random() - 0.5) * a.width * 0.5;
    pelota.style.setProperty("--kx", (a.left + a.width / 2 + dx - (p.left + p.width / 2)).toFixed(0) + "px");
    pelota.style.setProperty("--ky", (a.top + a.height * 0.55 - (p.top + p.height / 2)).toFixed(0) + "px");
    pelota.classList.add("pateada");
    vibrar(10);
    relojGol = setTimeout(() => {
      arco.classList.remove("gol");
      void arco.offsetWidth;
      arco.classList.add("gol");
      escFinal.classList.add("golazo");
      vibrar([20, 60, 20]);
      const r = arco.getBoundingClientRect();
      confeti.estallido(r.left + r.width / 2, r.top + r.height / 2, 60);
      confeti.lanzar();
    }, reducido ? 0 : 950);
  }

  alEntrar.final = () => {
    escFinal.classList.remove("golazo");
    arco.classList.remove("gol");
    pelota.classList.remove("pateada");
    pelota.classList.add("lista");
    tocaFinal.classList.remove("oculta");
    armarFlotantes();
    relojGol = setTimeout(patear, reducido ? 0 : 1300);
  };
  alSalir.final = () => clearTimeout(relojGol);

  pelota.addEventListener("click", (e) => {
    e.stopPropagation();
    if (actual !== "final") return;
    tocaFinal.classList.add("oculta");
    patear();
  });

  /* ---------- Toques: saltan fotos y, cada tanto, un dibujo ---------- */
  const SVG_PELOTA = $("#pelota svg").outerHTML;
  const SVG_PIZZA =
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<circle cx="32" cy="32" r="30" fill="#e3a14a"/><circle cx="32" cy="32" r="30" fill="none" stroke="#c27f2c" stroke-width="2"/>' +
    '<circle cx="32" cy="32" r="24.5" fill="#d8412b"/><circle cx="32" cy="32" r="23" fill="#f6d36b"/>' +
    '<path d="M32 9v46M9 32h46M15.7 15.7l32.6 32.6M48.3 15.7L15.7 48.3" stroke="#d9a646" stroke-width="1.3" opacity=".7"/>' +
    '<g fill="#b8261d"><circle cx="24" cy="21" r="4.2"/><circle cx="41" cy="23" r="4.2"/><circle cx="29" cy="38" r="4.2"/><circle cx="44" cy="41" r="3.6"/><circle cx="19" cy="39" r="3.2"/></g>' +
    '<g fill="#2f8f3e"><ellipse cx="34" cy="29" rx="3.4" ry="1.7" transform="rotate(30 34 29)"/><ellipse cx="22" cy="30" rx="3.2" ry="1.6" transform="rotate(-25 22 30)"/><ellipse cx="38" cy="47" rx="3.2" ry="1.6" transform="rotate(15 38 47)"/></g>' +
    "</svg>";
  const SVG_GALLINA =
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M27 52v8m-4 0h7M35 52v8m-3 0h7" stroke="#e8862e" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
    '<g fill="#ce2b37"><circle cx="39.5" cy="9" r="3.6"/><circle cx="44.5" cy="6.5" r="3.9"/><circle cx="49" cy="9.5" r="3.2"/><ellipse cx="52.5" cy="24.5" rx="2.6" ry="4"/></g>' +
    '<path d="M50 14l9.5 4-9 4z" fill="#f09a2f"/>' +
    '<path d="M9 35C4 24 6 15 13 13c0 4 3 5 5 8 4 6 9 7 13 5 4-2 5-7 6-12 1.500-8 14-8 15 1 1 8 3 15 1 23-3 12-13 16-23 16C18 54 12 46 9 35z" fill="#fffaf3" stroke="#5b3a33" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M18 36c7-5 17-3 21 3-3 9-17 10-21-3z" fill="#f6cdb8" stroke="#5b3a33" stroke-width="1.6"/>' +
    '<circle cx="46" cy="15" r="2" fill="#2a1a18"/></svg>';
  const SVG_HUEVO =
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M32 4c13 0 22 19 22 33a22 23 0 0 1-44 0C10 23 19 4 32 4z" fill="#f4c6a3" stroke="#b97f5c" stroke-width="2"/>' +
    '<path d="M20 34c0-9 4-17 9-20" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/></svg>';
  // con su mandarina en la cabeza
  const SVG_CAPIBARA =
    '<svg viewBox="0 0 72 64" aria-hidden="true">' +
    '<path d="M15 46v13h7V48M39 47v12h7V45" fill="#8a5a38" stroke="#553420" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M5 41C3 27 14 22 27 22c8 0 12-1 16-5 4-4 11-5 17-2 6 2 9 7 8 13-1 6-6 8-13 8-1 9-6 14-15 15H18C10 51 6 48 5 41z" fill="#b57f54" stroke="#553420" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M62 17c4 2 6 6 5 11-1 4-4 6-8 6-2-5-1-12 3-17z" fill="#8a5a38"/>' +
    '<ellipse cx="44" cy="17" rx="3.2" ry="4" fill="#8a5a38" stroke="#553420" stroke-width="1.5"/>' +
    '<circle cx="53" cy="21" r="1.9" fill="#22140c"/>' +
    '<circle cx="51" cy="8.5" r="5" fill="#f5962a" stroke="#c46a12" stroke-width="1.3"/><path d="M51 4c1-3 4-3 5-2-1 2-3 3-5 2z" fill="#3f8f3f"/></svg>';
  const lanzados = $("#lanzados");
  // lo "principal" de cada pantalla: ahí un toque hace lo suyo, no lanza nada
  const PRINCIPAL = "button, a, [role='button'], .sobre, .entrada, .figurita, .ficha, .toty, .papel, .arco, .comparacion";
  const azar = (min, max) => min + Math.random() * (max - min);

  // Fotos extra: mezcladas, y se cargan de a pocas por adelantado
  const porCargar = lista(C.extras).filter((s) => typeof s === "string" && s);
  for (let i = porCargar.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [porCargar[i], porCargar[j]] = [porCargar[j], porCargar[i]];
  }
  const extrasListas = [];
  function cargarExtra() {
    const src = porCargar.shift();
    if (!src) return;
    const img = new Image();
    img.onload = () => extrasListas.unshift(src); // las que no se vieron salen primero
    img.onerror = cargarExtra;
    img.src = src;
  }
  setTimeout(() => { for (let i = 0; i < 6; i++) cargarExtra(); }, 2500);

  const DIBUJOS = {
    pizza: { svg: SVG_PIZZA, tam: [44, 62], gira: true },
    pelota: { svg: SVG_PELOTA, tam: [42, 58], gira: true },
    gallina: { svg: SVG_GALLINA, tam: [66, 82], gira: false },
    capibara: { svg: SVG_CAPIBARA, tam: [74, 92], gira: false },
    huevo: { svg: SVG_HUEVO, tam: [22, 30], gira: true }, // solo sale con la gallina
  };
  // cada uno sale el 10 % de las veces; el 60 % restante son fotos
  const SORTEO = ["pizza", "pelota", "gallina", "capibara"];
  const PROB_DIBUJO = 0.1;

  function agregar(tipo, x, y, vars) {
    const cosa = elem("div", "lanzado lanzado-" + tipo);
    const dentro = elem("span");
    cosa.appendChild(dentro);
    cosa.style.left = x + "px";
    cosa.style.top = y + "px";
    Object.keys(vars).forEach((k) => cosa.style.setProperty("--" + k, vars[k]));
    cosa.addEventListener("animationend", (e) => { if (e.target === cosa) cosa.remove(); });
    lanzados.appendChild(cosa);
    while (lanzados.children.length > 24) lanzados.firstChild.remove();
    return dentro;
  }

  function lanzarDibujo(tipo, x, y, propias) {
    const d = DIBUJOS[tipo];
    const signo = Math.random() < 0.5 ? -1 : 1;
    agregar(tipo, x, y, Object.assign({
      tam: azar(d.tam[0], d.tam[1]).toFixed(0) + "px",
      vx: azar(-120, 120).toFixed(0) + "px",
      alto: azar(-260, -160).toFixed(0) + "px",
      rot: (signo * (d.gira ? azar(360, 720) : azar(10, 28))).toFixed(0) + "deg",
      dur: (d.gira ? azar(1.4, 1.9) : azar(1.9, 2.3)).toFixed(2) + "s",
    }, propias)).innerHTML = d.svg;
  }

  function lanzarFoto(x, y) {
    const src = extrasListas.shift();
    extrasListas.push(src);
    cargarExtra();
    const img = new Image();
    img.alt = "";
    img.draggable = false;
    img.src = src;
    agregar("foto", x, y, {
      vx: azar(-60, 60).toFixed(0) + "px",
      alto: azar(-200, -120).toFixed(0) + "px",
      rot: azar(-25, 25).toFixed(0) + "deg",
      dur: azar(2.6, 3.1).toFixed(2) + "s",
    }).appendChild(img);
  }

  function lanzar(x, y) {
    let tipo = SORTEO[Math.floor(Math.random() / PROB_DIBUJO)];
    if (!tipo && !extrasListas.length) tipo = SORTEO[(Math.random() * SORTEO.length) | 0];
    vibrar(6);
    if (!tipo) { lanzarFoto(x, y); return; }
    lanzarDibujo(tipo, x, y);
    if (tipo !== "gallina") return;
    // la gallina va poniendo huevos
    const huevos = 2 + ((Math.random() * 2) | 0);
    for (let i = 0; i < huevos; i++) {
      lanzarDibujo("huevo", x + azar(-14, 14), y - 20, {
        espera: (0.25 + i * 0.2).toFixed(2) + "s",
        alto: azar(-110, -50).toFixed(0) + "px",
        vx: azar(-90, 90).toFixed(0) + "px",
      });
    }
  }

  document.addEventListener("click", (e) => {
    if (reducido || actual === "fotos" || e.target.closest(PRINCIPAL)) return;
    lanzar(e.clientX, e.clientY);
    if (actual === "final") confeti.estallido(e.clientX, e.clientY, 14);
  });

  alEntrar.sobre = () => {
    sobre.classList.remove("abierto");
    iFoto = 0;
    salidasDerecha.clear();
    tocaFotos.classList.remove("oculta");
    confeti.parar();
  };

  /* ---------- Música opcional ---------- */
  const musica = (() => {
    const audio = $("#audio");
    const btn = $("#btn-musica");
    let hay = false;
    if (typeof C.musica === "string" && C.musica) { audio.src = C.musica; hay = true; }
    btn.addEventListener("click", () => {
      audio.muted = !audio.muted;
      btn.classList.toggle("muteado", audio.muted);
      btn.setAttribute("aria-label", audio.muted ? "Activar música" : "Silenciar música");
    });
    return {
      iniciar() {
        if (!hay || !audio.paused) return;
        audio.volume = 0;
        audio.play().then(() => {
          btn.hidden = false;
          let v = 0;
          const sube = setInterval(() => {
            v = Math.min(0.6, v + 0.03);
            audio.volume = v;
            if (v >= 0.6) clearInterval(sube);
          }, 120);
        }).catch(() => {});
      },
    };
  })();

  /* ---------- Partículas de fondo (motitas de luz) ---------- */
  const lienzo = $("#particulas");
  const ctx = lienzo.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  let puntos = [];
  const estallidos = [];

  function medir() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    lienzo.width = W * DPR; lienzo.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(40, (W * H) / 18000));
    puntos = Array.from({ length: n }, () => nuevoPunto(true));
    confeti.medir();
  }
  function nuevoPunto(inicio) {
    return {
      x: Math.random() * W,
      y: inicio ? Math.random() * H : H + 10,
      r: Math.random() * 2 + 0.6,
      v: Math.random() * 0.25 + 0.08,
      fase: Math.random() * Math.PI * 2,
      a: Math.random() * 0.5 + 0.35,
    };
  }

  const chispas = {
    estallido(el) {
      if (reducido) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.52;
      for (let i = 0; i < 40; i++) {
        const ang = Math.random() * Math.PI * 2;
        const vel = Math.random() * 5 + 2;
        estallidos.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 2,
          vida: 1, r: Math.random() * 2.5 + 1.2,
          c: ["255,255,255", "240,110,90", "246,180,14"][(Math.random() * 3) | 0],
        });
      }
    },
  };

  let t = 0;
  let girando = false;
  function animar() {
    t += 0.016;
    ctx.clearRect(0, 0, W, H);
    for (const p of puntos) {
      p.y -= p.v;
      p.x += Math.sin(t + p.fase) * 0.15;
      if (p.y < -10) Object.assign(p, nuevoPunto(false));
      const brillo = p.a * (0.6 + 0.4 * Math.sin(t * 2 + p.fase));
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${brillo})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = estallidos.length - 1; i >= 0; i--) {
      const s = estallidos[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.12; s.vx *= 0.98; s.vida -= 0.018;
      if (s.vida <= 0) { estallidos.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.c}, ${s.vida})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    confeti.dibujar();
    if (document.hidden) { girando = false; return; }
    requestAnimationFrame(animar);
  }
  function arrancar() {
    if (girando || document.hidden) return;
    girando = true;
    requestAnimationFrame(animar);
  }
  document.addEventListener("visibilitychange", arrancar);

  /* ---------- Papelitos (como en la cancha) ---------- */
  const confeti = (() => {
    const cv = $("#confeti");
    const c = cv.getContext("2d");
    let piezas = [];
    const colores = ["#ffffff", "#ffffff", "#f2917c", "#ffb86b", "#e58fb0", "#009246", "#ce2b37"];
    const MAX = 500;
    const color = () => colores[(Math.random() * colores.length) | 0];
    const papelito = (x, y, vx, vy, g) => ({
      x, y, vx, vy, g,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25,
      giro: Math.random() * 6, vg: Math.random() * 0.2 + 0.05,
      w: Math.random() * 7 + 5, h: Math.random() * 5 + 4,
      col: color(), vida: 1, fase: Math.random() * 6,
    });
    return {
      medir() {
        cv.width = W * DPR; cv.height = H * DPR;
        c.setTransform(DPR, 0, 0, DPR, 0, 0);
      },
      // lluvia de papelitos desde arriba, como cuando sale el equipo
      lanzar() {
        if (reducido) return;
        const n = Math.min(170, Math.round(W / 2.4));
        for (let i = 0; i < n && piezas.length < MAX; i++) {
          piezas.push(papelito(Math.random() * W, -20 - Math.random() * H * 0.8, (Math.random() - 0.5) * 1.2, Math.random() * 1.5 + 1, 0.02));
        }
      },
      // ramillete que sale de un punto
      estallido(x, y, n) {
        const cant = reducido ? 2 : n;
        for (let i = 0; i < cant && piezas.length < MAX; i++) {
          const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
          const vel = Math.random() * 6 + 3;
          piezas.push(papelito(x, y, Math.cos(ang) * vel, Math.sin(ang) * vel, 0.18));
        }
      },
      parar() { piezas = []; c.clearRect(0, 0, W, H); },
      dibujar() {
        if (!piezas.length) return;
        c.clearRect(0, 0, W, H);
        for (let i = piezas.length - 1; i >= 0; i--) {
          const p = piezas[i];
          p.vy += p.g; p.vx *= 0.985;
          if (p.vy > 2.2) p.vy = 2.2; // caen planeando
          p.x += p.vx + Math.sin(t * 3 + p.fase) * 0.6;
          p.y += p.vy;
          p.rot += p.vr; p.giro += p.vg;
          if (p.y > H + 30) { piezas.splice(i, 1); continue; }
          c.save();
          c.fillStyle = p.col;
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.scale(1, Math.cos(p.giro)); // efecto de que gira en el aire
          c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          c.restore();
        }
        if (!piezas.length) c.clearRect(0, 0, W, H);
      },
    };
  })();

  let resizeT;
  addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(medir, 150); });
  medir();
  arrancar();
})();
