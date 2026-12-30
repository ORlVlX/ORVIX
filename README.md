# ORVIX — Landing pages y tiendas online Shopify

Sitio web estático (HTML5, CSS3 y JavaScript nativo) para **ORVIX**, marca dedicada al diseño y desarrollo de landing pages y tiendas online con Shopify para negocios en Perú.

- **Slogan:** We build digital growth.
- **Idioma:** español (Perú).
- **Sin dependencias, sin frameworks, sin paso de compilación y sin backend.**

---

## 1. Cómo previsualizar

El sitio se sirve como archivos estáticos. Desde la carpeta `orvix/`:

```bash
# Opción recomendada (Python 3)
python -m http.server 4173 --bind 127.0.0.1
# Abrir http://127.0.0.1:4173/
```

También funciona con `npx serve .`, la extensión Live Server de VS Code o abriendo `index.html` directamente en el navegador. Se recomienda usar `http://localhost` o `http://127.0.0.1` porque el portapapeles moderno (`navigator.clipboard`) requiere un contexto seguro; en `file://` el sitio usa automáticamente el método alternativo.

---

## 2. Estructura de archivos

```
orvix/
├─ index.html                  Página completa (contenido, secciones, sprite SVG, SEO)
├─ styles.css                  Diseño, temas claro/oscuro, animaciones y responsive
├─ script.js                   Configuración + toda la lógica (sin librerías)
├─ README.md                   Este documento
└─ assets/
   ├─ favicon.svg              Favicon (símbolo de apertura)
   ├─ apple-touch-icon.png     Icono para iOS (180 × 180)
   ├─ og-orvix.png             Imagen Open Graph / redes (1200 × 630)
   ├─ orvix-symbol.svg         Símbolo (editable)
   ├─ orvix-logo.svg           Logotipo horizontal para fondos claros
   ├─ orvix-logo-light.svg     Logotipo horizontal para fondos oscuros
   ├─ orvix-logo-compact.svg   Logotipo compacto para fondos oscuros
   └─ fonts/
      ├─ manrope-latin.woff2            Tipografía de texto (variable, 200–800)
      ├─ space-grotesk-latin.woff2      Tipografía de títulos (variable, 300–700)
      ├─ OFL-Manrope.txt                Licencia SIL Open Font License 1.1
      └─ OFL-SpaceGrotesk.txt           Licencia SIL Open Font License 1.1
```

Las tipografías se alojan localmente (no se llama a Google Fonts ni a CDNs). Las imágenes del hero, los mockups, las ilustraciones y los iconos son HTML/CSS/SVG originales; no hay fotografías ni recursos externos.

---

## 3. Configuración: `ORVIX_CONFIG` en `script.js`

Todo lo comercial está centralizado en el objeto `ORVIX_CONFIG` al inicio de `script.js` (congelado con `Object.freeze`). El HTML se hidrata desde ahí al cargar la página.

```js
var ORVIX_CONFIG = Object.freeze({
  prices: {
    landing: { name: 'Landing Page', regular: 1100, promo: 999, delivery: '5 a 7 días hábiles', ... },
    shopify: { name: 'Tienda Online Shopify', regular: 2811, promo: 1811, delivery: '10 a 15 días hábiles', ... }
  },
  promo:   { endIso: '2027-01-10T23:59:59-05:00', endLabel: '10 de enero de 2027' },
  whatsapp:{ number: '51947889627', display: '+51 947 889 627' },
  social:  { tiktok: '' },                       // vacío = no se muestra TikTok
  future:  { name: 'Videos publicitarios', price: '2 videos publicitarios por S/150.', unlockClients: 20, condition: '...' },
  limits:  { productsMin: 1, productsMax: 500, contactDescriptionMin: 12 }
});
```

### 3.1 Precios y promoción

Los precios se muestran en un solo lugar: `ORVIX_CONFIG.prices`. En el HTML los elementos llevan atributos que se rellenan al cargar:

- `data-price="landing|shopify"` + `data-price-type="regular|promo|savings|savings-label"`
- `data-service-price="landing|shopify"` (botones de servicio)
- `data-promo-end-label`, `data-promo-label`, `data-savings-wrap="landing|shopify"`

