/* Lógica CRUD de inventario de recursos comunitarios con validaciones JS y localStorage */
/* Autor: Katherinne Esther Argandoña Santos */

/* Clave de almacenamiento en localStorage */
const CLAVE_STORAGE = "recursos_florida_norte";

/* Registros iniciales del inventario comunitario de Florida Norte */
const recursosIniciales = [
    {
        id: 1,
        codigo: "REC-001",
        nombre: "Salón Comunal Central",
        categoria: "Instalaciones",
        garantia: 20,
        fechaIngreso: "2024-03-15",
        estado: "Disponible",
        requisitos: ["Cédula de identidad", "Garantía reembolsable", "Acta de inventario"],
        ubicacion: "Casa comunal junto al parque central de Florida Norte, capacidad 80 personas."
    },
    {
        id: 2,
        codigo: "REC-002",
        nombre: "Cancha Deportiva Múltiple",
        categoria: "Instalaciones",
        garantia: 0,
        fechaIngreso: "2023-11-10",
        estado: "Ocupado",
        requisitos: ["Cédula de identidad", "Revisión de entrega"],
        ubicacion: "Zona recreativa sur con arcos de indor, tableros de básquet e iluminación."
    },
    {
        id: 3,
        codigo: "REC-003",
        nombre: "Kit Completo de Jardinería",
        categoria: "Herramientas",
        garantia: 5,
        fechaIngreso: "2025-05-20",
        estado: "Disponible",
        requisitos: ["Cédula de identidad", "Acta de inventario"],
        ubicacion: "Bodega 1 de la casa comunal. Incluye podadora, rastrillo, pala y tijeras."
    },
    {
        id: 4,
        codigo: "REC-004",
        nombre: "Carpa para Eventos 6x3 m",
        categoria: "Mobiliario y Equipos",
        garantia: 20,
        fechaIngreso: "2024-08-05",
        estado: "En mantenimiento",
        requisitos: ["Cédula de identidad", "Garantía reembolsable", "Revisión de entrega"],
        ubicacion: "Bodega 2 de Florida Norte. En revisión de tensores y estructura metálica."
    }
];

/* Carga inicial desde localStorage o creación de datos base */
function cargarRecursos() {
    const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
    if (datosGuardados === null) {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(recursosIniciales));
        return recursosIniciales.slice();
    }
    return JSON.parse(datosGuardados);
}

let recursos = cargarRecursos();

/* Selección de elementos del DOM */
const contenedorFormulario = document.getElementById("contenedor-formulario");
const tituloFormulario = document.getElementById("titulo-form-recursos");
const formulario = document.getElementById("form-recursos");
const inputId = document.getElementById("recurso-id");
const inputCodigo = document.getElementById("codigo");
const inputNombre = document.getElementById("nombre");
const selectCategoria = document.getElementById("categoria");
const inputGarantia = document.getElementById("garantia");
const inputFechaIngreso = document.getElementById("fecha-ingreso");
const textareaUbicacion = document.getElementById("ubicacion");
const inputBuscar = document.getElementById("buscar-recurso");

const btnNuevoRecurso = document.getElementById("btn-nuevo-recurso");
const btnCancelar = document.getElementById("btn-cancelar");
const cuerpoTabla = document.getElementById("cuerpo-tabla-recursos");
const contadorRecursos = document.getElementById("contador-recursos");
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

/* Muestra u oculta el mensaje de error y el borde rojo en un campo */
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

/* Devuelve la fecha actual en formato AAAA-MM-DD */
function obtenerFechaHoy() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    return anio + "-" + mes + "-" + dia;
}

/* Validación 1: Código único con formato REC-000 */
function validarCodigo() {
    const valor = inputCodigo.value.trim().toUpperCase();
    const regexCodigo = /^REC-\d{3}$/;
    const idEditando = inputId.value;

    if (valor === "") {
        mostrarError("error-codigo", inputCodigo, "Ingrese el código de inventario del recurso.");
        return false;
    }
    if (!regexCodigo.test(valor)) {
        mostrarError("error-codigo", inputCodigo, "Use el formato REC- seguido de 3 números (ej. REC-005).");
        return false;
    }

    const existeDuplicado = recursos.some(function (item) {
        return item.codigo.toUpperCase() === valor && String(item.id) !== String(idEditando);
    });

    if (existeDuplicado) {
        mostrarError("error-codigo", inputCodigo, "Ese código ya está registrado en el inventario.");
        return false;
    }

    mostrarError("error-codigo", inputCodigo, "");
    return true;
}

