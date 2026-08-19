# CHANGELOG — Refactor RestoApp (legacy → MPA)

## Ejercicio extra — PocketFlow (resiliencia ante fallos de red)
Se integró un port en JS vanilla de [PocketFlow](https://github.com/The-Pocket/PocketFlow)
(framework minimalista de nodos con `prep → exec → post`, reintentos y fallback)
para las dos operaciones que dependen de Firebase y por lo tanto pueden fallar:

- `pocketflow.js` — el motor (`Node`, `BaseNode`, `Flow`), sin dependencias.
- `menuFlow.js` — los flujos concretos de RestoApp:
  - `obtenerMenuConReintentos()`: 3 intentos contra Firebase (1s de espera entre
    cada uno); si todos fallan, cae a la última copia del menú guardada en
    `localStorage`. Si tampoco hay caché, propaga el error.
  - `crearProductoConReintentos()`: 2 intentos antes de rendirse, con un
    mensaje de error más claro para el usuario.
- `pedidoPage.js` ahora muestra un aviso visible si el menú que se ve viene
  de la caché local (sin conexión) en vez de fallar en silencio.
- `menu.js` se dividió en `fetchMenuRaw()` (solo la llamada de red, la parte
  que puede fallar) y `normalizarMenu()` (lógica pura, sin reintentos
  necesarios), para que el nodo de PocketFlow reintente solo lo que
  realmente puede fallar.
- Probado con `test-pocketflow.mjs` (no incluido en la entrega final):
  reintentos hasta éxito, fallback tras agotar reintentos, y encadenado
  de nodos en un `Flow` — los tres casos pasan.

La primera entrega usaba `css/`, `js/` y `pages/`. Al descargar los archivos
sueltos desde el chat, esa jerarquía se perdía y los enlaces relativos
(`../css/styles.css`, `pages/pedido.html`, etc.) apuntaban a rutas que no
existían: por eso el CSS no cargaba y el botón "Inicio" daba error.
Se movieron todos los archivos a un único nivel (sin carpetas) y se
ajustaron los `href`/`src` para que sean nombres simples (`styles.css`,
`pedido.html`, `menu.js`...). Descarga el proyecto como `.zip` para
mantener esta estructura intacta.

Refactor realizado siguiendo los ejercicios del `README` del taller.
Base de datos actualizada a: `https://restaurante-1ab32-default-rtdb.firebaseio.com/`

## Ejercicio 1 — Convertir a MPA
- Se separó el único `index.html` monolítico en:
  - `index.html` — landing con navegación.
  - `pages/pedido.html` — vista del mesero (antes era todo el body de `index.html`).
  - `pages/login.html` — formulario de acceso, ahora en su propia página en vez de un `<div>` oculto.
  - `pages/admin.html` — creación de productos, protegida por sesión.
- Un único `css/styles.css` compartido por las cuatro páginas.

## Ejercicio 2 — Modularizar JavaScript
- `js/firebaseConfig.js` — URL de la base de datos en un solo lugar (antes estaba repetida como string literal en dos funciones).
- `js/menu.js` — obtener/crear platos (fetch a Firebase), sin tocar el DOM.
- `js/pedidos.js` — cálculo de subtotal/IVA/total y validación, funciones puras.
- `js/auth.js` — estado de sesión con `sessionStorage` en vez de la variable global `isLogged`.
- `js/pedidoPage.js`, `js/loginPage.js`, `js/adminPage.js` — controladores DOM, uno por página, cada uno importando solo lo que necesita.
- Todo usa ES Modules (`type="module"` + `import`/`export`); no quedan variables en `window`.

## Ejercicio 3 — Autenticación y seguridad
- Las credenciales siguen hardcodeadas en el cliente **a propósito**, con un comentario `TODO` explícito en `js/auth.js` para que el estudiante lo identifique y lo resuelva con Firebase Auth o un backend mínimo + reglas de seguridad en Realtime Database.
- El estado de sesión pasó de una variable global en memoria (`isLogged`, se perdía en cada recarga) a `sessionStorage`, y las páginas restringidas (`admin.html`) verifican la sesión al cargar (`requerirSesion`) en vez de solo esconder un `<div>` con CSS.
- Sigue pendiente (a propósito, para el ejercicio): reglas de escritura en Firebase que exijan autenticación real antes de aceptar un `POST` a `/menu.json`.

## Ejercicio 4 — Limpieza y pruebas
- Se eliminó `funcionObsoletaCalculoAnterior` (código muerto, nunca se llamaba).
- Se eliminó `.clase_redundante_que_no_se_usa` del CSS.
- Nombres de variables crípticos (`a`, `b`, `p`) reemplazados por nombres descriptivos (`platoId`, `cantidad`, `precioUnitario`).
- Validaciones más claras con mensajes específicos por campo, en vez de un único `alert("Error en datos")`.

## Ejercicio 5 — Buenas prácticas
- Lógica de negocio (`pedidos.js`, `menu.js`) separada de la manipulación del DOM (`*Page.js`).
- Manejo de errores con `try/catch` y feedback visible al usuario en vez de solo `console.error`.
- Botones se deshabilitan durante peticiones de red (`admin.html`) para evitar doble envío.

## Pendiente para los estudiantes (marcado con TODO en el código)
- Reemplazar la autenticación de cliente por Firebase Auth o backend propio.
- Añadir reglas de seguridad en Firebase Realtime Database.
- Agregar pruebas (manuales o automatizadas) para `pedidos.js`, que al ser funciones puras son las más fáciles de testear primero.