**Para cambiar un precio**, edita `regular` y `promo` en `script.js`. Recomendación: actualiza también los valores escritos directamente en `index.html` (precios de las tarjetas, FAQ y banner) para que el contenido sin JavaScript siga siendo coherente.

**Para cambiar o ampliar la promoción**, edita `promo.endIso` (fecha y hora con zona horaria de Perú, `-05:00`) y `promo.endLabel` (texto visible). No hay cupones ni códigos.

Cuando `Date.now()` supera `endIso`, el sitio **se actualiza solo**:

- Muestra el precio regular en tarjetas, cotizador, botones y mensaje de WhatsApp.
- Oculta banner promocional, tachados, etiquetas de ahorro y textos de "ahorro".
- Cambia las etiquetas a "Precio vigente" y "Regular".
- Reescribe las respuestas 1 y 2 de las preguntas frecuentes con el precio regular.

Pasada la promoción, revisa si el texto estático de las FAQ (sin JavaScript) y la imagen `og-orvix.png` siguen siendo coherentes; la imagen OG no muestra precios, así que no requiere cambios por este motivo.

### 3.2 WhatsApp

- `whatsapp.number`: número en formato internacional sin `+`, espacios ni guiones (actualmente `51947889627`).
- `whatsapp.display`: texto visible (actualmente `+51 947 889 627`).

Los enlaces `[data-wa-link]`, `#wa-link` y `#contact-wa-link` se generan con `https://wa.me/<numero>?text=<mensaje codificado>`. Los mensajes se construyen en `buildQuoteMessage()` (cotizador) y `buildContactMessage()` (contacto).

### 3.3 TikTok

`social.tiktok` está vacío de forma intencional: el enlace se oculta y se le quita el `href`. Para mostrarlo, asigna una URL `https://` válida (por ejemplo `https://www.tiktok.com/@tu-cuenta`). No se muestran otras redes sociales.

### 3.4 Videos publicitarios (servicio futuro)

Es una tarjeta informativa bloqueada, sin campos seleccionables y sin precio dentro del cotizador. El texto se hidrata desde `future.price` y `future.condition`. No agregues el precio de videos al cotizador hasta que el servicio exista realmente y se decida habilitarlo.

---

## 4. Funcionalidades implementadas

- **Cabecera fija translúcida** con logo, navegación (Inicio, Servicios, Proceso, Precios, Preguntas frecuentes, Contacto), CTA "Solicitar propuesta", estado activo según la sección visible y barra de progreso de lectura.
- **Menú móvil accesible** (≤ 1180 px): se abre con botón, atrapa el foco, cierra con `Escape`, con clic fuera o al elegir un enlace, y devuelve el foco al botón.
- **Tema claro/oscuro** con persistencia en `localStorage` (`orvix-theme`) y detección previa al pintado para evitar destellos.
- **Hero** con título y descripción solicitados, CTAs "Ver precios" y "Conocer servicios" y composición visual original de navegador y tienda en HTML/CSS/SVG.
- **Servicios**: Landing Page y Tienda Online Shopify con entregables, tiempos estimados y condiciones (dominio `.pe` incluido el primer año y renovación a cargo del cliente; suscripción de Shopify y costos de terceros no incluidos; productos o integraciones adicionales se cotizan aparte; carga inicial de hasta 20 productos; orientación de uso).
- **Soluciones para necesidades**: cuatro situaciones ilustrativas (vendedores por Instagram/WhatsApp, marcas de ropa, anunciantes que buscan consultas y emprendimientos que ordenan catálogo), con aviso explícito de que no son clientes ni proyectos ejecutados.
- **Proceso interactivo** de 4 etapas (Descubrimiento, Planificación y diseño, Desarrollo, Entrega y lanzamiento) con pestañas accesibles (clic y teclado: flechas, Inicio, Fin).
- **Precios** en soles: S/1,100 → **S/999** (ahorro S/101) y S/2,811 → **S/1,811** (ahorro S/1,000), con precio regular tachado, precio promocional destacado, fecha de vigencia, detalle completo de lo incluido, condiciones y botones que seleccionan el servicio en el cotizador y llevan hasta él.
- **Cotizador** (`#cotizador`):
  - Selección de servicio con tarjetas tipo radio; empieza sin servicio seleccionado.
  - Campos opcionales: nombre del cliente, negocio o marca, tipo de negocio, descripción breve, necesidades adicionales y cantidad de productos (solo para Shopify, entre 1 y 500; nunca se muestran productos si el servicio es Landing).
  - Resumen dinámico: servicio, entrega estimada, precio regular, precio promocional, ahorro, datos del proyecto, precio final y letra pequeña.
  - Sin cupones, códigos ni descuentos adicionales.
  - Botón **Reiniciar cotización** que limpia servicio, campos, mensaje y resumen.
