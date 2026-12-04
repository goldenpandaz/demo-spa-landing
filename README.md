# Demo — Spa Bienestar Zen (Cartagena)

Landing de una sola página instanciada desde la plantilla base (`demos/_plantilla-base`)
para el rubro **spa**, siguiendo el cap. 6 del playbook de ventas
(`.docs/plan-de-proyecto/playbook-ventas-landing-pages.md`).

## Cómo verla

Doble clic en `index.html`. No necesita servidor ni instalar nada.

## Identidad usada en esta demo

- **Nombre**: Spa Bienestar Zen
- **Ciudad**: Cartagena
- **Tagline**: "Un espacio de calma en el corazón de Cartagena."
- **Paleta** (spa, tonos pastel/suaves — oscurecidos respecto al cap. 6 para que el
  texto blanco de los botones mantenga contraste legible):
  - `--color-dark`: `#3B4A3D` (verde oliva oscuro)
  - `--color-primary`: `#7C9473` (verde salvia)
  - `--color-secondary`: `#5C6F55` (verde apagado)
  - `--color-accent`: `#B8935B` (dorado terroso)
  - `--color-accent-light`: `#D9BE8E` (dorado claro)
  - `--color-bg-alt`: `#EFE6DD` (beige cálido)a
- **Tipografía**: `Cormorant Garamond` (headings) + `Josefin Sans` (body)

## Estructura

Idéntica a la plantilla base: `index.html`, `css/`, `js/`, `assets/images/`. Ver el
README de `_plantilla-base` para el detalle de cada archivo — acá solo se documentan
las diferencias de contenido de esta demo puntual.

## Pendiente antes de vender

Esta demo tiene datos de contacto **inventados** y fotos **placeholder**. Antes de
mostrarle esta demo a un prospecto real hay que:

- [ ] **WhatsApp real de la agencia**: `573128622945` es un número de ejemplo, no existe. Reemplazar
  por el número real del cliente en `index.html`, `js/components/navbar.js` y
  `js/components/footer.js`.
- [ ] **Dirección inventada**: "Calle del Bienestar #5-22, Cartagena" no es una
  dirección real. Reemplazar en `index.html` (contacto + iframe de Google Maps) y
  `js/components/footer.js`.
- [ ] **Email de contacto falso**: `contacto@bienestarzen.com` no existe. Reemplazar
  en el `action="mailto:..."` del formulario de `index.html`.
- [ ] **Todas las fotos son el mockup de pandas de Golden Panda** (`.docs/Muckups.png`),
  copiado 11 veces en `assets/images/` (`hero.png`, `galeria-1.png`...`galeria-5.png`,
  `logo.png`, `favicon.png`, `testimonio-1.png`...`testimonio-3.png`). Es un
  placeholder deliberado, sin ninguna relación temática con el rubro spa — hay que
  reemplazarlas por fotos reales del negocio o generadas por IA (prompts del cap. 6
  del playbook) antes de mostrarle esta demo a un prospecto real.
- [ ] Redes sociales (Instagram / Facebook, en `footer.js`) quedaron en `#` —
  completar con los links reales del cliente si los tiene.

## Nota sobre `.bubbles`

Este es uno de los rubros donde las burbujas decorativas (`components.css`) tienen
sentido temático (agua/aire de spa), así que se agregaron al `.hero`.

## Lenguaje visual propio (ronda 3 — por qué esta vez sí es distinta)

Feedback del dueño de la agencia después de la ronda 2: agregar una sección
más ("Paquetes") no alcanzó — la demo seguía sin sentirse única frente a las
otras 7. La ronda 1 y 2 tocaron **contenido y estructura** (qué secciones hay
y en qué orden) pero reutilizaban los mismos componentes visuales genéricos
de la plantilla base (`.eyebrow` texto plano, `.gallery` en grilla pareja,
fondos lisos). Esta ronda ataca **el lenguaje visual en sí**, con 4 recursos
nuevos que no existen en ninguna otra demo del catálogo:

1. **Blobs orgánicos de fondo** (`.section-blobs`, `.hero__blobs` en
   `css/components.css`): formas grandes con `radial-gradient` + `blur(60-70px)`,
   posicionadas absolutas detrás del contenido, para dar atmósfera "zen" en vez
   de fondo plano.
   - En **Paquetes** (`#paquetes`, ahora con la clase `.section--bloom`): dos
     blobs semitransparentes (dorado + verde salvia) debajo del `.container`
     (`z-index: 0` vs. `z-index: 1` del contenido).
   - En el **hero**: los blobs van *encima* de la foto (si fueran detrás
     serían invisibles), con `mix-blend-mode: screen` para teñir de color sin
     taparla.
