// Funciones matemáticas puras: no tocan el DOM ni el estado global.


// Convierte un valor de input a número. Devuelve null si está vacío o no es válido.
function aNumero(valor) {
  if (valor === null || valor === undefined || String(valor).trim() === "") return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

// Redondea a 2 decimales (evita errores de coma flotante).
function redondear(n) {
  return Math.round(n * 100) / 100;
}

// Rendimiento = (obtenido / máximo) × 100. Evita división entre cero.
function calcularRendimiento(obtenido, maximo) {
  if (!(maximo > 0)) return 0;
  return (obtenido / maximo) * 100;
}

// Ponderado = (rendimiento × porcentaje) / 100
function calcularPonderado(rendimiento, porcentaje) {
  return (rendimiento * porcentaje) / 100;
}

// Formato con 2 decimales y coma. Si no es un número finito devuelve "—".
function formatear(n) {
  if (n === null || !Number.isFinite(n)) return "—";
  return redondear(n).toFixed(2).replace(".", ",");
}

// Calcula todo el resultado a partir del estado.
function calcularTodo(est) {
  const erroresPesos = validarPesos(est.pesos);
  const pesosValidos = erroresPesos.length === 0;
  const erroresMinimo = validarMinimo(est.minimo);

  // --- Tareas ---
  const erroresTareas = est.tareas.length === 0
    ? [{ tipo: "vacio", msg: "Debes registrar al menos una tarea." }]
    : [];
  let totalMax = 0;
  let totalObt = 0;
  est.tareas.forEach((t) => {
    totalMax += aNumero(t.max) || 0;
    totalObt += aNumero(t.obtenido) || 0;
  });
  const tareasValidas = erroresTareas.length === 0 && totalMax > 0;
  const tareas = {
    cantidad: est.tareas.length,
    totalMax,
    totalObt,
    rendimiento: tareasValidas ? calcularRendimiento(totalObt, totalMax) : null,
    errores: erroresTareas,
  };

  // --- Exámenes ---
  const parcial = calcularExamen(est.parcial, "Examen parcial");
  const final = calcularExamen(est.final, "Examen final");

  // --- Ponderados (solo si el componente y los porcentajes son válidos) ---
  const componentes = { tareas, parcial, final };
  for (const clave in componentes) {
    const comp = componentes[clave];
    comp.ponderado = (comp.rendimiento !== null && pesosValidos)
      ? calcularPonderado(comp.rendimiento, aNumero(est.pesos[clave]))
      : null;
  }

  // --- Calificación final ---
  const errores = [...erroresPesos, ...erroresMinimo, ...tareas.errores, ...parcial.errores, ...final.errores];
  const hayTodo = tareas.ponderado !== null && parcial.ponderado !== null && final.ponderado !== null;
  const total = (errores.length === 0 && hayTodo)
    ? tareas.ponderado + parcial.ponderado + final.ponderado
    : null;

  let estado = "incompleto";
  if (total !== null) {
    estado = redondear(total) >= aNumero(est.minimo) ? "aprobado" : "no-aprobado";
  }

    return { erroresPesos, erroresMinimo, tareas, parcial, final, total, estado, errores };
}

function calcularExamen(examen, etiqueta) {
  const errores = validarPuntajes(examen.max, examen.obtenido, etiqueta);
  const rendimiento = errores.length === 0
    ? calcularRendimiento(aNumero(examen.obtenido), aNumero(examen.max))
    : null;
  return { errores, rendimiento };
}