/* Validación 2: Nombre del recurso comunitario */
function validarNombre() {
    const valor = inputNombre.value.trim();
    const regexNombre = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s().,-]+$/;

    if (valor === "") {
        mostrarError("error-nombre", inputNombre, "Ingrese el nombre del recurso.");
        return false;
    }
    if (valor.length < 4 || valor.length > 60) {
        mostrarError("error-nombre", inputNombre, "El nombre debe tener entre 4 y 60 caracteres.");
        return false;
    }
    if (!regexNombre.test(valor)) {
        mostrarError("error-nombre", inputNombre, "El nombre contiene caracteres no permitidos.");
        return false;
    }
    mostrarError("error-nombre", inputNombre, "");
    return true;
}

/* Validación 3: Selección de categoría */
function validarCategoria() {
    if (selectCategoria.value === "") {
        mostrarError("error-categoria", selectCategoria, "Seleccione una categoría del recurso.");
        return false;
    }
    mostrarError("error-categoria", selectCategoria, "");
    return true;
}

/* Validación 4: Valor de garantía reembolsable en dólares */
function validarGarantia() {
    const texto = inputGarantia.value.trim();
    const numero = Number(texto);

    if (texto === "") {
        mostrarError("error-garantia", inputGarantia, "Ingrese el valor de garantía (coloque 0 si no aplica).");
        return false;
    }
    if (isNaN(numero) || numero < 0 || numero > 100) {
        mostrarError("error-garantia", inputGarantia, "Ingrese un monto válido entre $0 y $100 USD.");
        return false;
    }
    mostrarError("error-garantia", inputGarantia, "");
    return true;
}

/* Validación 5: Fecha de ingreso válida y no futura */
function validarFechaIngreso() {
    const valor = inputFechaIngreso.value;
    if (valor === "") {
        mostrarError("error-fecha-ingreso", inputFechaIngreso, "Seleccione la fecha de ingreso al inventario.");
        return false;
    }
    if (valor < "2015-01-01" || valor > obtenerFechaHoy()) {
        mostrarError("error-fecha-ingreso", inputFechaIngreso, "La fecha debe estar entre 2015 y el día de hoy.");
        return false;
    }
    mostrarError("error-fecha-ingreso", inputFechaIngreso, "");
    return true;
}

/* Validación 6: Estado seleccionado mediante radio buttons */
function validarEstado() {
    const seleccionado = document.querySelector('input[name="estado"]:checked');
    if (!seleccionado) {
        mostrarError("error-estado", null, "Seleccione el estado actual del recurso.");
        return false;
    }
    mostrarError("error-estado", null, "");
    return true;
}

/* Validación 7: Requisitos seleccionados mediante checkboxes */
function validarRequisitos() {
    const marcados = document.querySelectorAll('input[name="requisitos"]:checked');
    if (marcados.length === 0) {
        mostrarError("error-requisitos", null, "Seleccione al menos un requisito de préstamo.");
        return false;
    }
    mostrarError("error-requisitos", null, "");
    return true;
}

/* Validación 8: Ubicación y detalle del recurso */
function validarUbicacion() {
    const valor = textareaUbicacion.value.trim();
    if (valor === "") {
        mostrarError("error-ubicacion", textareaUbicacion, "Indique la ubicación y condición del recurso.");
        return false;
    }
    if (valor.length < 10 || valor.length > 220) {
        mostrarError("error-ubicacion", textareaUbicacion, "El detalle debe tener entre 10 y 220 caracteres.");
        return false;
    }
    mostrarError("error-ubicacion", textareaUbicacion, "");
    return true;
}

/* Restablece el formulario y limpia todos los mensajes de error */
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

/* Persiste el arreglo actualizado en localStorage */
function guardarEnStorage() {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(recursos));
}

/* Devuelve la clase CSS de etiqueta según el estado del recurso */
function obtenerClaseEstado(estado) {
    if (estado === "Disponible") {
        return "estado-disponible";
    }
    if (estado === "Ocupado") {
        return "estado-ocupado";
    }
    return "estado-mantenimiento";
}

