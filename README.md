# qfadesign

Portfolio de **Facundo**, diseñador en Comunicación Visual: identidades de marca, motion graphics y diseño editorial, más herramientas y juegos de diseño.

Es un sitio estático (HTML, CSS y JavaScript, sin frameworks ni paso de compilación). Se publica tal cual con GitHub Pages.

## Estructura

```
index.html                  Inicio
acerca.html · portfolio.html · herramientas.html · jueguitos.html · contacto.html
proyecto-*.html             Una página por proyecto (Árbol, Bleko, Dulcemente, Miga, ROS.exe, Trazo, F1)
juegos/                     Los ocho jueguitos (color, tipografía, ahorcado, desafío diario, concepto del día, kerning, alinear, pluma)
herramienta/                  Una página por herramienta: calculadora de precios, paletas, contraste, convertidor de imágenes, unidades y brief
404.html                    Página de error
css/ · js/                 Estilos y scripts (js/vendor: jsPDF, para el PDF de la calculadora)
img/                        Portadas, imágenes de proyectos (img/proyectos) e imágenes para compartir (img/og)
fonts/ · fonts/pdf/         Tipografías (fonts/pdf: versiones TrueType livianas de Articulat, solo para el PDF)
video/                      Video de ROS.exe
favicon.* · icon-*.png · apple-touch-icon.png · site.webmanifest     Íconos de pestaña, Google y celular
robots.txt · sitemap.xml    Para buscadores
scripts/                    Herramientas para mantener la web (ver abajo)
.github/workflows/          Revisión automática en cada subida
```

**Direcciones sin `.html`:** GitHub Pages abre `acerca.html` también como `/acerca`. Todos los enlaces, los canonical y el sitemap usan esa forma, y `scripts/check.py` avisa si algún enlace vuelve a terminar en `.html`. Los archivos siguen llamándose igual.

## Acerca de: tarjeta colgante 3D

La foto principal de `acerca.html` vive en una tarjeta que cuelga de una cinta, con física: se agarra y se arrastra, y al tocarla se da vuelta (el dorso tiene un texto sobre vos). Si el navegador no tiene WebGL, se ve la foto de siempre.

```
css/lanyard.css             Posición del lienzo (compu y celular) y cartelito de ayuda
js/lanyard-acerca.js        Arma frente, dorso y cinta (textos y colores en CONFIG y TEXTO, arriba de todo) y llama a Lanyard
js/vendor/lanyard.js        La tarjeta con física (three.js incluido, ya compilado)
scripts/lanyard/            Código fuente de esa tarjeta y cómo recompilarla (solo si querés tocar la física)
```

- **Cambiar textos o colores:** `js/lanyard-acerca.js` → `CONFIG` (colores, foto, texto de la cinta) y `TEXTO` (frente y dorso).
- **Cambiar cómo se mueve o se ve:** el `Lanyard(...)` del final de ese archivo tiene los mismos parámetros del componente original (`size`, `strapLength`, `strapWidth`, `metal`, `finish`, `gravity`, `damping`, `elasticity`, `breeze`, `anchor`, `intro`...).
- **Sacarla:** quitá las dos líneas `<script>` y el `<link rel="stylesheet" href="css/lanyard.css">` de `acerca.html`.

## Pie: stickers con física

El pie de todas las páginas (y los juegos) tiene la marca gigante de siempre y, por delante, los stickers de qfadesign: al llegar al pie caen, se apilan sobre la marca y se pueden agarrar y tirar con el mouse o el dedo. Abajo están las redes (al pasar el mouse se pegan como sticker, igual que el menú), la hora de La Plata y "Volver arriba" (los stickers pegan un salto mientras la página sube).

```
css/shared.css                 Bloque "PIE": tamaños (--u = ancho base, --k de cada sticker en el HTML), alto de la zona, colores y versión celular
js/pie.js                      Reloj, "Volver arriba" y la física. Arriba de todo están RESTITUCION (rebote), ROCE y PISO (dónde se apoyan: 0 arriba de la marca, 1 abajo)
js/vendor/matter.min.js        Matter.js (MIT). Solo se descarga cuando el pie está por aparecer
img/mouse-stickers/*.png       Los stickers que caen (son los mismos de la home)
```

