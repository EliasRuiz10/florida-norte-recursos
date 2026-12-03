/* Lógica CRUD de reservas comunitarias con validaciones JavaScript y localStorage */
/* Autor: Omar Elias Ruiz Moreira */

/* Clave de almacenamiento en localStorage */
const CLAVE_STORAGE = "reservas_florida_norte";

/* Datos iniciales de ejemplo para mostrar registros al abrir el sistema por primera vez */
const reservasIniciales = [
    {
        id: 1001,
        vecino: "María Elena Paredes",
        ubicacion: "Mz. 204 Villa 12",
        recurso: "Salón Comunal",
        fecha: "2026-12-20",
        asistentes: 45,
        jornadas: ["Tarde (13:00-17:00)"],
        servicios: ["Llaves de acceso", "Revisión previa", "Acta de entrega"],
        motivo: "Reunión mensual de directiva y moradores de la manzana 204."
    },
    {
        id: 1002,
        vecino: "Jorge Luis Zambrano",
        ubicacion: "Mz. 118 Villa 5",
        recurso: "Cancha Deportiva Múltiple",
        fecha: "2026-12-22",
        asistentes: 24,
        jornadas: ["Mañana (08:00-12:00)"],
        servicios: ["Revisión previa"],
        motivo: "Campeonato amistoso juvenil de indor entre sectores de Florida Norte."
    },
    {
        id: 1003,
        vecino: "Rosa Angélica Vera",
        ubicacion: "Mz. 310 Villa 8",
        recurso: "Carpa para Eventos",
        fecha: "2026-12-26",
        asistentes: 35,
        jornadas: ["Tarde (13:00-17:00)", "Noche (18:00-21:00)"],
        servicios: ["Extensión eléctrica", "Acta de entrega"],
        motivo: "Agasajo navideño vecinal organizado por las familias del bloque norte."
    }
];

/* Normaliza las jornadas de un registro (soporta arreglo nuevo o formato anterior) */
function obtenerJornadasRegistro(item) {
    if (Array.isArray(item.jornadas)) {
        return item.jornadas;
    }
    if (typeof item.jornada === "string" && item.jornada.trim() !== "") {
        return [item.jornada];
    }
    return [];
}

/* Carga de datos desde localStorage o inicialización con registros base */
function cargarReservas() {
    const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
    if (datosGuardados === null) {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(reservasIniciales));
        return reservasIniciales.slice();
    }
    const parseados = JSON.parse(datosGuardados);
    return parseados.map(function (item) {
        return Object.assign({}, item, {
            jornadas: obtenerJornadasRegistro(item)
        });
    });
}

let reservas = cargarReservas();

/* Selección de elementos del DOM */
const contenedorFormulario = document.getElementById("contenedor-formulario");
const tituloFormulario = document.getElementById("titulo-formulario");
const formulario = document.getElementById("form-reservas");
const inputId = document.getElementById("reserva-id");
const inputVecino = document.getElementById("vecino");
const inputUbicacion = document.getElementById("ubicacion");
const selectRecurso = document.getElementById("recurso");
const inputFecha = document.getElementById("fecha");
const inputAsistentes = document.getElementById("asistentes");
const textareaMotivo = document.getElementById("motivo");
const inputBuscar = document.getElementById("buscar-reserva");

const btnNuevaReserva = document.getElementById("btn-nueva-reserva");
const btnCancelar = document.getElementById("btn-cancelar");
const cuerpoTabla = document.getElementById("cuerpo-tabla-reservas");
const contadorReservas = document.getElementById("contador-reservas");
const mensajeEstado = document.getElementById("mensaje-estado");

/* Función auxiliar para mostrar un mensaje temporal de confirmación */
function mostrarMensajeEstado(texto) {
    mensajeEstado.textContent = texto;
    mensajeEstado.classList.add("exito");
    setTimeout(function () {
        mensajeEstado.classList.remove("exito");
        mensajeEstado.textContent = "";
    }, 3500);
}

