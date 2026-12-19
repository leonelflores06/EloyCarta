/* =========================================================
   CONTENIDO DE LA CARTA — editá solo este archivo
   ---------------------------------------------------------
   · Fotos: subilas a la carpeta /fotos y poné el nombre acá.
     Si una foto no existe todavía, se muestra un marco
     decorado en su lugar (no se rompe nada).
   · Carta: cada elemento del array es un párrafo.
   · Música (opcional): poné un .mp3 en /musica y su ruta acá.
   ========================================================= */

window.CARTA = {
  para: "Eloy",
  de: "Leo",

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

  // Fotos: se ven una por una, tocando para avanzar
  fotos: [
    { src: "fotos/01.jpg", texto: "Acá empezó todo" },
    { src: "fotos/02.jpg", texto: "Qué día ese, ¿te acordás?" },
    { src: "fotos/03.jpg", texto: "Siempre riéndonos de cualquier cosa" },
    { src: "fotos/04.jpg", texto: "Los que estuvieron, están" },
    { src: "fotos/05.jpg", texto: "Y los que faltan, hermano" },
  ],

  // Pantalla puente entre las fotos y la carta
  puente: {
    titulo: "Y ahora, lo importante",
    texto: "Te escribí algo.",
    boton: "Leer la carta",
  },

  // La carta — reemplazá estos párrafos por la tuya
  carta: {
    saludo: "Eloy:",
    parrafos: [
      "Sé que no vienen siendo los mejores días, y no te voy a decir que es fácil ni que se pasa rápido, porque vos sabés mejor que nadie lo que estás cargando. Pero quería que tengas esto, algo que puedas abrir cuando lo necesites.",
      "Te conozco hace un montón y te vi salir de cosas que parecían imposibles. Esa forma tuya de seguir, aunque sea despacio, aunque sea a los tumbos, es una de las cosas que más admiro de vos. No te das cuenta, pero sos más fuerte de lo que creés.",
      "No tenés que poder con todo hoy. Está bien tener días malos, está bien no tener ganas, está bien pedir una mano. Para eso estamos los amigos: para sostener cuando el otro no puede, y para recordarte quién sos cuando se te olvida.",
      "Y si alguna vez dudás, mirá las fotos de arriba. Todo eso lo vivimos juntos, y todavía nos queda mucho más por vivir. Las mejores historias siempre tienen una parte difícil en el medio.",
      "Acá estoy. Hoy, mañana y siempre que haga falta.",
    ],
    despedida: "Te quiero, amigo.",
    firma: "Leo",
  },

  // Pantalla final
  final: {
    titulo: "Te banco siempre",
    texto: "Guardá este link. Volvé cada vez que lo necesites.",
    boton: "Ver de nuevo",
  },

  // Música opcional (ej: "musica/cancion.mp3"). Vacío = sin música.
  musica: "",
};
