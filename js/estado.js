// Estado de la aplicación y operaciones sobre el array de tareas.
// Los valores de los inputs se guardan como texto para poder detectar campos vacíos.

const PESOS_INICIALES = { tareas: "", parcial: "", final: "" }; // solo valores iniciales editables

function crearEstadoInicial() {
  return {
    pesos: { ...PESOS_INICIALES },
    minimo: "60",             // valor inicial editable
    tareas: [],              // { id, nombre, max, obtenido }
    parcial: { max: "", obtenido: "" },
    final: { max: "", obtenido: "" },
    editandoId: null,        // id de la tarea que se está editando (o null)
    siguienteId: 1,
  };
}

let estado = crearEstadoInicial();

function agregarTarea(nombre, max, obtenido) {
  estado.tareas.push({
    id: estado.siguienteId++,
    nombre: nombre.trim(),
    max: aNumero(max),
    obtenido: aNumero(obtenido),
  });
}

function actualizarTarea(id, nombre, max, obtenido) {
  const tarea = estado.tareas.find((t) => t.id === id);
  if (!tarea) return;
  tarea.nombre = nombre.trim();
  tarea.max = aNumero(max);
  tarea.obtenido = aNumero(obtenido);
}

function eliminarTarea(id) {
  estado.tareas = estado.tareas.filter((t) => t.id !== id);
}

function reiniciarEstado() {
  estado = crearEstadoInicial();
}
