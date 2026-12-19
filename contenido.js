/* =========================================================
   CONTENIDO DE LA CARTA — editá solo este archivo
   ---------------------------------------------------------
   · Fotos: van en /fotos. Si una no existe, se ve un marco
     vacío en su lugar (no se rompe nada).
   · Carta: cada elemento de "parrafos" es un párrafo.
     Para una cita destacada usá { cita: "...", ref: "..." }.
   · Música (opcional): poné un .mp3 en /musica y su ruta acá.
   ========================================================= */

window.CARTA = {
  para: "Eloy",
  de: "Leo",

  // 1 · Sobre
  sobre: {
    eyebrow: "Una lettera per",
    sello: "E",
    subtitulo: "Abrilo cuando tengas un rato",
  },

  // 2 · Pase (tipo ticket de cancha) antes de las fotos
  entrada: {
    eyebrow: "Biglietto",
    numero: "Nº 0017",
    titulo: "Pase de acceso",
    partido: "De Leo para Eloy · Antes de la carta, unas fotos",
    datos: [
      ["Tribuna", "Los de siempre"],
      ["Fila", "1"],
      ["Asiento", "Al lado mío"],
      ["Hora", "Cuando quieras"],
      ["Comida", "Pizza, obvio"],
      ["Origen", "Made in Italy"],
    ],
    talon: "Válida para siempre",
    boton: "Entrar a la cancha",
  },

  // 3 · Fotos (figuritas): se pasan tocando o arrastrando
  fotos: [
    { src: "fotos/01.jpg", texto: "Desde que éramos así de chicos" },
    { src: "fotos/02.jpg", texto: "Ya ahí no nos quedábamos quietos para una foto" },
    { src: "fotos/03.jpg", texto: "Pulgar arriba, como siempre" },
    { src: "fotos/04.jpg", texto: "Arriba de la vuelta al mundo, sin miedo (casi)" },
    { src: "fotos/05.jpg", texto: "Con los pibes, como tiene que ser" },
  ],

  // Fotos extra: salen cuando toca la pantalla fuera de lo principal
  extras: [
    "fotos/extra01.jpg",
    "fotos/extra02.jpg",
    "fotos/extra03.jpg",
    "fotos/extra04.jpg",
    "fotos/extra05.jpg",
    "fotos/extra06.jpg",
    "fotos/extra07.jpg",
    "fotos/extra08.jpg",
    "fotos/extra09.jpg",
    "fotos/extra10.jpg",
    "fotos/extra11.jpg",
    "fotos/extra12.jpg",
    "fotos/extra13.jpg",
    "fotos/extra14.jpg",
  ],

  // 4 · Antes y ahora (el collage)
  antesAhora: {
    titulo: "Pasaron unos años…",
    antes: { src: "fotos/antes.jpg", etiqueta: "Antes" },
    ahora: { src: "fotos/ahora.jpg", etiqueta: "Ahora" },
    pie: "Mismos pibes. Otros trajes.",
    boton: "Seguir",
  },

  // 5 · Ficha técnica del jugador
  ficha: {
    titulo: "Ficha técnica",
    nombre: "Eloy",
    posicion: "Amigo · Fratello",
    numero: "17",
    stats: [
      { nombre: "Lealtad", valor: 99 },
      { nombre: "Siempre presente", valor: 99 },
      { nombre: "Buena onda", valor: 97 },
      { nombre: "Ejemplo", valor: 98 },
      { nombre: "Hambre de pizza", valor: 99 },
      { nombre: "Vueltero", valor: 100, nota: "sin comentarios" },
    ],
    general: 99,
    boton: "Seguir",
  },

  // 6 · Antes de la carta
  puente: {
    titulo: "Ahora sí, lo importante",
    texto: "Te escribí algo.",
    boton: "Leer la carta",
  },

  // 7 · La carta
  carta: {
    saludo: "Elo:",
    parrafos: [
      "Te escribo esta carta para agradecerte de corazón por todo lo que significás para mí y por la clase de persona que sos. A veces en la rutina diaria pasamos por alto lo valioso que es tener a alguien como vos como amigo, y no quería dejar pasar la oportunidad de decírtelo.",
      "Valoro muchísimo tu amistad. Gracias por estar siempre presente en las buenas y en las no tan buenas, por acompañarme, y por tener siempre esa disposición atenta y amable. Se nota que todo lo hacés con genuino cariño, y para mí es un verdadero regalo contar con un amigo tan leal y dispuesto en todo momento.",
      "Además, quiero felicitarte y reconocerte por tu hermosa labor dentro de la congregación. Ver tu entrega, tu espíritu de servicio y la calidez con la que tratás a los hermanos es realmente ejemplar. Sin duda sos un gran apoyo para todos los hermanos, tal como dice Proverbios 17:17:",
      { cita: "El verdadero amigo ama en todo momento y es un hermano en tiempos de angustia.", ref: "Proverbios 17:17" },
      "Gracias por ser exactamente así, por tu ejemplo y por tu compañía incondicional. Le pido a Jehová que te siga bendiciendo mucho y que nuestra amistad (aunque para mí sos como mi hermano) siga perdurando por muchísimo tiempo más.",
    ],
    despedida: "Te quiero, gordo.",
    firma: "Leonel Flores",
    posdata: "Dejá de ser tan vueltero, pancho xd",
  },

  // 8 · Final
  final: {
    titulo: "Siempre en el mismo equipo",
    texto: "Guardate el link. Cuando haga falta, volvé.",
    toca: "tocá la pelota… o cualquier lado",
    firma: "tu hermano... Leo",
    boton: "Ver de nuevo",
  },

  // Música opcional (ej: "musica/cancion.mp3"). Vacío = sin música.
  musica: "",
};