2. **Ornamento editorial** (`.ornament` en `css/base.css`): reemplaza el
   `.eyebrow` plano (texto suelto en mayúsculas) por un separador
   "—— ◦ ——": línea fina a cada lado + un ícono de gota SVG centrado, antes y
   después del texto. Aplicado en las 5 secciones que usaban `.eyebrow`
   (Paquetes, Galería, Beneficios, Testimonios, Contacto) para que el
   tratamiento sea consistente en toda la página, no un efecto aislado.
3. **Galería masonry** (`.gallery` en `css/sections.css`): dejó de ser una
   grilla pareja de 3 columnas con una sola foto "alta". Ahora es un grid de
   4 columnas con `grid-auto-flow: dense` y **tres tamaños** de foto
   (`--lg` 2 cols × 3 filas, `--md` 1 col × 2 filas, `--sm` 1 col × 1 fila),
   para que se sienta editorial/curada en vez de "grilla de catálogo".
4. **Tratamiento fotográfico cohesivo**: `filter: saturate(0.9) brightness(1.03)`
   aplicado a las fotos de la galería y de los paquetes (`.gallery__item img`,
   `.package__media img`), para que todas las imágenes —aunque vengan de
   fuentes distintas— se sientan una misma paleta curada.

La sección **Paquetes** (protagonista desde la ronda 2) recibió el
tratamiento completo: blobs de fondo + ornamento editorial en su heading,
para que no quede con el estilo genérico compartido del resto de las demos.

No se agregaron ni sacaron `id` de sección en esta ronda, así que
`js/components/navbar.js` y `js/components/footer.js` no necesitaron cambios
— todos los links siguen apuntando a `#inicio`, `#paquetes`, `#galeria`,
`#testimonios`, `#contacto`, que existen sin modificar.

## Arquitectura de secciones (ronda 2 — estructural, no solo visual)

Feedback del dueño de la agencia: la demo "se veía como antes", cada demo necesita
secciones distintas según el rubro, no la misma grilla genérica reciclada. Se
reescribió `index.html` para que **"Nuestros paquetes" sea la sección protagonista**
y se reordenó el resto alrededor de ella:

1. **Hero** (`#inicio`, `.hero--boutique`) — variante propia de esta demo. Texto
   centrado y angosto (`.hero__inner` a `max-width: 600px`), overlay más sutil
   (menos opacidad de negro sobre la foto) y más padding vertical que el hero
   genérico de la plantilla, para una sensación "spa boutique" en vez de
   "landing de agencia". Ver `.hero--boutique` en `css/sections.css`.
