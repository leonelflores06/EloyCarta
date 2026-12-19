# EloyCarta

Una carta virtual para un amigo, pensada para el celular. Atardecer salmón con sol y media luna, algo de fútbol y toque italiano.

**Recorrido:** sobre cerrado → pase tipo ticket de cancha → 5 fotos como figuritas (tocás o arrastrás) → antes y ahora → ficha técnica con stats → carta TOTY de Eloy → la carta (cita destacada, firma que se escribe y PD pegada) → final con gol, papelitos y "tu hermano... Leo".

**Toques:** tocar la pantalla fuera de lo principal hace saltar fotos (60 %) o un dibujo: pizza, pelota, gallina que pone huevos o capibara (10 % cada uno; se cambia en `PROB_DIBUJO` de `app.js`).

## Cómo editarla

Todo el contenido está en **`contenido.js`**: textos de cada pantalla, epígrafes de las 5 fotos, las fotos extra, la ficha técnica, la carta (un párrafo por elemento), la PD y la música opcional.

- Fotos: van en `fotos/` (ver `fotos/LEEME.md`). Mientras falte una, se ve un marco vacío.
- Música: opcional, en `musica/` (ver `musica/LEEME.md`).
- Cita destacada dentro de la carta: `{ cita: "texto", ref: "Libro 1:1" }` en la lista de párrafos.

## Verla en tu compu

Levantá un servidor local en la carpeta del proyecto:

    python -m http.server 8000

y entrá a http://localhost:8000 (desde el celu, en la misma red, usá la IP de tu compu).

## Publicar en Netlify

El sitio está conectado al repo: cada `git push` a `main` se publica solo en https://eloycarta.netlify.app.

`netlify.toml` agrega cabeceras de seguridad (CSP que solo permite archivos propios y Google Fonts) y `noindex` para que la carta no aparezca en buscadores.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html` | Estructura de las pantallas |
| `estilos.css` | Diseño y animaciones |
| `app.js` | Transiciones, figuritas, ficha, carta, gol, toques |
| `contenido.js` | **Lo que editás vos** |
| `og.jpg` | Imagen que se ve al compartir el link |
| `favicon.png` / `apple-touch-icon.png` | Ícono de la pestaña y del celular |
| `netlify.toml` | Configuración y cabeceras de Netlify |
| `fotos-originales/` | Tus fotos originales (no se suben: están en `.gitignore`) |
