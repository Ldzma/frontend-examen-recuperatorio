// Funciones que dibujan el estado y los resultados en pantalla.

const $ = (id) => document.getElementById(id);

function pct(n) {
  return n === null ? "—" : formatear(n) + " %";
}

function mostrarErrores(idLista, errores) {
  const ul = $(idLista);
  ul.innerHTML = "";
  errores.forEach((e) => {
    const li = document.createElement("li");
    li.textContent = e.msg;
    ul.appendChild(li);
  });
}

function ponerInsignia(elemento, texto, clase) {
  elemento.textContent = texto;
  elemento.className = "insignia " + clase;
}

// Carga en los inputs los valores del estado (al iniciar y al restablecer).
function cargarValoresIniciales() {
  ["tareas", "parcial", "final"].forEach((k) => { $("peso-" + k).value = estado.pesos[k]; });
  ["parcial", "final"].forEach((k) => {
    $(k + "-max").value = estado[k].max;
    $(k + "-obtenido").value = estado[k].obtenido;
  });
}

function renderizarPesos(r) {
  let suma = 0;
  ["tareas", "parcial", "final"].forEach((k) => { suma += aNumero(estado.pesos[k]) || 0; });
  $("suma-pesos").textContent = formatear(suma) + " %";
  if (r.erroresPesos.length === 0) ponerInsignia($("estado-pesos"), "Configuración válida", "ok");
  else ponerInsignia($("estado-pesos"), "Configuración inválida", "error");
  mostrarErrores("errores-pesos", r.erroresPesos);
}

function renderizarTareas(r) {
  const tbody = $("tabla-tareas");
  tbody.innerHTML = "";

  if (estado.tareas.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.className = "vacio";
    td.textContent = "Aún no hay tareas. Agrega la primera con el formulario.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  estado.tareas.forEach((t) => {
    const tr = document.createElement("tr");
    const rend = calcularRendimiento(t.obtenido, t.max);
    [t.nombre, formatear(t.max), formatear(t.obtenido), pct(rend)].forEach((texto) => {
      const td = document.createElement("td");
      td.textContent = texto;
      tr.appendChild(td);
    });

    const tdAcc = document.createElement("td");
    tdAcc.className = "acciones";
    tdAcc.appendChild(crearBotonAccion("Editar", "editar", t.id));
    tdAcc.appendChild(crearBotonAccion("Eliminar", "eliminar", t.id));
    tr.appendChild(tdAcc);
    tbody.appendChild(tr);
  });

  $("tareas-cantidad").textContent = r.tareas.cantidad;
  $("tareas-total-max").textContent = formatear(r.tareas.totalMax);
  $("tareas-total-obt").textContent = formatear(r.tareas.totalObt);
  $("tareas-rendimiento").textContent = pct(r.tareas.rendimiento);
}

function crearBotonAccion(texto, accion, id) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn-chico" + (accion === "eliminar" ? " btn-peligro" : "");
  b.textContent = texto;
  b.dataset.accion = accion;
  b.dataset.id = id;
  return b;
}

// Reutilizada para el parcial y el final.
function renderizarExamen(clave, r) {
  $(clave + "-rendimiento").textContent = pct(r[clave].rendimiento);
  $(clave + "-ponderacion").textContent = pct(aNumero(estado.pesos[clave]));
  $(clave + "-ponderado").textContent = formatear(r[clave].ponderado);
  // En la sección solo se muestran los valores incorrectos (los vacíos se listan en el resumen)
  mostrarErrores("errores-" + clave, r[clave].errores.filter((e) => e.tipo === "invalido"));
}

function renderizarResumen(r) {
  ["tareas", "parcial", "final"].forEach((k) => {
    $("res-" + k + "-rend").textContent = pct(r[k].rendimiento);
    $("res-" + k + "-peso").textContent = pct(aNumero(estado.pesos[k]));
    $("res-" + k + "-res").textContent = formatear(r[k].ponderado);
  });

  let sumaPesos = 0;
  ["tareas", "parcial", "final"].forEach((k) => { sumaPesos += aNumero(estado.pesos[k]) || 0; });
  $("res-total-peso").textContent = pct(sumaPesos);
  $("res-total-res").textContent = formatear(r.total);

  $("nota-final").textContent = r.total === null ? "—" : formatear(r.total) + " de 100 puntos";

  const estadoEl = $("estado-final");
  if (r.estado === "aprobado") ponerInsignia(estadoEl, "Aprobado", "ok");
  else if (r.estado === "no-aprobado") ponerInsignia(estadoEl, "No aprobado", "error");
  else ponerInsignia(estadoEl, "Datos incompletos o inválidos", "aviso");

  mostrarErrores("errores-resumen", r.errores);
}

function renderizarTodo(r) {
  renderizarPesos(r);
  renderizarTareas(r);
  renderizarExamen("parcial", r);
  renderizarExamen("final", r);
  renderizarResumen(r);
}