- **Sumar o sacar stickers:** agregá o borrá un `<li class="qf-st" style="--k:.9" data-cursor="Agarrar">` en el pie de cada página (`--k` es el tamaño relativo). En celular se ven solo los primeros 6.
- **En páginas negras** los stickers llevan borde blanco (como un sticker de verdad); la lista de esas páginas está en `css/shared.css`, justo antes de `.qf-hint`.
- **Reducir movimiento:** los stickers aparecen ya apilados, sin caída, y se pueden mover igual.
- **Después de tocar `css/shared.css`:** `python3 scripts/build-css.py`.

## Concepto del día: el Wordle de diseño

Un concepto de diseño por día, igual para todos (el mismo para quien juegue desde donde sea: el día es el de Argentina, UTC-3). Se adivina en 6 intentos; hay una pista opcional (la categoría y la definición corta del Ahorcado) que resta 100 puntos. Los puntos de cada día se suman en un **ranking semanal** (de lunes a domingo).

```
juegos/concepto-del-dia.html   La página del juego (reglas, grilla, teclado, pista, resultado) y la lista de conceptos (POOL)
js/concepto.js                 Progreso, racha y puntos de la semana (se guardan en el navegador); lo usan el juego y el banner de Jueguitos
img/stickers/concepto-del-dia-signo.svg · concepto-del-dia-titulo.svg   La marca del juego
ranking/concepto.sql           Para quien ya tenía el ranking andando: acepta 'concepto' y crea top_semanal
```

- **Puntos:** acertar en el intento 1 vale 1000; 2 → 850; 3 → 700; 4 → 550; 5 → 400; 6 → 250; no acertar vale 0. La pista resta 100 (sin bajar de 0). Se cambian en `BASE` y `COSTO`, arriba del script de `concepto-del-dia.html` (si cambiás el máximo de 1000, cambialo también en `enviar_puntaje` de los SQL).
- **Cambiar o sumar conceptos:** editá `POOL` (`w` palabra sin tildes, `c` categoría, `h` pista). Son palabras sueltas de 5 a 7 letras (de diseño y también de temas cercanos: arte, fotografía, cine, música, etc.). Al cambiar la lista, el orden de los días se vuelve a mezclar.
- **Palabras válidas:** se acepta cualquier combinación de letras de la longitud correcta (no hay diccionario).
- **Un intento por día:** el progreso se guarda en cada jugada, así que si recargás seguís donde estabas. El ranking guarda el mejor puntaje de cada día por jugador.
- **Ranking semanal:** `ranking.js` lo muestra cuando la caja lleva `data-semanal` (inicio del juego) o `semanal:true` (al terminar). Tiene un botón para ver la semana pasada.

## Texto cromado: marca o imagen y Google Fonts

La herramienta `herramienta/texto-cromado.html` convierte un texto **o tu marca / una imagen** en metal líquido, cromo 3D o cristal.

```
js/texto-cromado.js        El motor (máscara -> relieve -> reflejos) y la interfaz
js/google-fonts-lista.js   Lista base de Google Fonts para el buscador (nombre:categoría)
css/texto-cromado.css      Estilos de la herramienta
```

- **Subir una marca:** en el paso 1 se elige "Subir mi marca o imagen" (SVG, PNG, JPG o WebP, hasta 25 MB; se puede arrastrar). Si tiene transparencia se croma la forma; si no, se elige si se croman las partes oscuras o las claras y se ajusta la sensibilidad. Todo se procesa en el navegador.
- **Google Fonts:** el buscador carga la tipografía desde `fonts.googleapis.com` solo cuando se elige (y una vista previa mínima de cada resultado). La lista base está en `js/google-fonts-lista.js`; si el navegador llega a `fonts.google.com`, se reemplaza por la lista completa. Cualquier tipografía que no aparezca se puede probar escribiendo su nombre exacto.
- **Agregar o quitar tipografías de la lista base:** editá el texto de `window.GF_LISTA` (formato `Nombre:categoría`, separado por `|`; d display, s sans, f serif, h manuscrita, m mono). Las destacadas que se ven al abrir el buscador son `FEAT`, en `js/texto-cromado.js`.

## Limpiar etiquetas de ia: C2PA, XMP, EXIF e IPTC

La herramienta `herramienta/limpiador-de-metadatos.html` borra los metadatos de imágenes **JPG, PNG y WebP** sin volver a comprimirlas: solo saca bloques de datos del archivo y copia el resto byte a byte, por eso los píxeles quedan idénticos. Todo corre en el navegador.

