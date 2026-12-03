// Punto de entrada: conecta los eventos con el estado y vuelve a calcular.

function actualizar() {
  const resultado = calcularTodo(estado);
  renderizarTodo(resultado);
}

function limpiarFormularioTarea() {
  $("form-tarea").reset();
  estado.editandoId = null;
  $("btn-guardar-tarea").textContent = "Agregar tarea";
  $("btn-cancelar-edicion").hidden = true;
  mostrarErrores("errores-tarea", []);
}

function conectarEventos() {
  // Porcentajes
  ["tareas", "parcial", "final"].forEach((k) => {
    $("peso-" + k).addEventListener("input", (e) => {
      estado.pesos[k] = e.target.value;
      actualizar();
    });
  });

  // Porcentaje mínimo de aprobación
  $("minimo-aprobacion").addEventListener("input", (e) => {
    estado.minimo = e.target.value;
    actualizar();
  });

  // Exámenes
  ["parcial", "final"].forEach((k) => {
    $(k + "-max").addEventListener("input", (e) => { estado[k].max = e.target.value; actualizar(); });
    $(k + "-obtenido").addEventListener("input", (e) => { estado[k].obtenido = e.target.value; actualizar(); });
  });

  // Formulario de tareas (agregar o guardar edición)
  $("form-tarea").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = $("tarea-nombre").value;
    const max = $("tarea-max").value;
    const obtenido = $("tarea-obtenido").value;

    const errores = validarTarea(nombre, max, obtenido);
    if (errores.length > 0) {
      mostrarErrores("errores-tarea", errores);
      return;
    }

    if (estado.editandoId === null) agregarTarea(nombre, max, obtenido);
    else actualizarTarea(estado.editandoId, nombre, max, obtenido);

    limpiarFormularioTarea();
    actualizar();
  });

  $("btn-cancelar-edicion").addEventListener("click", limpiarFormularioTarea);

  // Botones Editar / Eliminar (delegación de eventos sobre la tabla)
  $("tabla-tareas").addEventListener("click", (e) => {
    const boton = e.target.closest("button");
    if (!boton) return;
    const id = Number(boton.dataset.id);

    if (boton.dataset.accion === "eliminar") {
      eliminarTarea(id);
      if (estado.editandoId === id) limpiarFormularioTarea();
      actualizar();
    } else if (boton.dataset.accion === "editar") {
      const t = estado.tareas.find((x) => x.id === id);
      if (!t) return;
      $("tarea-nombre").value = t.nombre;
      $("tarea-max").value = t.max;
      $("tarea-obtenido").value = t.obtenido;
      estado.editandoId = id;
      $("btn-guardar-tarea").textContent = "Guardar cambios";
      $("btn-cancelar-edicion").hidden = false;
      mostrarErrores("errores-tarea", []);
      $("tarea-nombre").focus();
    }
  });

  // Restablecer
  $("btn-reiniciar").addEventListener("click", () => {
    if (!confirm("¿Seguro que quieres borrar todos los datos y comenzar de nuevo?")) return;
    reiniciarEstado();
    limpiarFormularioTarea();
    cargarValoresIniciales();
    actualizar();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  cargarValoresIniciales();
  conectarEventos();
  actualizar();
});