- **Solicitud lista** (`#solicitud`), visible al elegir servicio:
  - Título exacto "Tu solicitud está lista" y vista previa del mensaje.
  - El mensaje omite los campos opcionales vacíos (no hay marcadores ni "Sin datos").
  - **Copiar mensaje** conserva los saltos de línea; muestra el toast y cambia la etiqueta a "¡Mensaje copiado!" durante 2,4 s. Si el portapapeles falla, muestra un cuadro de texto seleccionable para copiar manualmente.
  - **Contratar por WhatsApp** abre `wa.me` en una pestaña nueva con el número y el texto codificado. El sitio **no envía nada** por sí solo.
  - "¿Cómo enviar tu solicitud?" con 7 pasos e iconos.
- **Formulario de contacto**: nombre completo, correo, nombre del negocio (opcional), tipo de proyecto, presupuesto aproximado, fecha estimada de lanzamiento (opcional, no anterior a hoy) y descripción. Validación en el cliente con resumen de errores, mensajes por campo y foco accesible. Al enviar no se hace ninguna petición de red: genera una vista previa, descarga un `.txt` (`solicitud-orvix-<negocio>.txt`), permite copiar el mensaje y prepara el enlace de WhatsApp.
- **Preguntas frecuentes**: 12 preguntas en acordeón (una abierta a la vez, navegación con flechas) y datos estructurados `FAQPage` generados desde el propio contenido.
- **Pie de página**: logotipo, slogan, descripción, enlaces de navegación y servicios, contacto por WhatsApp, "Volver arriba", marca de agua decorativa y año de copyright automático.
- **Extras**: animaciones de entrada con `IntersectionObserver`, respeto a `prefers-reduced-motion`, botón flotante "Volver arriba" (oculto en ≤ 640 px para no tapar precios ni CTA), toasts accesibles, enlace "Saltar al contenido principal", focus visible, `aria-*` en componentes interactivos y SEO básico (title, description, Open Graph, Twitter Card, favicon, `lang="es-PE"`).

---

## 5. Mensajes generados

### Cotizador (Landing Page, sin datos opcionales)

```
Estoy interesado/a en contratar una Landing Page.

- Servicio: Landing Page
- Precio promocional: S/999

Me gustaría recibir más información sobre el proceso de contratación y los siguientes pasos.

¡Gracias!
```

### Cotizador (Tienda Online Shopify, con datos)

```
Estoy interesado/a en contratar una Tienda Online con Shopify.

- Servicio: Tienda Online Shopify
- Nombre: María Fernanda Quispe
- Negocio: Estudio Norte
- Tipo de negocio: Moda y accesorios
- Productos iniciales: 24
- Precio promocional: S/1,811

Descripción de mi proyecto:
Marca de ropa urbana que necesita un catálogo claro para vender en línea.

Necesidades adicionales:
Integración con Instagram y catálogo en PDF.

Me gustaría recibir más información sobre el proceso de contratación y los siguientes pasos.

¡Gracias!
```

### Contacto