```
js/limpiador-de-metadatos.js     El motor (analizar / limpiar / .zip) y la interfaz
css/limpiador-de-metadatos.css   Color de la herramienta (--tc) y etiquetas
```

- **Qué borra:** C2PA / Content Credentials (JPG: APP11; PNG: chunk `caBX`; WebP: chunk `C2PA`), XMP, EXIF (incluye GPS y Software), IPTC / Photoshop, comentarios, textos de PNG (`tEXt`, `zTXt`, `iTXt`: por ejemplo los prompts de Stable Diffusion o ComfyUI), fecha de PNG y bloques desconocidos.
- **Qué conserva (siempre):** el perfil de color (ICC) y la orientación (se deja un EXIF mínimo de 26 bytes con solo la orientación, para que la imagen no se gire).
- **Qué NO hace:** no toca los píxeles, así que no quita marcas de agua invisibles que estén dentro de la imagen (tipo SynthID).
- **Cómo se usa:** al subir imágenes dice "Se detectó IA" o "No se detectó IA" (IPTC `trainedAlgorithmicMedia`, C2PA, Software, prompts). El resultado se ve en un cartel grande: rojo con "Se detectó IA" o verde con "No se detectó IA" (y cada imagen lleva su propia etiqueta de color). Si hay IA aparece un único botón "Limpiar etiquetas de ia" (solo limpia las imágenes con IA). Al terminar dice qué se limpió en cada una y vuelve a analizar el archivo nuevo para comprobar que no quedó nada.
- **Borrar en todo momento (seguridad):** cada imagen y cada resultado tienen un botón "Quitar", y hay un botón "Borrar todas las imágenes" siempre visible. Al borrar se liberan los archivos de la memoria del navegador (miniaturas y enlaces de descarga incluidos) y se corta cualquier análisis o limpieza que esté en curso.
- **Agregar marcas de IA a la detección:** editá la lista `IA` al principio de `js/limpiador-de-metadatos.js` (expresión regular + etiqueta).

## Calculadora de precios: PDF y referencias

La calculadora (Herramientas) genera un **PDF del presupuesto en una sola hoja** con el detalle de lo elegido y la justificación de cada valor (sin listado de fuentes; las fuentes se ven en la web). Si se eligen muchísimos servicios (más de 6 o 7), pasa a una segunda hoja para no achicar demasiado la letra. La calculadora también tiene un botón "Borrar selección". Se arma en el navegador, sin servidor.

```
js/calculadora.js           Precios base, tipos de cliente, recargo urgente (acá se cambian los precios)
js/calculadora-refs.js      Fuentes y rangos de mercado con los que se justifica cada valor
js/calculadora-pdf.js       Diseño del PDF (una sola hoja: portada, detalle con fundamentos, total, condiciones y contacto)
js/vendor/jspdf.umd.min.js  Librería jsPDF 4.2.1 (se carga solo al tocar "Descargar")
img/pdf-logo-azul.png       Logo para el PDF (salió de img/Marca_qfadesign_azul.svg)
```

- **Actualizar una referencia:** editá `js/calculadora-refs.js`. Cada servicio lista las fuentes con las que se compara (`min`, `max`, moneda). Los USD se pasan a pesos con el dólar MEP del día. Cambiá también la fecha `consulta`.
- **Servicio sin referencia:** si no figura en `servicios`, el PDF aclara que no se relevó una tarifa comparable y usa las tarifas por hora.
- **Agregar un servicio nuevo:** sumalo en `js/calculadora.js` (con su `id`) y, si hay una fuente, en `js/calculadora-refs.js` con ese mismo `id`.
- **Si cambia un precio base**, el PDF recalcula solo dónde queda frente a cada referencia.
- Si las tipografías o el logo no cargan, el PDF sale igual con Helvetica.

## Publicar en GitHub Pages

1. **Creá el repositorio.** Si querés que la web quede en la raíz de `https://TU-USUARIO.github.io`, llamalo exactamente `TU-USUARIO.github.io`. Si tenés dominio propio, cualquier nombre sirve.
2. **Subí los archivos.** Desde esta carpeta:
   ```bash
   git init -b main
   git add .
   git commit -m "Web qfadesign"
   git remote add origin https://github.com/TU-USUARIO/NOMBRE-DEL-REPO.git
   git push -u origin main
   ```
   Si preferís la interfaz web, usá **GitHub Desktop**: arrastrar carpetas a mano suele dejar afuera `.github` y `.nojekyll`, que son archivos ocultos.