/* Función auxiliar para asignar o limpiar errores visuales en cada campo */
function mostrarError(idError, elementoCampo, mensaje) {
    const etiquetaError = document.getElementById(idError);
    etiquetaError.textContent = mensaje;
    if (elementoCampo) {
        if (mensaje !== "") {
            elementoCampo.classList.add("campo-invalido");
        } else {
            elementoCampo.classList.remove("campo-invalido");
        }
    }
}

/* Función para obtener la fecha actual en formato AAAA-MM-DD */
function obtenerFechaHoy() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    return anio + "-" + mes + "-" + dia;
}

/* Validación 1: Nombre completo del vecino (nombre y apellido) */
function validarVecino() {
    const valor = inputVecino.value.trim();
    const regexLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

    if (valor === "") {
        mostrarError("error-vecino", inputVecino, "Ingrese el nombre completo del vecino.");
        return false;
    }
    if (!regexLetras.test(valor)) {
        mostrarError("error-vecino", inputVecino, "El nombre solo debe contener letras y espacios.");
        return false;
    }
    const palabras = valor.split(/\s+/);
    if (palabras.length < 2) {
        mostrarError("error-vecino", inputVecino, "Ingrese al menos un nombre y un apellido.");
        return false;
    }
    if (valor.length < 5) {
        mostrarError("error-vecino", inputVecino, "El nombre completo debe tener al menos 5 caracteres.");
        return false;
    }
    mostrarError("error-vecino", inputVecino, "");
    return true;
}

/* Validación 2: Dirección en Florida Norte (Manzana y Villa) */
function validarUbicacion() {
    const valor = inputUbicacion.value.trim();
    const regexUbicacion = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ.\s#-]+$/;

    if (valor === "") {
        mostrarError("error-ubicacion", inputUbicacion, "Ingrese la Manzana y Villa del morador.");
        return false;
    }
    if (valor.length < 5 || !/[0-9]/.test(valor)) {
        mostrarError("error-ubicacion", inputUbicacion, "Indique manzana y número de villa (ej. Mz. 204 Villa 12).");
        return false;
    }
    if (!regexUbicacion.test(valor)) {
        mostrarError("error-ubicacion", inputUbicacion, "La dirección contiene caracteres no permitidos.");
        return false;
    }
    mostrarError("error-ubicacion", inputUbicacion, "");
    return true;
}

/* Validación 3: Selección de recurso comunitario */
function validarRecurso() {
    if (selectRecurso.value === "") {
        mostrarError("error-recurso", selectRecurso, "Seleccione el recurso comunitario a reservar.");
        return false;
    }
    mostrarError("error-recurso", selectRecurso, "");
    return true;
}

/* Validación 4: Fecha de uso válida, no anterior a hoy y dentro del rango permitido */
function validarFecha() {
    const valor = inputFecha.value;
    const regexFecha = /^\d{4}-\d{2}-\d{2}$/;

    if (valor === "") {
        mostrarError("error-fecha", inputFecha, "Seleccione la fecha de la reserva.");
        return false;
    }
    if (!regexFecha.test(valor)) {
        mostrarError("error-fecha", inputFecha, "Ingrese una fecha válida con año de 4 dígitos.");
        return false;
    }
    if (valor < obtenerFechaHoy()) {
        mostrarError("error-fecha", inputFecha, "La fecha no puede ser anterior al día de hoy.");
        return false;
    }
    if (valor > "2027-12-31") {
        mostrarError("error-fecha", inputFecha, "La fecha no puede superar el año 2027.");
        return false;
    }
    mostrarError("error-fecha", inputFecha, "");
    return true;
}

/* Validación 5: Cantidad de asistentes en rango permitido */
function validarAsistentes() {
    const texto = inputAsistentes.value.trim();
    const numero = Number(texto);

    if (texto === "") {
        mostrarError("error-asistentes", inputAsistentes, "Ingrese la cantidad estimada de asistentes.");
        return false;
    }
    if (!Number.isInteger(numero) || numero < 1 || numero > 120) {
        mostrarError("error-asistentes", inputAsistentes, "Ingrese un número entero entre 1 y 120.");
        return false;
    }
    mostrarError("error-asistentes", inputAsistentes, "");
    return true;
}

