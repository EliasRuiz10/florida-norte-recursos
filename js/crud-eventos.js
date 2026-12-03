/* Lógica CRUD de eventos y mingas barriales con validaciones JavaScript y localStorage */
/* Autor: Alexander Jeanpaul Jaen Figueroa */

/* Clave de almacenamiento en localStorage */
const CLAVE_STORAGE = "eventos_florida_norte";

/* Datos iniciales de la agenda comunitaria de Florida Norte */
const eventosIniciales = [
    {
        id: 301,
        titulo: "Minga comunitaria de áreas verdes",
        organizador: "Comité de Áreas Verdes",
        espacio: "Parque Central de Florida Norte",
        fechaEvento: "2026-12-18",
        cupo: 40,
        modalidad: "Minga barrial",
        recursos: ["Kit de jardinería", "Equipo de sonido"],
        descripcion: "Jornada matutina de poda y limpieza de parterres desde las 08:30 con vecinos de todas las manzanas."
    },
    {
        id: 302,
        titulo: "Asamblea general de cierre de año",
        organizador: "Directiva Florida Norte",
        espacio: "Salón Comunal Central",
        fechaEvento: "2026-12-23",
        cupo: 75,
        modalidad: "Asamblea vecinal",
        recursos: ["Mesas y sillas", "Equipo de sonido"],
        descripcion: "Rendición de cuentas del trimestre, revisión del historial de préstamos y plan de mejoras 2027."
    },
    {
        id: 303,
        titulo: "Torneo relámpago de indor juvenil",
        organizador: "Comisión de Deportes",
        espacio: "Cancha Deportiva Múltiple",
        fechaEvento: "2026-12-28",
        cupo: 120,
        modalidad: "Evento cultural o deportivo",
        recursos: ["Carpa para eventos", "Equipo de sonido"],
        descripcion: "Encuentro deportivo comunitario entre equipos de Florida Norte desde las 15:00 hasta las 20:30."
    }
];

/* Carga de datos desde localStorage o inicialización con registros base */
function cargarEventos() {
    const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
    if (datosGuardados === null) {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(eventosIniciales));
        return eventosIniciales.slice();
    }
    return JSON.parse(datosGuardados);
}

let eventos = cargarEventos();

/* Selección de elementos del DOM */
const contenedorFormulario = document.getElementById("contenedor-formulario");
const tituloFormulario = document.getElementById("titulo-form-eventos");
const formulario = document.getElementById("form-eventos");
const inputId = document.getElementById("evento-id");
const inputTitulo = document.getElementById("titulo");
const inputOrganizador = document.getElementById("organizador");
const selectEspacio = document.getElementById("espacio");
const inputFechaEvento = document.getElementById("fecha-evento");
const inputCupo = document.getElementById("cupo");
const textareaDescripcion = document.getElementById("descripcion");
const inputBuscar = document.getElementById("buscar-evento");

const btnNuevoEvento = document.getElementById("btn-nuevo-evento");
const btnCancelar = document.getElementById("btn-cancelar");
const cuerpoTabla = document.getElementById("cuerpo-tabla-eventos");
const contadorEventos = document.getElementById("contador-eventos");
const mensajeEstado = document.getElementById("mensaje-estado");

/* Muestra un mensaje temporal de confirmación tras cada operación */
function mostrarMensajeEstado(texto) {
    mensajeEstado.textContent = texto;
    mensajeEstado.classList.add("exito");
    setTimeout(function () {
        mensajeEstado.classList.remove("exito");
        mensajeEstado.textContent = "";
    }, 3500);
}

/* Muestra o limpia el error de validación en cada control */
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

/* Obtiene la fecha actual en formato AAAA-MM-DD */
function obtenerFechaHoy() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    return anio + "-" + mes + "-" + dia;
}

/* Validación 1: Título del evento o minga */
function validarTitulo() {
    const valor = inputTitulo.value.trim();
    const regexTitulo = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,-]+$/;

    if (valor === "") {
        mostrarError("error-titulo", inputTitulo, "Ingrese el título del evento o minga.");
        return false;
    }
    if (valor.length < 5 || valor.length > 70) {
        mostrarError("error-titulo", inputTitulo, "El título debe tener entre 5 y 70 caracteres.");
        return false;
    }
    if (!regexTitulo.test(valor)) {
        mostrarError("error-titulo", inputTitulo, "El título contiene caracteres no permitidos.");
        return false;
    }
    mostrarError("error-titulo", inputTitulo, "");
    return true;
}