3. **Activá Pages.** En el repositorio: *Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save*. En uno o dos minutos la web queda online.
4. **Cambiá el dominio** (paso siguiente). Es obligatorio: los archivos traen el provisorio `https://qfadesign.com`.

> **Importante:** la página 404 usa rutas desde la raíz (`<base href="/">`). Funciona si la web vive en la raíz del dominio: `usuario.github.io` o un dominio propio. Si la publicás como sitio de proyecto (`usuario.github.io/nombre-repo/`), la 404 no va a cargar bien el estilo.

## Configurar el dominio

Todas las direcciones absolutas (canonical, imágenes para compartir, sitemap, datos estructurados) usan un único dominio. Cambialo con un comando:

```bash
# Con dominio propio (crea además el archivo CNAME que GitHub Pages necesita)
python3 scripts/set-domain.py https://tu-dominio.com

# Con la dirección gratuita de GitHub
python3 scripts/set-domain.py https://tu-usuario.github.io --sin-cname
```

Después hacé commit y push. Con dominio propio, en *Settings → Pages → Custom domain* escribilo y activá **Enforce HTTPS**. En tu proveedor de dominio apuntalo a GitHub: registros `A` a `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`, y un `CNAME` de `www` a `tu-usuario.github.io` (mirá la [documentación oficial](https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site), que puede cambiar).

## Después de publicar (SEO)

1. Entrá a [Google Search Console](https://search.google.com/search-console), agregá tu dominio y en **Sitemaps** enviá `sitemap.xml`.
2. Probá cómo se ve al compartir en [opengraph.xyz](https://www.opengraph.xyz). Las redes guardan la vista previa: si compartiste un enlace antes, pedí que lo vuelvan a leer.
3. Revisá los datos estructurados con la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results).
4. El ícono en los resultados de Google (`favicon.ico` y `favicon.svg`) puede tardar días o semanas en aparecer.

Ya está resuelto en el código: título, descripción y canonical en cada página, etiquetas Open Graph y Twitter con una imagen de 1200×630 por página, datos estructurados (schema.org), `h1` único por página, texto alternativo en las imágenes, `robots.txt`, `sitemap.xml` y una 404 con `noindex`.

## Mantener la web

```bash
python3 scripts/check.py           # revisa enlaces rotos, SEO y datos estructurados
python3 scripts/build-sitemap.py   # regenera sitemap.xml después de agregar o quitar páginas
```

`check.py` también corre solo en cada subida (pestaña *Actions* del repositorio). Si algo falla, te lo marca en rojo.

### Agregar un proyecto nuevo
1. Duplicá un `proyecto-*.html` parecido y cambiá textos, imágenes y los enlaces anterior/siguiente.
2. Sumá su portada en `img/` y una imagen para compartir de 1200×630 en `img/og/`.
3. Agregalo al carrusel del inicio y al portfolio.
4. Corré `python3 scripts/build-sitemap.py` y `python3 scripts/check.py`.

### Consejos
- Las imágenes de proyecto están en WebP de 1800 px de ancho. Mantené ese formato para que la web cargue rápido.
- GitHub limita los archivos a 100 MB. El video actual pesa unos 5 MB: si agregás más, comprimilos.
- **Tipografías (Adobe Fonts):** Articulat CF y Podium Soft se cargan desde el proyecto web de Adobe Fonts (`https://use.typekit.net/ftd7ahn.css`, enlazado en el `<head>` de cada página). Es la forma que permite la licencia: no se pueden subir los archivos de fuente al sitio. El proyecto sigue funcionando mientras la suscripción a Creative Cloud esté activa. Si agregás una nueva página, copiá ese `<link>`. En el CSS los nombres son `articulat-cf`, `articulat-heavy-cf` (Heavy, 900) y `podium-soft-variable`.

## Contacto

[Instagram](https://www.instagram.com/qfadesign/) · [TikTok](https://www.tiktok.com/@qfadesign) · [Behance](https://www.behance.net/facundocruz5) · [LinkedIn](https://www.linkedin.com/in/facundo-cruz-19a581303/) · qfadesignn@gmail.com

© 2026 Facundo Cruz. Todos los derechos reservados (ver `LICENSE`).

