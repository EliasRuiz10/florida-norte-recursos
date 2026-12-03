/* Lógica CRUD de reportes de mantenimiento con validaciones JavaScript y localStorage */
/* Autor: Camilo Abel Galvez Mosquera */

/* Clave de almacenamiento en localStorage */
const CLAVE_STORAGE = "mantenimiento_florida_norte";

/* Datos iniciales coherentes con el catálogo e historial de Florida Norte */
const reportesIniciales = [
    {
        id: 201,
        recurso: "Carpa para Eventos (6x3 m)",
        responsable: "Patricia Gómez Castro",
        fechaReporte: "2026-10-20",
        costo: 25,
        prioridad: "Alta",
        estado: "En proceso",
        acciones: ["Inspección técnica", "Compra de repuestos", "Suspensión temporal"],
        descripcion: "Ajuste de tensor metálico lateral flojo y revisión de costuras de la lona."
    },
    {
        id: 202,
        recurso: "Equipo de Sonido Amplificado",
        responsable: "Gabriela Estefanía Cruz",
        fechaReporte: "2026-11-17",
        costo: 12,
        prioridad: "Media",
        estado: "Resuelto",
        acciones: ["Compra de repuestos"],
        descripcion: "Reemplazo de baterías recargables en el segundo micrófono inalámbrico."
    },
    {
        id: 203,
        recurso: "Cancha Deportiva Múltiple",
        responsable: "Kevin Andrés Pincay",
        fechaReporte: "2026-11-28",
        costo: 45,
        prioridad: "Media",
        estado: "Pendiente",
        acciones: ["Inspección técnica", "Compra de repuestos"],
        descripcion: "Parpadeo intermitente en uno de los reflectores LED del costado norte."
    }
];

/* Carga de datos desde localStorage o inicialización con registros base */
function cargarReportes() {
    const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
    if (datosGuardados === null) {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(reportesIniciales));
        return reportesIniciales.slice();
    }
    return JSON.parse(datosGuardados);
}

let reportes = cargarReportes();

/* Selección de elementos del DOM */
const contenedorFormulario = document.getElementById("contenedor-formulario");
const tituloFormulario = document.getElementById("titulo-form-mantenimiento");
const formulario = document.getElementById("form-mantenimiento");
const inputId = document.getElementById("reporte-id");
const selectRecurso = document.getElementById("recurso");
const inputResponsable = document.getElementById("responsable");
const inputFechaReporte = document.getElementById("fecha-reporte");
const inputCosto = document.getElementById("costo");
const selectEstado = document.getElementById("estado");
const textareaDescripcion = document.getElementById("descripcion");
const inputBuscar = document.getElementById("buscar-mantenimiento");

const btnNuevoReporte = document.getElementById("btn-nuevo-reporte");
const btnCancelar = document.getElementById("btn-cancelar");
const cuerpoTabla = document.getElementById("cuerpo-tabla-mantenimiento");
const contadorReportes = document.getElementById("contador-reportes");
const mensajeEstado = document.getElementById("mensaje-estado");

/* Muestra un mensaje temporal de confirmación */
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

/* Validación 1: Selección del recurso afectado */
function validarRecurso() {
    if (selectRecurso.value === "") {
        mostrarError("error-recurso", selectRecurso, "Seleccione el recurso comunitario afectado.");
        return false;
    }
    mostrarError("error-recurso", selectRecurso, "");
    return true;
}

/* Validación 2: Nombre y apellido del responsable del reporte */
function validarResponsable() {
    const valor = inputResponsable.value.trim();
    const regexLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

    if (valor === "") {
        mostrarError("error-responsable", inputResponsable, "Ingrese el nombre de quien reporta la incidencia.");
        return false;
    }
    if (!regexLetras.test(valor)) {
        mostrarError("error-responsable", inputResponsable, "El nombre solo debe contener letras y espacios.");
        return false;
    }
    const palabras = valor.split(/\s+/);
    if (palabras.length < 2) {
        mostrarError("error-responsable", inputResponsable, "Ingrese al menos un nombre y un apellido.");
        return false;
    }
    if (valor.length < 5) {
        mostrarError("error-responsable", inputResponsable, "El nombre debe tener al menos 5 caracteres.");
        return false;
    }
    mostrarError("error-responsable", inputResponsable, "");
    return true;
}