/* Validación 2: Nombre del organizador o comisión responsable */
function validarOrganizador() {
    const valor = inputOrganizador.value.trim();
    const regexLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s.]+$/;

    if (valor === "") {
        mostrarError("error-organizador", inputOrganizador, "Ingrese el nombre del organizador o comité.");
        return false;
    }
    if (valor.length < 4) {
        mostrarError("error-organizador", inputOrganizador, "El organizador debe tener al menos 4 caracteres.");
        return false;
    }
    if (!regexLetras.test(valor)) {
        mostrarError("error-organizador", inputOrganizador, "Solo se permiten letras, espacios y puntos.");
        return false;
    }
    mostrarError("error-organizador", inputOrganizador, "");
    return true;
}

/* Validación 3: Selección del espacio comunitario */
function validarEspacio() {
    if (selectEspacio.value === "") {
        mostrarError("error-espacio", selectEspacio, "Seleccione el espacio donde se realizará el evento.");
        return false;
    }
    mostrarError("error-espacio", selectEspacio, "");
    return true;
}

/* Validación de cruce de espacio y fecha para evitar eventos duplicados */
function validarCruceEvento() {
    const espacioSeleccionado = selectEspacio.value;
    const fechaSeleccionada = inputFechaEvento.value;
    const idEditando = inputId.value;

    if (espacioSeleccionado === "" || fechaSeleccionada === "") {
        return true;
    }

    const existeCruce = eventos.some(function (item) {
        return (
            item.espacio === espacioSeleccionado &&
            item.fechaEvento === fechaSeleccionada &&
            String(item.id) !== String(idEditando)
        );
    });

    if (existeCruce) {
        mostrarError("error-fecha-evento", inputFechaEvento, "Ya existe un evento programado en ese espacio para la fecha seleccionada.");
        return false;
    }

    return true;
}

/* Validación 4: Fecha programada válida, no anterior a hoy, tope 2027 y sin cruce */
function validarFechaEvento() {
    const valor = inputFechaEvento.value;
    const regexFecha = /^\d{4}-\d{2}-\d{2}$/;

    if (valor === "") {
        mostrarError("error-fecha-evento", inputFechaEvento, "Seleccione la fecha programada del evento.");
        return false;
    }
    if (!regexFecha.test(valor)) {
        mostrarError("error-fecha-evento", inputFechaEvento, "Ingrese una fecha válida con año de 4 dígitos.");
        return false;
    }
    if (valor < obtenerFechaHoy()) {
        mostrarError("error-fecha-evento", inputFechaEvento, "La fecha del evento no puede ser anterior a hoy.");
        return false;
    }
    if (valor > "2027-12-31") {
        mostrarError("error-fecha-evento", inputFechaEvento, "La fecha del evento no puede superar el año 2027.");
        return false;
    }
    if (!validarCruceEvento()) {
        return false;
    }
    mostrarError("error-fecha-evento", inputFechaEvento, "");
    return true;
}

/* Validación 5: Aforo estimado dentro del rango permitido */
function validarCupo() {
    const texto = inputCupo.value.trim();
    const numero = Number(texto);

    if (texto === "") {
        mostrarError("error-cupo", inputCupo, "Ingrese el aforo estimado de asistentes.");
        return false;
    }
    if (!Number.isInteger(numero) || numero < 10 || numero > 250) {
        mostrarError("error-cupo", inputCupo, "Ingrese un número entero entre 10 y 250 asistentes.");
        return false;
    }
    mostrarError("error-cupo", inputCupo, "");
    return true;
}

/* Validación 6: Modalidad seleccionada mediante radio buttons */
function validarModalidad() {
    const radioSeleccionado = document.querySelector('input[name="modalidad"]:checked');
    if (!radioSeleccionado) {
        mostrarError("error-modalidad", null, "Seleccione la modalidad de la actividad.");
        return false;
    }
    mostrarError("error-modalidad", null, "");
    return true;
}