/* Renderiza dinámicamente la tabla de recursos */
function renderizarTabla(lista) {
    cuerpoTabla.innerHTML = "";
    contadorRecursos.textContent = lista.length;

    if (lista.length === 0) {
        const filaVacia = document.createElement("tr");
        const celdaVacia = document.createElement("td");
        celdaVacia.setAttribute("colspan", "9");
        celdaVacia.classList.add("fila-vacia");
        celdaVacia.textContent = "No se encontraron recursos registrados en el inventario.";
        filaVacia.appendChild(celdaVacia);
        cuerpoTabla.appendChild(filaVacia);
        return;
    }

    lista.forEach(function (item) {
        const fila = document.createElement("tr");

        const celdaCodigo = document.createElement("td");
        celdaCodigo.textContent = item.codigo;
        fila.appendChild(celdaCodigo);

        const celdaNombre = document.createElement("td");
        celdaNombre.textContent = item.nombre;
        fila.appendChild(celdaNombre);

        const celdaCategoria = document.createElement("td");
        celdaCategoria.textContent = item.categoria;
        fila.appendChild(celdaCategoria);

        const celdaGarantia = document.createElement("td");
        celdaGarantia.textContent = "$" + Number(item.garantia).toFixed(2);
        fila.appendChild(celdaGarantia);

        const celdaFecha = document.createElement("td");
        celdaFecha.textContent = item.fechaIngreso;
        fila.appendChild(celdaFecha);

        /* Celda de estado con insignia visual */
        const celdaEstado = document.createElement("td");
        const etiquetaEstado = document.createElement("span");
        etiquetaEstado.classList.add("etiqueta-estado", obtenerClaseEstado(item.estado));
        etiquetaEstado.textContent = item.estado;
        celdaEstado.appendChild(etiquetaEstado);
        fila.appendChild(celdaEstado);

        const celdaRequisitos = document.createElement("td");
        celdaRequisitos.textContent = item.requisitos.join(", ");
        fila.appendChild(celdaRequisitos);

        const celdaUbicacion = document.createElement("td");
        celdaUbicacion.textContent = item.ubicacion;
        fila.appendChild(celdaUbicacion);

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

/* Guarda un recurso nuevo o actualiza uno existente */
function guardarRecurso(evento) {
    evento.preventDefault();

    const validaciones = [
        validarCodigo(),
        validarNombre(),
        validarCategoria(),
        validarGarantia(),
        validarFechaIngreso(),
        validarEstado(),
        validarRequisitos(),
        validarUbicacion()
    ];

    if (validaciones.includes(false)) {
        return;
    }

    const estadoSeleccionado = document.querySelector('input[name="estado"]:checked').value;
    const requisitosMarcados = [];
    document.querySelectorAll('input[name="requisitos"]:checked').forEach(function (check) {
        requisitosMarcados.push(check.value);
    });

    const idExistente = inputId.value;

    if (idExistente !== "") {
        /* Actualización de registro existente */
        const indice = recursos.findIndex(function (item) {
            return item.id === Number(idExistente);
        });

        if (indice !== -1) {
            recursos[indice] = {
                id: Number(idExistente),
                codigo: inputCodigo.value.trim().toUpperCase(),
                nombre: inputNombre.value.trim(),
                categoria: selectCategoria.value,
                garantia: Number(inputGarantia.value.trim()),
                fechaIngreso: inputFechaIngreso.value,
                estado: estadoSeleccionado,
                requisitos: requisitosMarcados,
                ubicacion: textareaUbicacion.value.trim()
            };
            mostrarMensajeEstado("Recurso actualizado correctamente en el inventario.");
        }
    } else {
        /* Creación de un nuevo recurso */
        const nuevoId = recursos.length > 0 ? recursos[recursos.length - 1].id + 1 : 1;
        const nuevoRecurso = {
            id: nuevoId,
            codigo: inputCodigo.value.trim().toUpperCase(),
            nombre: inputNombre.value.trim(),
            categoria: selectCategoria.value,
            garantia: Number(inputGarantia.value.trim()),
            fechaIngreso: inputFechaIngreso.value,
            estado: estadoSeleccionado,
            requisitos: requisitosMarcados,
            ubicacion: textareaUbicacion.value.trim()
        };
        recursos.push(nuevoRecurso);
        mostrarMensajeEstado("Nuevo recurso agregado al inventario comunitario.");
    }

    guardarEnStorage();
    renderizarTabla(recursos);
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
    inputBuscar.value = "";
}

/* Carga un registro existente en el formulario para su edición */
function cargarParaEditar(id) {
    const recursoEncontrado = recursos.find(function (item) {
        return item.id === id;
    });

    if (!recursoEncontrado) {
        return;
    }

    limpiarFormulario();
    tituloFormulario.textContent = "Editar bien " + recursoEncontrado.codigo;
    inputId.value = recursoEncontrado.id;
    inputCodigo.value = recursoEncontrado.codigo;
    inputNombre.value = recursoEncontrado.nombre;
    selectCategoria.value = recursoEncontrado.categoria;
    inputGarantia.value = recursoEncontrado.garantia;
    inputFechaIngreso.value = recursoEncontrado.fechaIngreso;
    textareaUbicacion.value = recursoEncontrado.ubicacion;

    document.querySelectorAll('input[name="estado"]').forEach(function (radio) {
        radio.checked = radio.value === recursoEncontrado.estado;
    });

    document.querySelectorAll('input[name="requisitos"]').forEach(function (check) {
        check.checked = recursoEncontrado.requisitos.includes(check.value);
    });

    contenedorFormulario.classList.add("visible");
    contenedorFormulario.scrollIntoView({ behavior: "smooth" });
}

/* Elimina un recurso del inventario tras confirmar */
function eliminarRecurso(id) {
    const recurso = recursos.find(function (item) {
        return item.id === id;
    });
    const etiqueta = recurso ? recurso.codigo : id;

    const confirmar = window.confirm("¿Está seguro de eliminar el recurso " + etiqueta + " del inventario?");
    if (!confirmar) {
        return;
    }

    recursos = recursos.filter(function (item) {
        return item.id !== id;
    });

    guardarEnStorage();
    filtrarRecursos();
    mostrarMensajeEstado("Recurso eliminado del inventario.");
}

/* Filtra la tabla en tiempo real según el texto ingresado */
function filtrarRecursos() {
    const textoBuscado = inputBuscar.value.trim().toLowerCase();
    const filtrados = recursos.filter(function (item) {
        return (
            item.codigo.toLowerCase().includes(textoBuscado) ||
            item.nombre.toLowerCase().includes(textoBuscado) ||
            item.categoria.toLowerCase().includes(textoBuscado) ||
            item.estado.toLowerCase().includes(textoBuscado) ||
            item.ubicacion.toLowerCase().includes(textoBuscado)
        );
    });
    renderizarTabla(filtrados);
}

/* Registro de eventos principales */
btnNuevoRecurso.addEventListener("click", function () {
    limpiarFormulario();
    tituloFormulario.textContent = "Registrar nuevo bien comunitario";
    contenedorFormulario.classList.add("visible");
});

btnCancelar.addEventListener("click", function () {
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
});

formulario.addEventListener("submit", guardarRecurso);
inputBuscar.addEventListener("input", filtrarRecursos);

/* Delegación de eventos para los botones Editar y Eliminar */
cuerpoTabla.addEventListener("click", function (evento) {
    const boton = evento.target;
    const accion = boton.getAttribute("data-accion");
    const id = Number(boton.getAttribute("data-id"));

    if (accion === "editar") {
        cargarParaEditar(id);
    } else if (accion === "eliminar") {
        eliminarRecurso(id);
    }
});

/* Eventos de validación en tiempo real */
inputCodigo.addEventListener("input", validarCodigo);
inputNombre.addEventListener("input", validarNombre);
selectCategoria.addEventListener("change", validarCategoria);
inputGarantia.addEventListener("input", validarGarantia);
inputFechaIngreso.addEventListener("change", validarFechaIngreso);
textareaUbicacion.addEventListener("input", validarUbicacion);

document.querySelectorAll('input[name="estado"]').forEach(function (radio) {
    radio.addEventListener("change", validarEstado);
});

document.querySelectorAll('input[name="requisitos"]').forEach(function (check) {
    check.addEventListener("change", validarRequisitos);
});

/* Renderizado inicial al abrir la página */
renderizarTabla(recursos);