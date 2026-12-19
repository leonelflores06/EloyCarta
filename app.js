/* =========================================================
   Carta · lógica de escenas, fotos, carta y efectos
   ========================================================= */
(() => {
  "use strict";

  const C = window.CARTA || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibrar = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };

  /* ---------- Rellenar textos desde contenido.js ---------- */
  const leer = (ruta) => ruta.split(".").reduce((o, k) => (o == null ? o : o[k]), C);
  $$("[data-campo]").forEach((el) => {
    const v = leer(el.dataset.campo);
    if (v != null && v !== "") el.textContent = v;
  });
  if (C.para) document.title = `Una carta para ${C.para}`;

  /* ---------- Escenas ---------- */
  const escenas = {};
  $$(".escena").forEach((el) => (escenas[el.id.replace("escena-", "")] = el));
  let actual = "sobre";
  let cambiando = false;
  document.body.dataset.escena = actual;

  const alEntrar = {};

  function ir(nombre) {
    if (cambiando || nombre === actual || !escenas[nombre]) return;
    cambiando = true;
    const vieja = escenas[actual];
    const nueva = escenas[nombre];
    vieja.classList.add("saliendo");
    vieja.classList.remove("activa");
    actual = nombre;
    document.body.dataset.escena = nombre;
    nueva.classList.remove("saliendo");
    // pequeño respiro para que la transición se note
    requestAnimationFrame(() => {
      nueva.classList.add("activa");
      if (alEntrar[nombre]) alEntrar[nombre]();
    });
    setTimeout(() => {
      vieja.classList.remove("saliendo");
      cambiando = false;
    }, 900);
  }

  // Botones con data-ir
  $$("[data-ir]").forEach((b) =>
    b.addEventListener("click", (e) => {
      onda(e, b);
      vibrar();
      setTimeout(() => ir(b.dataset.ir), reducido ? 0 : 260);
    })
  );

  // Onda al tocar un botón
  function onda(e, el) {
    if (!el.classList.contains("boton")) return;
    const r = el.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const s = document.createElement("span");
    s.className = "onda";
    s.style.width = s.style.height = d + "px";
    s.style.left = (e.clientX || r.left + r.width / 2) - r.left - d / 2 + "px";
    s.style.top = (e.clientY || r.top + r.height / 2) - r.top - d / 2 + "px";
    el.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }

  /* ---------- 1 · Sobre ---------- */
  const sobre = $("#sobre");
  sobre.addEventListener("click", () => {
    if (sobre.classList.contains("abierto")) return;
    sobre.classList.add("abierto");
    vibrar(15);
    musica.iniciar();
    chispas.estallido(sobre);
    setTimeout(() => ir("invitacion"), reducido ? 300 : 1700);
  });

  /* ---------- 3 · Fotos ---------- */
  const fotos = Array.isArray(C.fotos) ? C.fotos : [];
  const mesa = $("#mesa");
  const progreso = $("#progreso");
  const contador = $("#contador");
  const tocaFotos = $("#toca-fotos");
  let iFoto = 0;
  let direccion = 1;

  const iconoCamara =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.8l1.4-2h6.6l1.4 2h1.8A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.8"/></svg>';

  const tarjetas = fotos.map((f, i) => {
    const el = document.createElement("figure");
    el.className = "polaroid";
    const r = (Math.random() * 6 - 3).toFixed(2);
    el.style.setProperty("--r", r + "deg");
    el.style.setProperty("--r-sign", r >= 0 ? 1 : -1);
    el.innerHTML = `
      <span class="cinta" aria-hidden="true"></span>
      <div class="polaroid-marco">
        <div class="foto-vacia">${iconoCamara}<small>foto ${i + 1}</small></div>
      </div>
      <figcaption class="polaroid-texto"></figcaption>`;
    el.querySelector(".polaroid-texto").textContent = f.texto || "";

    if (f.src) {
      const img = new Image();
      img.alt = f.texto || `Foto ${i + 1}`;
      img.decoding = "async";
      img.onload = () => {
        img.classList.add("cargada");
        const vacia = el.querySelector(".foto-vacia");
        if (vacia) vacia.remove();
      };
      img.onerror = () => img.remove();
      img.src = f.src;
      el.querySelector(".polaroid-marco").appendChild(img);
    }
    mesa.appendChild(el);

    const barra = document.createElement("span");
    barra.innerHTML = "<i></i>";
    progreso.appendChild(barra);
    return el;
  });

  function pintarFotos() {
    tarjetas.forEach((t, i) => {
      t.classList.remove("actual", "siguiente", "pasada", "hacia-derecha");
      if (i < iFoto) t.classList.add("pasada");
      else if (i === iFoto) t.classList.add("actual");
      else if (i === iFoto + 1) t.classList.add("siguiente");
      if (i < iFoto && direccion < 0 && i === iFoto - 1) t.classList.add("hacia-derecha");
      t.setAttribute("aria-hidden", i === iFoto ? "false" : "true");
    });
    $$("span", progreso).forEach((b, i) => {
      b.classList.toggle("hecho", i < iFoto);
      b.classList.toggle("actual", i === iFoto);
    });
    contador.textContent = fotos.length ? `${iFoto + 1}/${fotos.length}` : "";
  }

  function moverFoto(dir) {
    if (actual !== "fotos" || cambiando) return;
    tocaFotos.classList.add("oculta");
    vibrar();
    direccion = dir;
    if (dir > 0 && iFoto >= fotos.length - 1) return ir("puente");
    if (dir < 0 && iFoto === 0) return;
    iFoto += dir;
    pintarFotos();
  }

  $$(".zona").forEach((z) => {
    z.addEventListener("click", () => moverFoto(+z.dataset.dir));
    z.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); moverFoto(+z.dataset.dir); }
    });
  });

  // Deslizar con el dedo
  let x0 = null, y0 = null, deslizo = false;
  const escFotos = escenas.fotos;
  escFotos.addEventListener("touchstart", (e) => {
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; deslizo = false;
  }, { passive: true });
  escFotos.addEventListener("touchend", (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      deslizo = true;
      moverFoto(dx < 0 ? 1 : -1);
    }
    x0 = null;
  });
  // si fue un deslizamiento, que no cuente también como toque
  escFotos.addEventListener("click", (e) => { if (deslizo) { e.stopPropagation(); deslizo = false; } }, true);

  document.addEventListener("keydown", (e) => {
    if (actual !== "fotos") return;
    if (e.key === "ArrowRight") moverFoto(1);
    if (e.key === "ArrowLeft") moverFoto(-1);
  });

  alEntrar.fotos = () => {
    if (!fotos.length) return ir("puente");
    pintarFotos();
  };

  /* ---------- 5 · Carta ---------- */
  const cuerpo = $("#cuerpo-carta");
  ((C.carta && C.carta.parrafos) || []).forEach((t) => {
    const p = document.createElement("p");
    p.className = "revela";
    p.textContent = t;
    cuerpo.appendChild(p);
  });
  try {
    const f = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
    $("#fecha").textContent = f;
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
    // esperar a que el papel se despliegue antes de revelar
    setTimeout(() => revelables.forEach((el) => observador.observe(el)), reducido ? 0 : 1100);
  };
  escCarta.addEventListener("scroll", () => {
    if (escCarta.scrollTop > 40) pistaScroll.classList.add("oculta");
  }, { passive: true });

  /* ---------- 6 · Final ---------- */
  alEntrar.final = () => {
    setTimeout(() => confeti.lanzar(), reducido ? 0 : 400);
  };

  alEntrar.sobre = () => {
    sobre.classList.remove("abierto");
    iFoto = 0;
    direccion = 1;
    tocaFotos.classList.remove("oculta");
    confeti.parar();
  };

  /* ---------- Música opcional ---------- */
  const musica = (() => {
    const audio = $("#audio");
    const btn = $("#btn-musica");
    let lista = false;
    if (C.musica) { audio.src = C.musica; lista = true; }
    btn.addEventListener("click", () => {
      audio.muted = !audio.muted;
      btn.classList.toggle("muteado", audio.muted);
      btn.setAttribute("aria-label", audio.muted ? "Activar música" : "Silenciar música");
    });
    return {
      iniciar() {
        if (!lista || !audio.paused) return;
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

  /* ---------- Partículas de fondo ---------- */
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
    const n = Math.round(Math.min(60, (W * H) / 14000));
    puntos = Array.from({ length: n }, () => nuevoPunto(true));
    confeti.medir();
  }
  function nuevoPunto(inicio) {
    return {
      x: Math.random() * W,
      y: inicio ? Math.random() * H : H + 10,
      r: Math.random() * 1.8 + 0.4,
      v: Math.random() * 0.25 + 0.08,
      fase: Math.random() * Math.PI * 2,
      a: Math.random() * 0.5 + 0.25,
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
          vida: 1, r: Math.random() * 2.5 + 1,
          c: Math.random() > 0.5 ? "243,199,123" : "255,122,156",
        });
      }
    },
  };

  let t = 0;
  function animar() {
    t += 0.016;
    ctx.clearRect(0, 0, W, H);
    for (const p of puntos) {
      p.y -= p.v;
      p.x += Math.sin(t + p.fase) * 0.15;
      if (p.y < -10) Object.assign(p, nuevoPunto(false));
      const brillo = p.a * (0.6 + 0.4 * Math.sin(t * 2 + p.fase));
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 232, 190, ${brillo})`;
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
    if (!document.hidden) requestAnimationFrame(animar);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) requestAnimationFrame(animar); });

  /* ---------- Confeti + corazones ---------- */
  const confeti = (() => {
    const cv = $("#confeti");
    const c = cv.getContext("2d");
    let piezas = [];
    const colores = ["#f3c77b", "#ff7a9c", "#ff9a6b", "#8f7cff", "#fffaf3"];
    function corazon(x, y, s) {
      c.beginPath();
      c.moveTo(x, y + s * 0.3);
      c.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s * 0.3);
      c.bezierCurveTo(x - s / 2, y + s * 0.6, x, y + s * 0.8, x, y + s);
      c.bezierCurveTo(x, y + s * 0.8, x + s / 2, y + s * 0.6, x + s / 2, y + s * 0.3);
      c.bezierCurveTo(x + s / 2, y, x, y, x, y + s * 0.3);
      c.fill();
    }
    return {
      medir() {
        cv.width = W * DPR; cv.height = H * DPR;
        c.setTransform(DPR, 0, 0, DPR, 0, 0);
      },
      lanzar() {
        if (reducido) return;
        const n = Math.min(160, Math.round(W / 3));
        for (let i = 0; i < n; i++) {
          const izq = i % 2 === 0;
          piezas.push({
            x: izq ? -10 : W + 10,
            y: H * (0.55 + Math.random() * 0.3),
            vx: (izq ? 1 : -1) * (Math.random() * 7 + 3),
            vy: -(Math.random() * 11 + 6),
            g: 0.22, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
            w: Math.random() * 8 + 5, h: Math.random() * 5 + 3,
            col: colores[(Math.random() * colores.length) | 0],
            cor: Math.random() < 0.22,
            vida: 1,
          });
        }
        // corazones que suben suave
        for (let i = 0; i < 18; i++) {
          piezas.push({
            x: Math.random() * W, y: H + Math.random() * 200,
            vx: (Math.random() - 0.5) * 0.6, vy: -(Math.random() * 1.6 + 1),
            g: 0, rot: 0, vr: 0, w: Math.random() * 14 + 12, h: 0,
            col: Math.random() > 0.5 ? "#ff7a9c" : "#f3c77b",
            cor: true, sube: true, vida: 1, fase: Math.random() * 6,
          });
        }
      },
      parar() { piezas = []; c.clearRect(0, 0, W, H); },
      dibujar() {
        if (!piezas.length) return;
        c.clearRect(0, 0, W, H);
        for (let i = piezas.length - 1; i >= 0; i--) {
          const p = piezas[i];
          p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
          if (p.sube) { p.x += Math.sin(t * 2 + p.fase) * 0.5; if (p.y < H * 0.25) p.vida -= 0.012; }
          else if (p.vy > 0) { p.vy = Math.min(p.vy, 3); p.vx *= 0.96; }
          if (p.y > H + 40 || p.vida <= 0) { piezas.splice(i, 1); continue; }
          c.save();
          c.globalAlpha = Math.max(0, p.vida) * (p.sube ? 0.8 : 1);
          c.fillStyle = p.col;
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          if (p.cor) corazon(0, -p.w / 2, p.w);
          else c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 3)));
          c.restore();
        }
        if (!piezas.length) c.clearRect(0, 0, W, H);
      },
    };
  })();

  let resizeT;
  addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(medir, 150); });
  medir();
  requestAnimationFrame(animar);
})();
