// adminPage.js
// Controlador de la vista de administración. Exige sesión activa
// (requerirSesion redirige a login.html si no la hay) antes de hacer nada más.

import { requerirSesion, estaAutenticado, cerrarSesion } from "./auth.js";
import { crearProductoConReintentos } from "./menuFlow.js";

requerirSesion("login.html");

// requerirSesion() inicia la redirección pero no detiene la ejecución del
// script por sí sola, así que cortamos aquí para no conectar listeners
// ni hacer llamadas de red en una página que ya está siendo abandonada.
if (!estaAutenticado()) {
  throw new Error("Sesión no activa: redirigiendo a login.");
}

const el = {
  nombre: document.getElementById("nombre"),
  precio: document.getElementById("precioNuevo"),
  boton: document.getElementById("btnCrear"),
  mensaje: document.getElementById("prodMsg"),
  logout: document.getElementById("btnLogout"),
};

async function manejarCrearProducto() {
  const nombre = el.nombre.value.trim();
  const precio = Number(el.precio.value);

  if (!nombre || !(precio > 0)) {
    el.mensaje.textContent = "Ingresa un nombre y un precio válido (> 0).";
    el.mensaje.className = "mensaje error";
    return;
  }

  el.boton.disabled = true;
  el.mensaje.textContent = "Creando (con reintentos automáticos si es necesario)...";
  el.mensaje.className = "mensaje";
  try {
    await crearProductoConReintentos({ name: nombre, price: precio });
    el.mensaje.textContent = "Producto creado correctamente.";
    el.mensaje.className = "mensaje exito";
    el.nombre.value = "";
    el.precio.value = "";
  } catch (err) {
    console.error("Error creando producto:", err);
    el.mensaje.textContent = err.message || "No se pudo crear el producto.";
    el.mensaje.className = "mensaje error";
  } finally {
    el.boton.disabled = false;
  }
}

function manejarLogout() {
  cerrarSesion();
  window.location.href = "login.html";
}

el.boton.addEventListener("click", manejarCrearProducto);
el.logout.addEventListener("click", manejarLogout);
