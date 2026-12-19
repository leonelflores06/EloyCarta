/* =========================================================
   CONTENIDO DE LA CARTA — editá solo este archivo
   ---------------------------------------------------------
   · Fotos: subilas a la carpeta /fotos y poné el nombre acá.
     Si una foto no existe todavía, se muestra un marco
     decorado en su lugar (no se rompe nada).
   · Carta: cada elemento de "parrafos" es un párrafo.
     Para una cita destacada usá { cita: "...", ref: "..." }.
   · Música (opcional): poné un .mp3 en /musica y su ruta acá.
   ========================================================= */

window.CARTA = {
  para: "Eloy",
  de: "Leonel",

  // Pantalla del sobre
  sobre: {
    sello: "E",                       // letra del sello de lacre
    subtitulo: "Abrilo cuando tengas un ratito",
  },

  // Pantalla de invitación (antes de las fotos)
  invitacion: {
    titulo: "Tenés una invitación",
    texto: "A un pequeño viaje por algunos momentos que valen la pena recordar.",
    boton: "Aceptar invitación",
  },

  // Fotos: se ven una por una, tocando o arrastrando para avanzar
  fotos: [
    { src: "fotos/01.jpg", texto: "Acá empezó todo" },
    { src: "fotos/02.jpg", texto: "Qué día ese, ¿te acordás?" },
    { src: "fotos/03.jpg", texto: "Siempre riéndonos de cualquier cosa" },
    { src: "fotos/04.jpg", texto: "En las buenas y en las no tan buenas" },
    { src: "fotos/05.jpg", texto: "Y lo que nos falta, hermano" },
  ],

  // Palabras que aparecen una por una después de las fotos
  cualidades: {
    titulo: "Lo que veo en vos",
    palabras: ["Leal", "Atento", "Amable", "Siempre presente", "Un ejemplo", "Mi hermano"],
    boton: "Seguir",
  },

  // Pantalla puente antes de la carta
  puente: {
    titulo: "Y ahora, lo importante",
    texto: "Te escribí algo.",
    boton: "Leer la carta",
  },

  // La carta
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

  // Pantalla final
  final: {
    titulo: "Sos mi hermano",
    texto: "Guardá este link y volvé cada vez que lo necesites.",
    toca: "tocá la pantalla",
    boton: "Ver de nuevo",
  },

  // Música opcional (ej: "musica/cancion.mp3"). Vacío = sin música.
  musica: "",
};