```
Hola, quiero solicitar una propuesta a ORVIX.

- Nombre completo: Ana Torres
- Correo electrónico: ana.torres@correo.com
- Nombre del negocio: Café Andino
- Tipo de proyecto: Landing Page
- Presupuesto aproximado: Entre S/1,000 y S/2,000
- Fecha estimada de lanzamiento: 15 de febrero de 2027

Descripción del proyecto:
Necesito una landing para promocionar mi cafetería.
Quiero recibir consultas por WhatsApp.

Quedo atento/a a los siguientes pasos.

¡Gracias!
```

Las líneas opcionales (negocio, fecha, etc.) solo aparecen si el usuario las completa. Cuando la promoción está vencida, la línea de precio pasa a `- Precio: S/1,100` o `- Precio: S/2,811`.

---

## 6. Publicación

El sitio no necesita compilación: se publica subiendo el **contenido de la carpeta `orvix/`** (no la carpeta padre) a cualquier hosting estático.

- **Netlify Drop / Vercel / Cloudflare Pages:** arrastra la carpeta `orvix` o conecta el repositorio indicando esa carpeta como directorio de salida; no hay comando de build.
- **GitHub Pages:** sube el contenido de `orvix/` a la rama de publicación (`main` o `gh-pages`).
- **Hosting tradicional (cPanel, Plesk, etc.):** copia los archivos a `public_html` o a la carpeta del dominio.

Antes de publicar en el dominio definitivo:

1. En `index.html`, cambia `og:image` por la **URL absoluta** de la imagen (`https://tu-dominio.pe/assets/og-orvix.png`).
2. Añade `<link rel="canonical" href="https://tu-dominio.pe/">` si el sitio vivirá en un dominio propio.
3. Si usas un dominio distinto, revisa que `ORVIX_CONFIG.promo.endIso` conserve la zona horaria `-05:00` (hora de Perú).
4. Sirve el sitio por **HTTPS** para que el portapapeles funcione de forma nativa en todos los navegadores.

No se ha configurado ningún alojamiento, dominio ni certificado: el sitio solo se ha probado en local.

---

## 7. Pruebas realizadas (resumen)

Todas las pruebas se ejecutaron en local con `http://127.0.0.1:4173/`, Google Chrome de escritorio en modo headless y Playwright como herramienta de prueba (fuera del proyecto; el sitio no incluye dependencias).

| Prueba | Resultado |
| --- | --- |
| Comprobaciones funcionales automatizadas (casos A–I, formulario de contacto, proceso, FAQ, tema, menú móvil, skip link, scroll, promo vencida simulada) | **93/93 correctas** |
| Auditoría de anchos 375, 430, 768, 1024, 1440 y 1920 px (desbordamiento horizontal, elementos interactivos fuera de pantalla, consola) | **0 desbordamientos, 0 errores** en los 6 anchos |
| axe-core 4.14.1 (WCAG 2.x A/AA) en 1440 px oscuro/claro y 375 px oscuro/claro | **0 violaciones** en las 4 combinaciones; quedan como "revisión manual" los contrastes sobre fondos con degradados o pseudo-elementos decorativos |
| Revisión visual | Capturas de escritorio (1440, 1920), tablet (768, 1024) y móvil (375, 320) en tema oscuro y claro |
| Promo vencida | Simulada con fecha 12/01/2027: precios regulares, banners ocultos, FAQ actualizadas y mensaje con "Precio" en lugar de "Precio promocional" |

Durante la revisión se corrigieron, entre otros: el solapamiento del botón flotante "Volver arriba" con precios y CTA en móvil (ahora se oculta en ≤ 640 px), el contraste de etiquetas y botones azules en tema claro (nuevos tokens `--chip-bg` / `--chip-text`), el rol ARIA inválido de los paneles del proceso, nombres accesibles de los enlaces de soluciones, la marca de agua del pie (ahora SVG decorativo) y la codificación de los textos de los SVG del logotipo.

### Casos verificados (A–I)