/* Validación de cruce de jornadas para evitar reservas duplicadas o solapadas */
function validarCruceHorario(jornadasSeleccionadas) {
    const recursoSeleccionado = selectRecurso.value;
    const fechaSeleccionada = inputFecha.value;
    const idEditando = inputId.value;

    if (recursoSeleccionado === "" || fechaSeleccionada === "" || jornadasSeleccionadas.length === 0) {
        return true;
    }

    const jornadasOcupadas = [];

    reservas.forEach(function (r) {
        if (
            r.recurso === recursoSeleccionado &&
            r.fecha === fechaSeleccionada &&
            String(r.id) !== String(idEditando)
        ) {
            obtenerJornadasRegistro(r).forEach(function (j) {
                if (jornadasSeleccionadas.includes(j) && !jornadasOcupadas.includes(j)) {
                    jornadasOcupadas.push(j);
                }
            });
        }
    });

    if (jornadasOcupadas.length > 0) {
        mostrarError(
            "error-jornada",
            null,
            "Ya existe una reserva para este recurso y fecha en: " + jornadasOcupadas.join(", ") + "."
        );
        return false;
    }

    return true;
}

/* Validación 6: Selección de al menos una jornada mediante checkboxes y verificación de cruce */
function validarJornadas() {
    const checksSeleccionados = document.querySelectorAll('input[name="jornada"]:checked');
    if (checksSeleccionados.length === 0) {
        mostrarError("error-jornada", null, "Seleccione al menos una jornada de uso.");
        return false;
    }

    const jornadasSeleccionadas = [];
    checksSeleccionados.forEach(function (check) {
        jornadasSeleccionadas.push(check.value);
    });

    if (!validarCruceHorario(jornadasSeleccionadas)) {
        return false;
    }

    mostrarError("error-jornada", null, "");
    return true;
}

/* Validación 7: Selección de al menos un requerimiento mediante checkboxes */
function validarServicios() {
    const checksSeleccionados = document.querySelectorAll('input[name="servicios"]:checked');
    if (checksSeleccionados.length === 0) {
        mostrarError("error-servicios", null, "Seleccione al menos un requerimiento de entrega.");
        return false;
    }
    mostrarError("error-servicios", null, "");
    return true;
}

/* Validación 8: Motivo de la reserva con longitud mínima y máxima */
function validarMotivo() {
    const valor = textareaMotivo.value.trim();
    if (valor === "") {
        mostrarError("error-motivo", textareaMotivo, "Escriba el motivo de la reserva.");
        return false;
    }
    if (valor.length < 10) {
        mostrarError("error-motivo", textareaMotivo, "El motivo debe tener al menos 10 caracteres.");
        return false;
    }
    if (valor.length > 200) {
        mostrarError("error-motivo", textareaMotivo, "El motivo no debe superar los 200 caracteres.");
        return false;
    }
    mostrarError("error-motivo", textareaMotivo, "");
    return true;
}

/* Limpieza completa del formulario y mensajes de error */
function limpiarFormulario() {
    inputId.value = "";
    formulario.reset();

    const errores = document.querySelectorAll(".mensaje-error");
    errores.forEach(function (etiqueta) {
        etiqueta.textContent = "";
    });

    const camposInvalidos = document.querySelectorAll(".campo-invalido");
    camposInvalidos.forEach(function (campo) {
        campo.classList.remove("campo-invalido");
    });
}

/* Guardado del arreglo actualizado en localStorage */
function guardarEnStorage() {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(reservas));
}

