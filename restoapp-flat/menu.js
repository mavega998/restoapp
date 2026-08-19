// js/menu.js
// Responsabilidad única: obtener y normalizar el menú desde Firebase.
// No manipula el DOM directamente (Ejercicio 5: separar lógica de negocio de la manipulación del DOM).
// El módulo que llama decide qué hacer con los datos (ej. pintar un <select>).

import { ENDPOINTS } from "./firebaseConfig.js";

/**
 * Normaliza la respuesta de Firebase (puede venir como array o como objeto)
 * a una lista uniforme de platos: [{ id, name, price }, ...]
 * Exportada (antes era privada) para que pocketflow pueda usarla como paso
 * independiente del flujo (lógica pura, sin red, no necesita reintentos).
 */
export function normalizarMenu(data) {
  const items = [];

  if (Array.isArray(data)) {
    data.forEach((item, idx) => {
      if (!item) return;
      const id = item.id ?? idx;
      items.push(construirItem(id, item));
    });
  } else if (data && typeof data === "object") {
    Object.entries(data).forEach(([key, item]) => {
      items.push(construirItem(key, item || {}));
    });
  }

  return items;
}

function construirItem(id, item) {
  return {
    id,
    name: item.name || `Plato ${id}`,
    price: Number(item.price ?? item.precio ?? 0),
  };
}

/**
 * Hace únicamente la llamada de red a Firebase y devuelve el JSON crudo,
 * sin normalizar. Separada de obtenerMenu() para que un Node de pocketflow.js
 * pueda reintentar solo este paso (el que realmente puede fallar por red),
 * sin repetir la normalización en cada intento.
 */
export async function fetchMenuRaw() {
  const res = await fetch(ENDPOINTS.menu);
  if (!res.ok) {
    throw new Error("No se pudo obtener el menú (respuesta no OK)");
  }
  return res.json();
}

/**
 * Obtiene el menú actual desde Firebase Realtime Database.
 * Uso simple, sin reintentos. Para reintentos + fallback a caché local,
 * usa obtenerMenuConReintentos() en menuFlow.js.
 * @returns {Promise<Array<{id:string, name:string, price:number}>>}
 */
export async function obtenerMenu() {
  const data = await fetchMenuRaw();
  return normalizarMenu(data);
}

/**
 * Crea un plato nuevo en Firebase.
 * @param {{name: string, price: number}} plato
 */
export async function crearPlato(plato) {
  const res = await fetch(ENDPOINTS.menu, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(plato),
  });
  if (!res.ok) {
    throw new Error("No se pudo crear el plato");
  }
  return res.json();
}
