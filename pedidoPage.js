// pedidoPage.js
// Controlador de la vista "Tomar pedido".
// Es el único archivo que toca el DOM en esta página; la lógica de negocio
// (cálculo de IVA, validación, fetch del menú) vive en módulos aparte.

import { obtenerMenuConReintentos } from "./menuFlow.js";
import { validarPedido, calcularPedido, formatearMoneda } from "./pedidos.js";

let menuActual = [];

const el = {
  select: document.getElementById("plato"),
  cantidad: document.getElementById("cantidad"),
  precio: document.getElementById("precio"),
  boton: document.getElementById("btnProcesar"),
  resultado: document.getElementById("res"),
  avisoMenu: document.getElementById("avisoMenu"),
};

async function cargarMenuEnSelect() {
  el.select.innerHTML = '<option value="">--Cargando menú--</option>';
  if (el.avisoMenu) el.avisoMenu.textContent = "";
  try {
    const { menu, desdeCache } = await obtenerMenuConReintentos();
    menuActual = menu;
    el.select.innerHTML = '<option value="">--Selecciona plato--</option>';
    menuActual.forEach((plato) => {
      const opt = document.createElement("option");
      opt.value = plato.id;
      opt.textContent = `${plato.name} (${formatearMoneda(plato.price)})`;
      el.select.appendChild(opt);
    });
    if (desdeCache && el.avisoMenu) {
      el.avisoMenu.textContent =
        "No hay conexión con el servidor: mostrando el último menú guardado.";
      el.avisoMenu.className = "mensaje error";
    }
  } catch (err) {
    console.error("Error cargando menú:", err);
    el.select.innerHTML = '<option value="">--Error cargando menú--</option>';
    if (el.avisoMenu) {
      el.avisoMenu.textContent = "No se pudo cargar el menú. Verifica tu conexión.";
      el.avisoMenu.className = "mensaje error";
    }
  }
}

function autocompletarPrecio() {
  const plato = menuActual.find((p) => String(p.id) === el.select.value);
  el.precio.value = plato ? plato.price : "";
}

function limpiarFormulario() {
  el.select.value = "";
  el.cantidad.value = "";
  el.precio.value = "";
}

function procesarPedido() {
  const datos = {
    platoId: el.select.value,
    cantidad: Number(el.cantidad.value),
    precioUnitario: Number(el.precio.value),
  };

  const validacion = validarPedido(datos);
  if (!validacion.ok) {
    el.resultado.textContent = validacion.mensaje;
    el.resultado.classList.add("mensaje", "error");
    return;
  }

  const { subtotal, iva, total } = calcularPedido(datos);
  const nombrePlato =
    menuActual.find((p) => String(p.id) === datos.platoId)?.name || datos.platoId;

  el.resultado.classList.remove("error");
  el.resultado.textContent =
    `Pedido: ${nombrePlato}\n` +
    `Subtotal: ${formatearMoneda(subtotal)}\n` +
    `IVA (19%): ${formatearMoneda(iva)}\n` +
    `Total: ${formatearMoneda(total)}`;

  limpiarFormulario();
}

el.select.addEventListener("change", autocompletarPrecio);
el.boton.addEventListener("click", procesarPedido);

cargarMenuEnSelect();