/* Renderizado dinámico de la tabla de reservas */
function renderizarTabla(lista) {
    cuerpoTabla.innerHTML = "";
    contadorReservas.textContent = lista.length;

    if (lista.length === 0) {
        const filaVacia = document.createElement("tr");
        const celdaVacia = document.createElement("td");
        celdaVacia.setAttribute("colspan", "10");
        celdaVacia.classList.add("fila-vacia");
        celdaVacia.textContent = "No se encontraron reservas registradas.";
        filaVacia.appendChild(celdaVacia);
        cuerpoTabla.appendChild(filaVacia);
        return;
    }

    lista.forEach(function (item) {
        const fila = document.createElement("tr");
        const textoJornadas = obtenerJornadasRegistro(item).join(", ");

        const celdasTexto = [
            "RES-" + item.id,
            item.vecino,
            item.ubicacion,
            item.recurso,
            item.fecha,
            textoJornadas,
            String(item.asistentes),
            item.servicios.join(", "),
            item.motivo
        ];

        celdasTexto.forEach(function (texto) {
            const celda = document.createElement("td");
            celda.textContent = texto;
            fila.appendChild(celda);
        });

        /* Celda de botones de edición y eliminación */
        const celdaAcciones = document.createElement("td");
        const contenedorBotones = document.createElement("div");
        contenedorBotones.classList.add("celda-acciones");

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.classList.add("btn", "btn-editar");
        btnEditar.textContent = "Editar";
        btnEditar.setAttribute("data-accion", "editar");
        btnEditar.setAttribute("data-id", item.id);

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.classList.add("btn", "btn-eliminar");
        btnEliminar.textContent = "Eliminar";
        btnEliminar.setAttribute("data-accion", "eliminar");
        btnEliminar.setAttribute("data-id", item.id);

        contenedorBotones.appendChild(btnEditar);
        contenedorBotones.appendChild(btnEliminar);
        celdaAcciones.appendChild(contenedorBotones);
        fila.appendChild(celdaAcciones);

        cuerpoTabla.appendChild(fila);
    });
}

/* Operación Crear o Actualizar al enviar el formulario */
function guardarReserva(evento) {
    evento.preventDefault();

    const validaciones = [
        validarVecino(),
        validarUbicacion(),
        validarRecurso(),
        validarFecha(),
        validarAsistentes(),
        validarJornadas(),
        validarServicios(),
        validarMotivo()
    ];

    if (validaciones.includes(false)) {
        return;
    }

    const jornadasSeleccionadas = [];
    document.querySelectorAll('input[name="jornada"]:checked').forEach(function (check) {
        jornadasSeleccionadas.push(check.value);
    });

    const serviciosMarcados = [];
    document.querySelectorAll('input[name="servicios"]:checked').forEach(function (check) {
        serviciosMarcados.push(check.value);
    });

    const idExistente = inputId.value;

    if (idExistente !== "") {
        /* Actualización de un registro existente */
        const indice = reservas.findIndex(function (r) {
            return r.id === Number(idExistente);
        });

        if (indice !== -1) {
            reservas[indice] = {
                id: Number(idExistente),
                vecino: inputVecino.value.trim(),
                ubicacion: inputUbicacion.value.trim(),
                recurso: selectRecurso.value,
                fecha: inputFecha.value,
                asistentes: Number(inputAsistentes.value.trim()),
                jornadas: jornadasSeleccionadas,
                servicios: serviciosMarcados,
                motivo: textareaMotivo.value.trim()
            };
            mostrarMensajeEstado("Reserva actualizada correctamente.");
        }
    } else {
        /* Creación de un nuevo registro */
        const nuevoId = reservas.length > 0 ? reservas[reservas.length - 1].id + 1 : 1001;
        const nuevaReserva = {
            id: nuevoId,
            vecino: inputVecino.value.trim(),
            ubicacion: inputUbicacion.value.trim(),
            recurso: selectRecurso.value,
            fecha: inputFecha.value,
            asistentes: Number(inputAsistentes.value.trim()),
            jornadas: jornadasSeleccionadas,
            servicios: serviciosMarcados,
            motivo: textareaMotivo.value.trim()
        };
        reservas.push(nuevaReserva);
        mostrarMensajeEstado("Nueva reserva registrada correctamente.");
    }

    guardarEnStorage();
    renderizarTabla(reservas);
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
    inputBuscar.value = "";
}