/* Validación 7: Selección de al menos un recurso mediante checkboxes */
function validarRecursos() {
    const marcados = document.querySelectorAll('input[name="recursos"]:checked');
    if (marcados.length === 0) {
        mostrarError("error-recursos", null, "Seleccione al menos un recurso comunitario a utilizar.");
        return false;
    }
    mostrarError("error-recursos", null, "");
    return true;
}

/* Validación 8: Descripción y agenda del evento */
function validarDescripcion() {
    const valor = textareaDescripcion.value.trim();
    if (valor === "") {
        mostrarError("error-descripcion", textareaDescripcion, "Escriba una breve descripción del evento.");
        return false;
    }
    if (valor.length < 10 || valor.length > 220) {
        mostrarError("error-descripcion", textareaDescripcion, "La descripción debe tener entre 10 y 220 caracteres.");
        return false;
    }
    mostrarError("error-descripcion", textareaDescripcion, "");
    return true;
}

/* Limpieza completa del formulario y mensajes de error */
function limpiarFormulario() {
    inputId.value = "";
    formulario.reset();

    document.querySelectorAll(".mensaje-error").forEach(function (etiqueta) {
        etiqueta.textContent = "";
    });

    document.querySelectorAll(".campo-invalido").forEach(function (campo) {
        campo.classList.remove("campo-invalido");
    });
}

/* Guardado del arreglo actualizado en localStorage */
function guardarEnStorage() {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(eventos));
}

