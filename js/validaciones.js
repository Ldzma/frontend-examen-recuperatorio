// Cada validación devuelve una lista de errores: { tipo: "vacio" | "invalido", msg: "..." }

function validarPesos(pesos) {
  const nombres = { tareas: "Tareas", parcial: "Examen parcial", final: "Examen final" };
  const errores = [];
  let suma = 0;
  let todosValidos = true;

  for (const clave in nombres) {
    const n = aNumero(pesos[clave]);
    if (n === null) {
      errores.push({ tipo: "vacio", msg: `El porcentaje de "${nombres[clave]}" es obligatorio.` });
      todosValidos = false;
    } else if (n < 0 || n > 100) {
      errores.push({ tipo: "invalido", msg: `El porcentaje de "${nombres[clave]}" debe estar entre 0 y 100.` });
      todosValidos = false;
    } else {
      suma += n;
    }
  }

  if (todosValidos && redondear(suma) !== 100) {
    errores.push({
      tipo: "invalido",
      msg: `La suma de los porcentajes es ${formatear(suma)} % y debe ser exactamente 100 %.`,
    });
  }
  return errores;
}

function validarPuntajes(maximo, obtenido, etiqueta) {
  const errores = [];
  const max = aNumero(maximo);
  const obt = aNumero(obtenido);

  if (max === null) {
    errores.push({ tipo: "vacio", msg: `${etiqueta}: el puntaje máximo es obligatorio.` });
  } else if (max <= 0) {
    errores.push({ tipo: "invalido", msg: `${etiqueta}: el puntaje máximo debe ser mayor que cero.` });
  }

  if (obt === null) {
    errores.push({ tipo: "vacio", msg: `${etiqueta}: el puntaje obtenido es obligatorio.` });
  } else if (obt < 0) {
    errores.push({ tipo: "invalido", msg: `${etiqueta}: el puntaje obtenido no puede ser negativo.` });
  } else if (max !== null && max > 0 && obt > max) {
    errores.push({ tipo: "invalido", msg: `${etiqueta}: el puntaje obtenido no puede superar el máximo (${formatear(max)}).` });
  }
  return errores;
}

function validarTarea(nombre, maximo, obtenido) {
  const errores = [];
  if (String(nombre).trim() === "") {
    errores.push({ tipo: "vacio", msg: "El nombre de la tarea es obligatorio." });
  }
  return errores.concat(validarPuntajes(maximo, obtenido, "Tarea"));
}

function validarMinimo(minimo) {
  const n = aNumero(minimo);
  if (n === null) {
    return [{ tipo: "vacio", msg: "El porcentaje mínimo de aprobación es obligatorio." }];
  }
  if (n < 0 || n > 100) {
    return [{ tipo: "invalido", msg: "El porcentaje mínimo de aprobación debe estar entre 0 y 100." }];
  }
  return [];
}