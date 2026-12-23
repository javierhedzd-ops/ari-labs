# Muestra de la web de Ari Labs

Herramientas para armar la muestra privada y revisar arilabs.mx antes de publicar. Esta carpeta vive solo en la rama `claude/project-thread-rph1me`: **no se pasa a main**, porque main se publica tal cual en arilabs.mx. El repo es público: aquí no van llaves, teléfonos ni datos de nadie.

Se necesita Python 3 con Pillow (y numpy para los trazos) y Node. Una vez, en esta carpeta: `npm install`. Si el navegador no abre, falta instalar uno que Playwright pueda usar.

## Rehacer la muestra

1. `python3 muestra.py <repo ari-labs> <salida>` junta portada, Hestia, Iris, Privacidad y Términos en un solo `index.html` y copia sus imágenes y videos.
2. `node revisar.mjs <salida> <repo ari-labs>`: las listas `ERR` deben salir vacías.
3. `node pantallas.mjs <salida> hestia <carpeta>` (o `iris`, `inicio`): fotos en teléfono y compu. Hay que verlas.
4. Subir la carpeta de salida a un artifact privado.

En la muestra, Hestia e Iris salen como ya publicados (`data-publicado`); en el código están apagados.

## Poner las fotos de repostería

`python3 reposteria.py <repo ari-labs> <carpeta con las 9 fotos> <carpeta public del repo ari-labs-agente>`

Nombres exactos, en jpg, png o webp: `cheesecake-frutos-rojos` (ya está en `fotos/`), `cheesecake-maracuya`, `cheesecake-chocolate`, `pay-limon`, `pay-manzana`, `pay-nuez`, `capuchino`, `latte-frio` (cuadradas) y `portada` (16:9). Si falta una, el programa se detiene y dice cuál.

Cambia la demo de Hestia y sus 4 capturas, y quita los platillos de tacos. Las pantallas de Hestia salen de la rama `claude/diseno-hestia-v26` de `ari-labs-agente`. Los precios son de ejemplo.

## Dibujos de labial

`trazo.py` hace el trazo de «Encuentra tu tono» y `numeros.py` los números 1, 2 y 3 de Iris. Ya están hechos; solo se usan si se quieren cambiar.

## Publicar (solo con el sí de Javi)

GitHub Pages publica `main`. Se pasan archivos, no la rama completa, para que esta carpeta no llegue a la web. Desde main:

- **Portada y Hestia:** `index.html`, `hestia/index.html`, `web/hestia.js`, `web/hestia-demo.css` y, de `web/img/`, los que empiezan con `hestia-` y `rep-` (o `plato-` si todavía no hay fotos).
- **Iris:** `iris/index.html` y el resto de `web/`. Solo junto con la tienda nueva de iris.arilabs.mx.

Al publicar de verdad cada producto, poner `data-publicado` en su tarjeta de `index.html`: `<a class="prod estrella" data-publicado` para Hestia y `<div class="prod iris" data-publicado` para Iris. En Hestia, cambiar ese mismo día los «Muy pronto» de `hestia/index.html`: tres botones y las tres etiquetas de los planes.