/* Renderizado dinámico de la tabla de eventos */
function renderizarTabla(lista) {
    cuerpoTabla.innerHTML = "";
    contadorEventos.textContent = lista.length;

    if (lista.length === 0) {
        const filaVacia = document.createElement("tr");
        const celdaVacia = document.createElement("td");
        celdaVacia.setAttribute("colspan", "10");
        celdaVacia.classList.add("fila-vacia");
        celdaVacia.textContent = "No se encontraron eventos registrados en la agenda.";
        filaVacia.appendChild(celdaVacia);
        cuerpoTabla.appendChild(filaVacia);
        return;
    }

    lista.forEach(function (item) {
        const fila = document.createElement("tr");

        const celdasTexto = [
            "EVT-" + item.id,
            item.titulo,
            item.organizador,
            item.espacio,
            item.fechaEvento,
            item.modalidad,
            String(item.cupo),
            item.recursos.join(", "),
            item.descripcion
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

/* Creación o actualización de un evento comunitario */
function guardarEvento(evento) {
    evento.preventDefault();

    const validaciones = [
        validarTitulo(),
        validarOrganizador(),
        validarEspacio(),
        validarFechaEvento(),
        validarCupo(),
        validarModalidad(),
        validarRecursos(),
        validarDescripcion()
    ];

    if (validaciones.includes(false)) {
        return;
    }

    const modalidadSeleccionada = document.querySelector('input[name="modalidad"]:checked').value;
    const recursosMarcados = [];
    document.querySelectorAll('input[name="recursos"]:checked').forEach(function (check) {
        recursosMarcados.push(check.value);
    });

    const idExistente = inputId.value;

    if (idExistente !== "") {
        /* Actualización de un evento existente */
        const indice = eventos.findIndex(function (item) {
            return item.id === Number(idExistente);
        });

        if (indice !== -1) {
            eventos[indice] = {
                id: Number(idExistente),
                titulo: inputTitulo.value.trim(),
                organizador: inputOrganizador.value.trim(),
                espacio: selectEspacio.value,
                fechaEvento: inputFechaEvento.value,
                cupo: Number(inputCupo.value.trim()),
                modalidad: modalidadSeleccionada,
                recursos: recursosMarcados,
                descripcion: textareaDescripcion.value.trim()
            };
            mostrarMensajeEstado("Evento comunitario actualizado correctamente.");
        }
    } else {
        /* Creación de un nuevo evento */
        const nuevoId = eventos.length > 0 ? eventos[eventos.length - 1].id + 1 : 301;
        const nuevoEvento = {
            id: nuevoId,
            titulo: inputTitulo.value.trim(),
            organizador: inputOrganizador.value.trim(),
            espacio: selectEspacio.value,
            fechaEvento: inputFechaEvento.value,
            cupo: Number(inputCupo.value.trim()),
            modalidad: modalidadSeleccionada,
            recursos: recursosMarcados,
            descripcion: textareaDescripcion.value.trim()
        };
        eventos.push(nuevoEvento);
        mostrarMensajeEstado("Nuevo evento registrado en la agenda barrial.");
    }

    guardarEnStorage();
    renderizarTabla(eventos);
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
    inputBuscar.value = "";
}

/* Carga de datos en el formulario para editar un evento */
function cargarParaEditar(id) {
    const eventoEncontrado = eventos.find(function (item) {
        return item.id === id;
    });

    if (!eventoEncontrado) {
        return;
    }

    limpiarFormulario();
    tituloFormulario.textContent = "Editar evento EVT-" + eventoEncontrado.id;
    inputId.value = eventoEncontrado.id;
    inputTitulo.value = eventoEncontrado.titulo;
    inputOrganizador.value = eventoEncontrado.organizador;
    selectEspacio.value = eventoEncontrado.espacio;
    inputFechaEvento.value = eventoEncontrado.fechaEvento;
    inputCupo.value = eventoEncontrado.cupo;
    textareaDescripcion.value = eventoEncontrado.descripcion;

    document.querySelectorAll('input[name="modalidad"]').forEach(function (radio) {
        radio.checked = radio.value === eventoEncontrado.modalidad;
    });

    document.querySelectorAll('input[name="recursos"]').forEach(function (check) {
        check.checked = eventoEncontrado.recursos.includes(check.value);
    });

    contenedorFormulario.classList.add("visible");
    contenedorFormulario.scrollIntoView({ behavior: "smooth" });
}

/* Eliminación de un evento con confirmación */
function eliminarEvento(id) {
    const confirmar = window.confirm("¿Está seguro de eliminar el evento EVT-" + id + " de la agenda?");
    if (!confirmar) {
        return;
    }

    eventos = eventos.filter(function (item) {
        return item.id !== id;
    });

    guardarEnStorage();
    filtrarEventos();
    mostrarMensajeEstado("Evento eliminado de la agenda comunitaria.");
}

/* Búsqueda en tiempo real por código, título, organizador, espacio, modalidad o fecha */
function filtrarEventos() {
    const textoBuscado = inputBuscar.value.trim().toLowerCase();
    const filtrados = eventos.filter(function (item) {
        const codigo = ("evt-" + item.id).toLowerCase();
        return (
            codigo.includes(textoBuscado) ||
            item.titulo.toLowerCase().includes(textoBuscado) ||
            item.organizador.toLowerCase().includes(textoBuscado) ||
            item.espacio.toLowerCase().includes(textoBuscado) ||
            item.modalidad.toLowerCase().includes(textoBuscado) ||
            item.fechaEvento.includes(textoBuscado)
        );
    });
    renderizarTabla(filtrados);
}

/* Registro de eventos principales */
btnNuevoEvento.addEventListener("click", function () {
    limpiarFormulario();
    tituloFormulario.textContent = "Registrar evento o minga";
    contenedorFormulario.classList.add("visible");
});

btnCancelar.addEventListener("click", function () {
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
});

formulario.addEventListener("submit", guardarEvento);
inputBuscar.addEventListener("input", filtrarEventos);

/* Delegación de eventos para los botones Editar y Eliminar de la tabla */
cuerpoTabla.addEventListener("click", function (evento) {
    const boton = evento.target;
    const accion = boton.getAttribute("data-accion");
    const id = Number(boton.getAttribute("data-id"));

    if (accion === "editar") {
        cargarParaEditar(id);
    } else if (accion === "eliminar") {
        eliminarEvento(id);
    }
});

/* Eventos de validación en tiempo real */
inputTitulo.addEventListener("input", validarTitulo);
inputOrganizador.addEventListener("input", validarOrganizador);
selectEspacio.addEventListener("change", function () {
    validarEspacio();
    if (inputFechaEvento.value !== "") {
        validarFechaEvento();
    }
});
inputFechaEvento.addEventListener("change", validarFechaEvento);
inputCupo.addEventListener("input", validarCupo);
textareaDescripcion.addEventListener("input", validarDescripcion);

document.querySelectorAll('input[name="modalidad"]').forEach(function (radio) {
    radio.addEventListener("change", validarModalidad);
});

document.querySelectorAll('input[name="recursos"]').forEach(function (check) {
    check.addEventListener("change", validarRecursos);
});

/* Renderizado inicial al abrir la página */
renderizarTabla(eventos);