/* Validación 3: Fecha del reporte válida y no futura */
function validarFechaReporte() {
    const valor = inputFechaReporte.value;
    if (valor === "") {
        mostrarError("error-fecha-reporte", inputFechaReporte, "Seleccione la fecha del reporte.");
        return false;
    }
    if (valor < "2024-01-01" || valor > obtenerFechaHoy()) {
        mostrarError("error-fecha-reporte", inputFechaReporte, "La fecha debe estar entre 2024 y el día de hoy.");
        return false;
    }
    mostrarError("error-fecha-reporte", inputFechaReporte, "");
    return true;
}

/* Validación 4: Presupuesto estimado dentro del rango permitido */
function validarCosto() {
    const texto = inputCosto.value.trim();
    const numero = Number(texto);

    if (texto === "") {
        mostrarError("error-costo", inputCosto, "Ingrese el presupuesto estimado (coloque 0 si no tiene costo).");
        return false;
    }
    if (isNaN(numero) || numero < 0 || numero > 500) {
        mostrarError("error-costo", inputCosto, "Ingrese un monto válido entre $0 y $500 USD.");
        return false;
    }
    mostrarError("error-costo", inputCosto, "");
    return true;
}

/* Validación 5: Prioridad seleccionada mediante radio buttons */
function validarPrioridad() {
    const radioSeleccionado = document.querySelector('input[name="prioridad"]:checked');
    if (!radioSeleccionado) {
        mostrarError("error-prioridad", null, "Seleccione el nivel de prioridad.");
        return false;
    }
    mostrarError("error-prioridad", null, "");
    return true;
}

/* Validación 6: Estado del seguimiento seleccionado */
function validarEstado() {
    if (selectEstado.value === "") {
        mostrarError("error-estado", selectEstado, "Seleccione el estado actual del reporte.");
        return false;
    }
    mostrarError("error-estado", selectEstado, "");
    return true;
}

/* Validación 7: Al menos una acción técnica seleccionada mediante checkboxes */
function validarAcciones() {
    const marcadas = document.querySelectorAll('input[name="acciones"]:checked');
    if (marcadas.length === 0) {
        mostrarError("error-acciones", null, "Seleccione al menos una acción técnica requerida.");
        return false;
    }
    mostrarError("error-acciones", null, "");
    return true;
}

/* Validación 8: Descripción del daño o mantenimiento */
function validarDescripcion() {
    const valor = textareaDescripcion.value.trim();
    if (valor === "") {
        mostrarError("error-descripcion", textareaDescripcion, "Describa el daño o mantenimiento requerido.");
        return false;
    }
    if (valor.length < 10 || valor.length > 250) {
        mostrarError("error-descripcion", textareaDescripcion, "La descripción debe tener entre 10 y 250 caracteres.");
        return false;
    }
    mostrarError("error-descripcion", textareaDescripcion, "");
    return true;
}

/* Restablece el formulario y limpia los mensajes de error */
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

/* Guarda el arreglo de reportes en localStorage */
function guardarEnStorage() {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(reportes));
}

/* Determina la clase CSS según el nivel de prioridad */
function obtenerClasePrioridad(prioridad) {
    if (prioridad === "Alta") {
        return "prioridad-alta";
    }
    if (prioridad === "Media") {
        return "prioridad-media";
    }
    return "prioridad-baja";
}

/* Determina la clase CSS según el estado del reporte */
function obtenerClaseEstado(estado) {
    if (estado === "Resuelto") {
        return "estado-disponible";
    }
    if (estado === "En proceso") {
        return "estado-ocupado";
    }
    return "estado-mantenimiento";
}