/* Carga de datos en el formulario para editar un registro */
function cargarParaEditar(id) {
    const reservaEncontrada = reservas.find(function (r) {
        return r.id === id;
    });

    if (!reservaEncontrada) {
        return;
    }

    limpiarFormulario();
    tituloFormulario.textContent = "Editar reserva RES-" + reservaEncontrada.id;
    inputId.value = reservaEncontrada.id;
    inputVecino.value = reservaEncontrada.vecino;
    inputUbicacion.value = reservaEncontrada.ubicacion;
    selectRecurso.value = reservaEncontrada.recurso;
    inputFecha.value = reservaEncontrada.fecha;
    inputAsistentes.value = reservaEncontrada.asistentes;
    textareaMotivo.value = reservaEncontrada.motivo;

    const jornadasRegistro = obtenerJornadasRegistro(reservaEncontrada);
    document.querySelectorAll('input[name="jornada"]').forEach(function (check) {
        check.checked = jornadasRegistro.includes(check.value);
    });

    document.querySelectorAll('input[name="servicios"]').forEach(function (check) {
        check.checked = reservaEncontrada.servicios.includes(check.value);
    });

    contenedorFormulario.classList.add("visible");
    contenedorFormulario.scrollIntoView({ behavior: "smooth" });
}

/* Eliminación de un registro con confirmación del usuario */
function eliminarReserva(id) {
    const confirmar = window.confirm("¿Está seguro de eliminar la reserva RES-" + id + "?");
    if (!confirmar) {
        return;
    }

    reservas = reservas.filter(function (r) {
        return r.id !== id;
    });

    guardarEnStorage();
    filtrarReservas();
    mostrarMensajeEstado("Reserva eliminada del sistema.");
}

/* Búsqueda en tiempo real por código, vecino, dirección, recurso, jornada o fecha */
function filtrarReservas() {
    const textoBuscado = inputBuscar.value.trim().toLowerCase();
    const filtradas = reservas.filter(function (r) {
        const codigo = ("res-" + r.id).toLowerCase();
        const textoJornadas = obtenerJornadasRegistro(r).join(", ").toLowerCase();
        return (
            codigo.includes(textoBuscado) ||
            r.vecino.toLowerCase().includes(textoBuscado) ||
            r.ubicacion.toLowerCase().includes(textoBuscado) ||
            r.recurso.toLowerCase().includes(textoBuscado) ||
            textoJornadas.includes(textoBuscado) ||
            r.fecha.includes(textoBuscado)
        );
    });
    renderizarTabla(filtradas);
}

/* Registro de eventos principales */
btnNuevaReserva.addEventListener("click", function () {
    limpiarFormulario();
    tituloFormulario.textContent = "Nueva reserva comunitaria";
    contenedorFormulario.classList.add("visible");
});

btnCancelar.addEventListener("click", function () {
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
});

formulario.addEventListener("submit", guardarReserva);
inputBuscar.addEventListener("input", filtrarReservas);

/* Delegación de eventos para los botones Editar y Eliminar de la tabla */
cuerpoTabla.addEventListener("click", function (evento) {
    const boton = evento.target;
    const accion = boton.getAttribute("data-accion");
    const id = Number(boton.getAttribute("data-id"));

    if (accion === "editar") {
        cargarParaEditar(id);
    } else if (accion === "eliminar") {
        eliminarReserva(id);
    }
});

/* Eventos de validación en tiempo real */
inputVecino.addEventListener("input", validarVecino);
inputUbicacion.addEventListener("input", validarUbicacion);
selectRecurso.addEventListener("change", function () {
    validarRecurso();
    if (document.querySelectorAll('input[name="jornada"]:checked').length > 0) {
        validarJornadas();
    }
});
inputFecha.addEventListener("change", function () {
    validarFecha();
    if (document.querySelectorAll('input[name="jornada"]:checked').length > 0) {
        validarJornadas();
    }
});
inputAsistentes.addEventListener("input", validarAsistentes);
textareaMotivo.addEventListener("input", validarMotivo);

document.querySelectorAll('input[name="jornada"]').forEach(function (check) {
    check.addEventListener("change", validarJornadas);
});

document.querySelectorAll('input[name="servicios"]').forEach(function (check) {
    check.addEventListener("change", validarServicios);
});

/* Carga inicial de la tabla al abrir la página */
renderizarTabla(reservas);