2. **Nuestros paquetes** (`#paquetes`) — **sección nueva y protagonista**. Tres
   tarjetas horizontales (`.package`) con imagen alternada izquierda/derecha/
   izquierda (`.package--reverse` en la del medio) para dar ritmo editorial en
   vez de una `.cards-grid` pareja. Cada paquete tiene nombre propio ("Ritual de
   Relax", "Día de Bienestar", "Escape Total"), precio en COP y 2 líneas de
   descripción, con su propio link de WhatsApp precargado con el nombre del
   paquete. Estilos en `.packages` / `.package` (`css/sections.css`).
3. **Servicios** (`#servicios`) — degradado a complemento breve: ya no es
   `.cards-grid` con textos largos, es una franja compacta (`.services-strip`)
   de píldoras chicas sin sombra grande, para no competir visualmente con los
   paquetes. Se sacó la card "Paquetes" que quedó redundante con la sección 2.
4. **Galería** (`#galeria`) — sin cambios de contenido, solo reordenada.
5. **Beneficios / La experiencia** (`#beneficios`) — sin cambios de contenido.
6. **CTA intermedio** — sin cambios.
7. **Testimonios** (`#testimonios`) — sin cambios.
8. **Contacto** (`#contacto`) — sin cambios.

El navbar y el footer (`js/components/navbar.js`, `js/components/footer.js`)
se actualizaron: el link "Servicios" pasó a **"Paquetes"** apuntando a
`#paquetes`, reflejando el nuevo foco de la página.

## Dirección visual (ronda 1, sigue vigente)

Esta demo partía del mismo esqueleto que las otras 7 (mismas cards, misma ola, mismo
hero), así que se le dio una identidad propia con criterio **zen / minimalista**, sin
tocar paleta, tipografías ni copy:

- **Columnas angostas y centradas**: `.section-heading` bajó de `640px` a `560px`
  de `max-width` (`css/base.css`) para que los títulos e intros de cada sección se
  sientan más editoriales y menos "de ancho completo".
- **Espaciado generoso**: `.section` pasó de `padding-block: var(--space-2xl)` a
  `calc(var(--space-2xl) + var(--space-lg))` (`css/base.css`), y `.cta-banner` sumó
  un poco de aire extra (`css/sections.css`) para sostener la misma pausa visual.
- **Blob orgánico sutil**: `.card__icon` (`css/components.css`) dejó el círculo
  perfecto por `border-radius: 50% 50% 45% 55% / 55% 45% 55% 45%` — una forma
  discreta, no "jugada" como en rubros más lúdicos (ej. veterinaria).
- **Ola más plana**: el path del `.hero__wave` en `index.html` bajó su amplitud
  (de `C240,100 480,0 720,40...` a `C480,68 960,42 1440,55`) para lograr una curva
  casi imperceptible, coherente con la calma del rubro.
- **Tipografía liviana**: los headings (`h1`–`h4`) pasaron de `font-weight: var(--fw-bold)`
  a `var(--fw-regular)` con `letter-spacing: 0.01em` (`css/base.css`) — el tamaño
  generoso de Cormorant Garamond ya transmite jerarquía, no hace falta el peso.

No se tocó `css/variables.css` (paleta/tipografías) ni `css/reset.css`. El copy de
contacto (WhatsApp, dirección, email) y los IDs/clases de los que depende `js/main.js`
(`#navbar`, `#navbar-toggle`, `#navbar-links`, `#footer-year`, `.lightbox-gallery`,
`[data-reveal]`) se mantuvieron intactos en las tres rondas.

## Ronda 4 — movimiento de serenidad (GSAP + ScrollTrigger)

Sigue siendo un sitio 100% estático: abre con doble clic en `index.html` (`file://`),
sin servidor, sin build, sin npm. Scripts clásicos con `defer`, rutas relativas.

**Archivos nuevos**

- `js/animaciones.js` — todas las animaciones de scroll/entrada (GSAP 3.12.5 +
  ScrollTrigger desde cdnjs, con SRI y `crossorigin`).
- `css/efectos.css` — capa visual final: círculos concéntricos que respiran, hojas SVG,
  brillo de botones, hover con elevación, subrayado animado, foco visible, pulso del
  botón de WhatsApp, barra de progreso. Solo `transform`/`opacity`.

**Qué hace**

- Hero: capa de imagen propia (`.hero__bg`) con parallax suave, titular que entra por
  palabras con desenfoque leve, CTA con barrido de luz periódico, hojas con parallax lento.
- Scroll: títulos por palabras, ornamentos que se dibujan, paquetes con entrada lateral y
  profundidad en la foto, píldoras de servicios, galería escalonada con profundidad,
  tarjetas y testimonios con entrada suave, barra de progreso, navegación que se oculta
  al bajar y reaparece al subir, botón flotante de WhatsApp con pulso.
- No hay contadores (la demo no tiene cifras reales) ni línea de proceso (no hay sección
  de proceso/rituales con pasos): no se inventaron.
- Mejoras de la revisión: contraste del acento (`--fx-accent-text`, `--fx-accent-strong`
  en `efectos.css`; las variables de `variables.css` no se tocaron), `100svh` en el hero,
  menos padding en celular, `autocomplete` en el formulario, metadatos Open Graph/Twitter,
  `canonical` y `theme-color`, preload del hero.
- `[data-reveal]` ya no oculta por CSS (antes, si fallaba el JS, quedaba invisible).

**Interruptores**

- `ANIMACIONES_ACTIVAS` (primera línea de `js/animaciones.js`): `false` apaga todo el
  movimiento de GSAP; la página queda completa y estática.
- `prefers-reduced-motion: reduce` apaga GSAP y también las animaciones CSS decorativas.
- Si el CDN no carga o el script falla (hay `try/catch` que deshace todo), la página se
  ve completa. En celular (`max-width: 768px`) o equipos modestos: duraciones 30% más
  cortas, sin parallax ni desenfoque.
- Para quitar solo lo decorativo: borrar `.rings` y `.deco` del HTML.

**Pendiente**: las imágenes `hero.png`, `galeria-1.png`, `galeria-2.png` pesan ~2 MB
cada una (PNG); convertir a WebP/JPG mejoraría mucho la carga. No se hizo para no
tocar los assets.