/* Renderizado dinámico de la tabla de mantenimiento */
function renderizarTabla(lista) {
    cuerpoTabla.innerHTML = "";
    contadorReportes.textContent = lista.length;

    if (lista.length === 0) {
        const filaVacia = document.createElement("tr");
        const celdaVacia = document.createElement("td");
        celdaVacia.setAttribute("colspan", "10");
        celdaVacia.classList.add("fila-vacia");
        celdaVacia.textContent = "No se encontraron reportes de mantenimiento registrados.";
        filaVacia.appendChild(celdaVacia);
        cuerpoTabla.appendChild(filaVacia);
        return;
    }

    lista.forEach(function (item) {
        const fila = document.createElement("tr");

        const celdaCodigo = document.createElement("td");
        celdaCodigo.textContent = "MNT-" + item.id;
        fila.appendChild(celdaCodigo);

        const celdaRecurso = document.createElement("td");
        celdaRecurso.textContent = item.recurso;
        fila.appendChild(celdaRecurso);

        const celdaResponsable = document.createElement("td");
        celdaResponsable.textContent = item.responsable;
        fila.appendChild(celdaResponsable);

        const celdaFecha = document.createElement("td");
        celdaFecha.textContent = item.fechaReporte;
        fila.appendChild(celdaFecha);

        /* Celda de prioridad con insignia visual */
        const celdaPrioridad = document.createElement("td");
        const insigniaPrioridad = document.createElement("span");
        insigniaPrioridad.classList.add("etiqueta-estado", obtenerClasePrioridad(item.prioridad));
        insigniaPrioridad.textContent = item.prioridad;
        celdaPrioridad.appendChild(insigniaPrioridad);
        fila.appendChild(celdaPrioridad);

        const celdaCosto = document.createElement("td");
        celdaCosto.textContent = "$" + Number(item.costo).toFixed(2);
        fila.appendChild(celdaCosto);

        /* Celda de estado con insignia visual */
        const celdaEstado = document.createElement("td");
        const insigniaEstado = document.createElement("span");
        insigniaEstado.classList.add("etiqueta-estado", obtenerClaseEstado(item.estado));
        insigniaEstado.textContent = item.estado;
        celdaEstado.appendChild(insigniaEstado);
        fila.appendChild(celdaEstado);

        const celdaAccionesTecnicas = document.createElement("td");
        celdaAccionesTecnicas.textContent = item.acciones.join(", ");
        fila.appendChild(celdaAccionesTecnicas);

        const celdaDescripcion = document.createElement("td");
        celdaDescripcion.textContent = item.descripcion;
        fila.appendChild(celdaDescripcion);

        /* Celda de botones de edición y eliminación */
        const celdaBotones = document.createElement("td");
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
        celdaBotones.appendChild(contenedorBotones);
        fila.appendChild(celdaBotones);

        cuerpoTabla.appendChild(fila);
    });
}

/* Creación o actualización de un reporte de mantenimiento */
function guardarReporte(evento) {
    evento.preventDefault();

    const validaciones = [
        validarRecurso(),
        validarResponsable(),
        validarFechaReporte(),
        validarCosto(),
        validarPrioridad(),
        validarEstado(),
        validarAcciones(),
        validarDescripcion()
    ];

    if (validaciones.includes(false)) {
        return;
    }

    const prioridadSeleccionada = document.querySelector('input[name="prioridad"]:checked').value;
    const accionesMarcadas = [];
    document.querySelectorAll('input[name="acciones"]:checked').forEach(function (check) {
        accionesMarcadas.push(check.value);
    });

    const idExistente = inputId.value;

    if (idExistente !== "") {
        /* Actualización de reporte existente */
        const indice = reportes.findIndex(function (item) {
            return item.id === Number(idExistente);
        });

        if (indice !== -1) {
            reportes[indice] = {
                id: Number(idExistente),
                recurso: selectRecurso.value,
                responsable: inputResponsable.value.trim(),
                fechaReporte: inputFechaReporte.value,
                costo: Number(inputCosto.value.trim()),
                prioridad: prioridadSeleccionada,
                estado: selectEstado.value,
                acciones: accionesMarcadas,
                descripcion: textareaDescripcion.value.trim()
            };
            mostrarMensajeEstado("Reporte de mantenimiento actualizado correctamente.");
        }
    } else {
        /* Creación de un nuevo reporte */
        const nuevoId = reportes.length > 0 ? reportes[reportes.length - 1].id + 1 : 201;
        const nuevoReporte = {
            id: nuevoId,
            recurso: selectRecurso.value,
            responsable: inputResponsable.value.trim(),
            fechaReporte: inputFechaReporte.value,
            costo: Number(inputCosto.value.trim()),
            prioridad: prioridadSeleccionada,
            estado: selectEstado.value,
            acciones: accionesMarcadas,
            descripcion: textareaDescripcion.value.trim()
        };
        reportes.push(nuevoReporte);
        mostrarMensajeEstado("Nuevo reporte de mantenimiento registrado.");
    }

    guardarEnStorage();
    renderizarTabla(reportes);
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
    inputBuscar.value = "";
}

