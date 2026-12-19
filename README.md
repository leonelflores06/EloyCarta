# EloyCarta

Carta virtual para un amigo: una página tipo invitación, pensada para el celular.

**Recorrido:** sobre cerrado → invitación → fotos (tocás para pasar) → la carta → final con confeti.

## Cómo editarla

Todo el contenido está en **`contenido.js`**: nombres, textos de cada pantalla, epígrafes de las fotos, la carta (un párrafo por línea) y la música opcional.

- Fotos: van en `fotos/` (ver `fotos/LEEME.md`). Mientras no estén, se ve un marco decorado.
- Música: opcional, en `musica/` (ver `musica/LEEME.md`).

## Verla en tu compu

Abrí `index.html` en el navegador, o levantá un servidor local:

    python3 -m http.server 8000

y entrá a http://localhost:8000 (desde el celu, en la misma red, usá la IP de tu compu).

## Publicar en Netlify

1. En Netlify: **Add new site → Import an existing project → GitHub** y elegí este repo.
2. Build command: vacío. Publish directory: `.` (ya está en `netlify.toml`).
3. Deploy. Cada vez que subas cambios a `main`, se actualiza sola.

También podés arrastrar la carpeta del proyecto a https://app.netlify.com/drop.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html` | Estructura de las pantallas |
| `estilos.css` | Diseño y animaciones |
| `app.js` | Transiciones, fotos, carta, confeti |
| `contenido.js` | **Lo que editás vos** |