- **A. Landing:** S/999, ahorro S/101, entrega 5–7 días hábiles, mensaje exacto y enlace `wa.me/51947889627`.
- **B. Shopify:** S/1,811, ahorro S/1,000, entrega 10–15 días hábiles, mensaje con "Tienda Online con Shopify" y condiciones de suscripción.
- **C. Cambio de servicio:** desde las tarjetas, desde los botones de precios y desde las soluciones; actualiza precio, mensaje y enlace, marca la tarjeta y desplaza al cotizador.
- **D. Edición de datos:** cualquier cambio en los campos actualiza el mensaje, la vista previa y el enlace de WhatsApp en tiempo real.
- **E. Opcionales vacíos:** se omiten por completo, sin placeholders ni etiquetas vacías.
- **F. Copiar:** el texto pegado conserva todos los saltos de línea; Windows normaliza los saltos a CRLF al leer el portapapeles, el contenido es idéntico. Se probó también el fallo forzado del portapapeles y el cuadro de copia manual.
- **G. WhatsApp:** número y texto codificados correctamente, apertura en pestaña nueva con `rel="noopener noreferrer"`.
- **H. Videos publicitarios:** bloqueados, sin control seleccionable, con el texto "Próximamente", la condición exacta de los primeros 20 clientes y sin precio en el cotizador.
- **I. Reiniciar:** limpia servicio, campos, contadores, resumen y mensaje, oculta la solicitud y devuelve el foco.

---

## 8. Limitaciones y notas

- **No hay backend ni envío real de mensajes.** El sitio no afirma que una solicitud haya sido enviada: genera el texto, lo copia/descarga y abre WhatsApp para que la persona lo revise y pulse enviar.
- **WhatsApp:** el comportamiento de `wa.me` depende de la app o de WhatsApp Web instalada en el dispositivo. No se probó el envío real desde un teléfono físico; las pruebas verifican la URL generada, no la entrega del mensaje.
- **Portapapeles:** requiere contexto seguro (HTTPS o localhost) y permiso del navegador. Si falla, se ofrece el cuadro de texto para copiar manualmente. El texto en el portapapeles puede variar en sus saltos de línea según el sistema operativo (LF/CRLF), algo ajeno al sitio.
- **Datos comerciales:** precios, promoción, condiciones y número de WhatsApp son configurables y deben mantenerse actualizados manualmente en `ORVIX_CONFIG` (y, para contenido sin JavaScript, en el HTML). No hay integración con pasarelas de pago, CRM ni analítica.
- **Marca:** ORVIX se presenta como marca, sin afirmar que sea una empresa legalmente constituida. No se incluyen clientes, testimonios, resultados, estadísticas, trayectoria, correo electrónico, dirección ni redes sociales inventadas. El único canal de contacto es el WhatsApp configurado.
- **Sin JavaScript:** el contenido principal y los precios estáticos siguen siendo legibles, pero el cotizador, el formulario, el menú móvil y el cambio de tema no funcionan (el atributo `hidden` de `#solicitud` y del menú se mantiene). Se recomienda mantener actualizados los textos estáticos si se cambian precios.
- **SEO:** `og:image` es relativa hasta que se publique en un dominio; las etiquetas sociales requieren URL absoluta para funcionar en la mayoría de plataformas.
- **Navegadores:** diseñado y probado en Chrome/Edge actuales. Usa `:has()` en algunos estilos progresivos, `IntersectionObserver`, `navigator.clipboard` y propiedades modernas de CSS (`clamp`, container queries en los mockups); en navegadores muy antiguos puede degradar su apariencia sin romper el contenido.
- **Rendimiento:** sin imágenes pesadas ni librerías; las tipografías son dos archivos WOFF2 de ~25 KB cada uno. No se ejecutó una auditoría Lighthouse formal.

---

## 9. Créditos y licencias

- **Tipografías:** Manrope (Mikhail Sharanda / The Manrope Project Authors) y Space Grotesk (Florian Karsten), ambas bajo SIL Open Font License 1.1. Los textos completos están en `assets/fonts/OFL-Manrope.txt` y `assets/fonts/OFL-SpaceGrotesk.txt`.
- **Marca ORVIX:** símbolo de apertura, logotipos y palabra vectorizada son originales del proyecto y se pueden editar en `assets/*.svg` o directamente en `index.html`.
- **Iconos e ilustraciones:** SVG originales incluidos en el sprite de `index.html`.