/* Carga de datos en el formulario para editar un reporte */
function cargarParaEditar(id) {
    const reporteEncontrado = reportes.find(function (item) {
        return item.id === id;
    });

    if (!reporteEncontrado) {
        return;
    }

    limpiarFormulario();
    tituloFormulario.textContent = "Editar incidencia MNT-" + reporteEncontrado.id;
    inputId.value = reporteEncontrado.id;
    selectRecurso.value = reporteEncontrado.recurso;
    inputResponsable.value = reporteEncontrado.responsable;
    inputFechaReporte.value = reporteEncontrado.fechaReporte;
    inputCosto.value = reporteEncontrado.costo;
    selectEstado.value = reporteEncontrado.estado;
    textareaDescripcion.value = reporteEncontrado.descripcion;

    document.querySelectorAll('input[name="prioridad"]').forEach(function (radio) {
        radio.checked = radio.value === reporteEncontrado.prioridad;
    });

    document.querySelectorAll('input[name="acciones"]').forEach(function (check) {
        check.checked = reporteEncontrado.acciones.includes(check.value);
    });

    contenedorFormulario.classList.add("visible");
    contenedorFormulario.scrollIntoView({ behavior: "smooth" });
}

/* Eliminación de un reporte con confirmación */
function eliminarReporte(id) {
    const confirmar = window.confirm("¿Está seguro de eliminar el reporte MNT-" + id + "?");
    if (!confirmar) {
        return;
    }

    reportes = reportes.filter(function (item) {
        return item.id !== id;
    });

    guardarEnStorage();
    filtrarReportes();
    mostrarMensajeEstado("Reporte de mantenimiento eliminado.");
}

/* Búsqueda en tiempo real por código, recurso, responsable, prioridad o estado */
function filtrarReportes() {
    const textoBuscado = inputBuscar.value.trim().toLowerCase();
    const filtrados = reportes.filter(function (item) {
        const codigo = ("mnt-" + item.id).toLowerCase();
        return (
            codigo.includes(textoBuscado) ||
            item.recurso.toLowerCase().includes(textoBuscado) ||
            item.responsable.toLowerCase().includes(textoBuscado) ||
            item.prioridad.toLowerCase().includes(textoBuscado) ||
            item.estado.toLowerCase().includes(textoBuscado)
        );
    });
    renderizarTabla(filtrados);
}

/* Registro de eventos principales */
btnNuevoReporte.addEventListener("click", function () {
    limpiarFormulario();
    tituloFormulario.textContent = "Registrar incidencia o mantenimiento";
    contenedorFormulario.classList.add("visible");
});

btnCancelar.addEventListener("click", function () {
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
});

formulario.addEventListener("submit", guardarReporte);
inputBuscar.addEventListener("input", filtrarReportes);

/* Delegación de eventos para los botones Editar y Eliminar de la tabla */
cuerpoTabla.addEventListener("click", function (evento) {
    const boton = evento.target;
    const accion = boton.getAttribute("data-accion");
    const id = Number(boton.getAttribute("data-id"));

    if (accion === "editar") {
        cargarParaEditar(id);
    } else if (accion === "eliminar") {
        eliminarReporte(id);
    }
});

/* Eventos de validación en tiempo real */
selectRecurso.addEventListener("change", validarRecurso);
inputResponsable.addEventListener("input", validarResponsable);
inputFechaReporte.addEventListener("change", validarFechaReporte);
inputCosto.addEventListener("input", validarCosto);
selectEstado.addEventListener("change", validarEstado);
textareaDescripcion.addEventListener("input", validarDescripcion);

document.querySelectorAll('input[name="prioridad"]').forEach(function (radio) {
    radio.addEventListener("change", validarPrioridad);
});

document.querySelectorAll('input[name="acciones"]').forEach(function (check) {
    check.addEventListener("change", validarAcciones);
});

/* Renderizado inicial al abrir la página */
renderizarTabla(reportes);