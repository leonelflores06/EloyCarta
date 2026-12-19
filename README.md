# EloyCarta

Carta virtual para un amigo: una página tipo invitación, pensada para el celular.

**Recorrido:** sobre cerrado → invitación → fotos (tocás o arrastrás para pasar) → "Lo que veo en vos" (palabras animadas) → la carta (con cita destacada, firma que se escribe y PD pegada) → final con confeti, fotos flotando y corazones donde tocás.

## Cómo editarla

Todo el contenido está en **`contenido.js`**: nombres, textos de cada pantalla, epígrafes de las fotos, las palabras de "Lo que veo en vos", la carta (un párrafo por elemento), la PD y la música opcional.

- Fotos: van en `fotos/` (ver `fotos/LEEME.md`). Mientras no estén, se ve un marco decorado.
- Música: opcional, en `musica/` (ver `musica/LEEME.md`).
- Cita destacada dentro de la carta: `{ cita: "texto", ref: "Libro 1:1" }` en la lista de párrafos.

## Verla en tu compu

Levantá un servidor local en la carpeta del proyecto:

    python -m http.server 8000

y entrá a http://localhost:8000 (desde el celu, en la misma red, usá la IP de tu compu).

## Publicar en Netlify

1. En Netlify: **Add new site → Import an existing project → GitHub** y elegí este repo.
2. Build command: vacío. Publish directory: `.` (ya está en `netlify.toml`).
3. Deploy. Cada vez que subas cambios a `main`, se actualiza sola.

`netlify.toml` además agrega cabeceras de seguridad (CSP que solo permite archivos propios y Google Fonts) y `noindex` para que la carta no aparezca en buscadores: solo la ve quien tenga el link.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html` | Estructura de las pantallas |
| `estilos.css` | Diseño y animaciones |
| `app.js` | Transiciones, fotos, palabras, carta, confeti |
| `contenido.js` | **Lo que editás vos** |
| `netlify.toml` | Configuración y cabeceras de Netlify |
