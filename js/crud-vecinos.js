/* Lógica CRUD del padrón de vecinos con validaciones JavaScript y localStorage */
/* Autor: Brithany Valentina Holguin Aveiga */

/* Clave de almacenamiento en localStorage */
const CLAVE_STORAGE = "vecinos_florida_norte";

/* Registros iniciales de moradores de Florida Norte */
const vecinosIniciales = [
    {
        id: 1,
        cedula: "0923456781",
        nombre: "María Elena Paredes",
        direccion: "Mz. 204 Villa 12",
        telefono: "0984512369",
        correo: "maria.paredes@correo.com",
        tipoResidente: "Delegado de manzana",
        estado: "Habilitado",
        permisos: ["Instalaciones", "Mobiliario y equipos", "Herramientas", "Voto en asambleas"]
    },
    {
        id: 2,
        cedula: "0918765432",
        nombre: "Jorge Luis Zambrano",
        direccion: "Mz. 118 Villa 5",
        telefono: "0993214587",
        correo: "jorge.zambrano@correo.com",
        tipoResidente: "Propietario",
        estado: "Habilitado",
        permisos: ["Instalaciones", "Herramientas", "Voto en asambleas"]
    },
    {
        id: 3,
        cedula: "0931122334",
        nombre: "Patricia Gómez Castro",
        direccion: "Mz. 308 Villa 14",
        telefono: "0976548912",
        correo: "patricia.gomez@correo.com",
        tipoResidente: "Arrendatario",
        estado: "En revisión",
        permisos: ["Mobiliario y equipos"]
    }
];

/* Carga de datos desde localStorage o inicialización con registros base */
function cargarVecinos() {
    const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
    if (datosGuardados === null) {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(vecinosIniciales));
        return vecinosIniciales.slice();
    }
    return JSON.parse(datosGuardados);
}

let vecinos = cargarVecinos();

/* Selección de elementos del DOM */
const contenedorFormulario = document.getElementById("contenedor-formulario");
const tituloFormulario = document.getElementById("titulo-form-vecinos");
const formulario = document.getElementById("form-vecinos");
const inputId = document.getElementById("vecino-id");
const inputCedula = document.getElementById("cedula");
const inputNombre = document.getElementById("nombre");
const inputDireccion = document.getElementById("direccion");
const inputTelefono = document.getElementById("telefono");
const inputCorreo = document.getElementById("correo");
const selectTipoResidente = document.getElementById("tipo-residente");
const inputBuscar = document.getElementById("buscar-vecino");

const btnNuevoVecino = document.getElementById("btn-nuevo-vecino");
const btnCancelar = document.getElementById("btn-cancelar");
const cuerpoTabla = document.getElementById("cuerpo-tabla-vecinos");
const contadorVecinos = document.getElementById("contador-vecinos");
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

/* Muestra o limpia el mensaje de error y el borde rojo en un campo */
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

/* Validación 1: Cédula ecuatoriana de 10 dígitos, provincia válida y sin duplicados */
function validarCedula() {
    const valor = inputCedula.value.trim();
    const regexCedula = /^\d{10}$/;
    const idEditando = inputId.value;

    if (valor === "") {
        mostrarError("error-cedula", inputCedula, "Ingrese el número de cédula del vecino.");
        return false;
    }
    if (!regexCedula.test(valor)) {
        mostrarError("error-cedula", inputCedula, "La cédula debe tener exactamente 10 dígitos numéricos.");
        return false;
    }

    const provincia = Number(valor.substring(0, 2));
    if (provincia < 1 || (provincia > 24 && provincia !== 30)) {
        mostrarError("error-cedula", inputCedula, "Los dos primeros dígitos no corresponden a una provincia válida.");
        return false;
    }

    const existeDuplicada = vecinos.some(function (item) {
        return item.cedula === valor && String(item.id) !== String(idEditando);
    });

    if (existeDuplicada) {
        mostrarError("error-cedula", inputCedula, "Esta cédula ya se encuentra registrada en el padrón.");
        return false;
    }

    mostrarError("error-cedula", inputCedula, "");
    return true;
}

/* Validación 2: Nombres y apellidos completos (nombre y apellido) */
function validarNombre() {
    const valor = inputNombre.value.trim();
    const regexLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

    if (valor === "") {
        mostrarError("error-nombre", inputNombre, "Ingrese los nombres y apellidos completos.");
        return false;
    }
    if (!regexLetras.test(valor)) {
        mostrarError("error-nombre", inputNombre, "El nombre solo debe contener letras y espacios.");
        return false;
    }
    const palabras = valor.split(/\s+/);
    if (palabras.length < 2) {
        mostrarError("error-nombre", inputNombre, "Ingrese al menos un nombre y un apellido.");
        return false;
    }
    if (valor.length < 5) {
        mostrarError("error-nombre", inputNombre, "El nombre debe tener al menos 5 caracteres.");
        return false;
    }
    mostrarError("error-nombre", inputNombre, "");
    return true;
}

/* Validación 3: Dirección por Manzana y Villa en Florida Norte */
function validarDireccion() {
    const valor = inputDireccion.value.trim();
    const regexDireccion = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ.\s#-]+$/;

    if (valor === "") {
        mostrarError("error-direccion", inputDireccion, "Ingrese la Manzana y Villa en Florida Norte.");
        return false;
    }
    if (valor.length < 5 || !/[0-9]/.test(valor)) {
        mostrarError("error-direccion", inputDireccion, "Incluya manzana y número de villa (ej. Mz. 201 Villa 7).");
        return false;
    }
    if (!regexDireccion.test(valor)) {
        mostrarError("error-direccion", inputDireccion, "La dirección contiene caracteres no permitidos.");
        return false;
    }
    mostrarError("error-direccion", inputDireccion, "");
    return true;
}

/* Validación 4: Número celular ecuatoriano (09 seguido de 8 dígitos) */
function validarTelefono() {
    const valor = inputTelefono.value.trim();
    const regexCelular = /^09\d{8}$/;

    if (valor === "") {
        mostrarError("error-telefono", inputTelefono, "Ingrese el número de teléfono celular.");
        return false;
    }
    if (!regexCelular.test(valor)) {
        mostrarError("error-telefono", inputTelefono, "Ingrese un celular válido de 10 dígitos que inicie con 09.");
        return false;
    }
    mostrarError("error-telefono", inputTelefono, "");
    return true;
}

/* Validación 5: Formato de correo electrónico */
function validarCorreo() {
    const valor = inputCorreo.value.trim();
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (valor === "") {
        mostrarError("error-correo", inputCorreo, "Ingrese el correo electrónico de contacto.");
        return false;
    }
    if (!regexCorreo.test(valor)) {
        mostrarError("error-correo", inputCorreo, "Ingrese un formato de correo válido (ej. nombre@dominio.com).");
        return false;
    }
    mostrarError("error-correo", inputCorreo, "");
    return true;
}

/* Validación 6: Selección del tipo de residente */
function validarTipoResidente() {
    if (selectTipoResidente.value === "") {
        mostrarError("error-tipo-residente", selectTipoResidente, "Seleccione el tipo de residente.");
        return false;
    }
    mostrarError("error-tipo-residente", selectTipoResidente, "");
    return true;
}

/* Validación 7: Selección de estado mediante radio buttons */
function validarEstado() {
    const seleccionado = document.querySelector('input[name="estado"]:checked');
    if (!seleccionado) {
        mostrarError("error-estado", null, "Seleccione el estado del vecino en el padrón.");
        return false;
    }
    mostrarError("error-estado", null, "");
    return true;
}

/* Validación 8: Selección de al menos un permiso mediante checkboxes */
function validarPermisos() {
    const marcados = document.querySelectorAll('input[name="permisos"]:checked');
    if (marcados.length === 0) {
        mostrarError("error-permisos", null, "Seleccione al menos un permiso habilitado.");
        return false;
    }
    mostrarError("error-permisos", null, "");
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
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(vecinos));
}

/* Asigna la clase CSS de etiqueta según el estado del vecino */
function obtenerClaseEstado(estado) {
    if (estado === "Habilitado") {
        return "estado-disponible";
    }
    if (estado === "En revisión") {
        return "estado-ocupado";
    }
    return "estado-mantenimiento";
}

/* Renderizado dinámico de la tabla del padrón vecinal */
function renderizarTabla(lista) {
    cuerpoTabla.innerHTML = "";
    contadorVecinos.textContent = lista.length;

    if (lista.length === 0) {
        const filaVacia = document.createElement("tr");
        const celdaVacia = document.createElement("td");
        celdaVacia.setAttribute("colspan", "9");
        celdaVacia.classList.add("fila-vacia");
        celdaVacia.textContent = "No se encontraron vecinos registrados en el padrón.";
        filaVacia.appendChild(celdaVacia);
        cuerpoTabla.appendChild(filaVacia);
        return;
    }

    lista.forEach(function (item) {
        const fila = document.createElement("tr");

        const celdaCedula = document.createElement("td");
        celdaCedula.textContent = item.cedula;
        fila.appendChild(celdaCedula);

        const celdaNombre = document.createElement("td");
        celdaNombre.textContent = item.nombre;
        fila.appendChild(celdaNombre);

        const celdaDireccion = document.createElement("td");
        celdaDireccion.textContent = item.direccion;
        fila.appendChild(celdaDireccion);

        const celdaTelefono = document.createElement("td");
        celdaTelefono.textContent = item.telefono;
        fila.appendChild(celdaTelefono);

        const celdaCorreo = document.createElement("td");
        celdaCorreo.textContent = item.correo;
        fila.appendChild(celdaCorreo);

        const celdaTipo = document.createElement("td");
        celdaTipo.textContent = item.tipoResidente;
        fila.appendChild(celdaTipo);

        /* Celda de estado con insignia visual */
        const celdaEstado = document.createElement("td");
        const insignia = document.createElement("span");
        insignia.classList.add("etiqueta-estado", obtenerClaseEstado(item.estado));
        insignia.textContent = item.estado;
        celdaEstado.appendChild(insignia);
        fila.appendChild(celdaEstado);

        const celdaPermisos = document.createElement("td");
        celdaPermisos.textContent = item.permisos.join(", ");
        fila.appendChild(celdaPermisos);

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

/* Creación o actualización de un registro de vecino */
function guardarVecino(evento) {
    evento.preventDefault();

    const validaciones = [
        validarCedula(),
        validarNombre(),
        validarDireccion(),
        validarTelefono(),
        validarCorreo(),
        validarTipoResidente(),
        validarEstado(),
        validarPermisos()
    ];

    if (validaciones.includes(false)) {
        return;
    }

    const estadoSeleccionado = document.querySelector('input[name="estado"]:checked').value;
    const permisosMarcados = [];
    document.querySelectorAll('input[name="permisos"]:checked').forEach(function (check) {
        permisosMarcados.push(check.value);
    });

    const idExistente = inputId.value;

    if (idExistente !== "") {
        /* Actualización de un vecino existente */
        const indice = vecinos.findIndex(function (item) {
            return item.id === Number(idExistente);
        });

        if (indice !== -1) {
            vecinos[indice] = {
                id: Number(idExistente),
                cedula: inputCedula.value.trim(),
                nombre: inputNombre.value.trim(),
                direccion: inputDireccion.value.trim(),
                telefono: inputTelefono.value.trim(),
                correo: inputCorreo.value.trim(),
                tipoResidente: selectTipoResidente.value,
                estado: estadoSeleccionado,
                permisos: permisosMarcados
            };
            mostrarMensajeEstado("Datos del vecino actualizados correctamente.");
        }
    } else {
        /* Creación de un nuevo vecino en el padrón */
        const nuevoId = vecinos.length > 0 ? vecinos[vecinos.length - 1].id + 1 : 1;
        const nuevoVecino = {
            id: nuevoId,
            cedula: inputCedula.value.trim(),
            nombre: inputNombre.value.trim(),
            direccion: inputDireccion.value.trim(),
            telefono: inputTelefono.value.trim(),
            correo: inputCorreo.value.trim(),
            tipoResidente: selectTipoResidente.value,
            estado: estadoSeleccionado,
            permisos: permisosMarcados
        };
        vecinos.push(nuevoVecino);
        mostrarMensajeEstado("Nuevo vecino registrado en el padrón comunitario.");
    }

    guardarEnStorage();
    renderizarTabla(vecinos);
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
    inputBuscar.value = "";
}

/* Carga de datos en el formulario para editar un vecino */
function cargarParaEditar(id) {
    const vecinoEncontrado = vecinos.find(function (item) {
        return item.id === id;
    });

    if (!vecinoEncontrado) {
        return;
    }

    limpiarFormulario();
    tituloFormulario.textContent = "Editar registro de " + vecinoEncontrado.nombre;
    inputId.value = vecinoEncontrado.id;
    inputCedula.value = vecinoEncontrado.cedula;
    inputNombre.value = vecinoEncontrado.nombre;
    inputDireccion.value = vecinoEncontrado.direccion;
    inputTelefono.value = vecinoEncontrado.telefono;
    inputCorreo.value = vecinoEncontrado.correo;
    selectTipoResidente.value = vecinoEncontrado.tipoResidente;

    document.querySelectorAll('input[name="estado"]').forEach(function (radio) {
        radio.checked = radio.value === vecinoEncontrado.estado;
    });

    document.querySelectorAll('input[name="permisos"]').forEach(function (check) {
        check.checked = vecinoEncontrado.permisos.includes(check.value);
    });

    contenedorFormulario.classList.add("visible");
    contenedorFormulario.scrollIntoView({ behavior: "smooth" });
}

/* Eliminación de un vecino con confirmación */
function eliminarVecino(id) {
    const vecino = vecinos.find(function (item) {
        return item.id === id;
    });
    const etiqueta = vecino ? vecino.nombre : id;

    const confirmar = window.confirm("¿Está seguro de eliminar a " + etiqueta + " del padrón de vecinos?");
    if (!confirmar) {
        return;
    }

    vecinos = vecinos.filter(function (item) {
        return item.id !== id;
    });

    guardarEnStorage();
    filtrarVecinos();
    mostrarMensajeEstado("Registro eliminado del padrón de vecinos.");
}

/* Búsqueda en tiempo real por cédula, nombre, dirección, tipo o estado */
function filtrarVecinos() {
    const textoBuscado = inputBuscar.value.trim().toLowerCase();
    const filtrados = vecinos.filter(function (item) {
        return (
            item.cedula.includes(textoBuscado) ||
            item.nombre.toLowerCase().includes(textoBuscado) ||
            item.direccion.toLowerCase().includes(textoBuscado) ||
            item.tipoResidente.toLowerCase().includes(textoBuscado) ||
            item.estado.toLowerCase().includes(textoBuscado)
        );
    });
    renderizarTabla(filtrados);
}

/* Registro de eventos principales */
btnNuevoVecino.addEventListener("click", function () {
    limpiarFormulario();
    tituloFormulario.textContent = "Nuevo registro de morador";
    contenedorFormulario.classList.add("visible");
});

btnCancelar.addEventListener("click", function () {
    limpiarFormulario();
    contenedorFormulario.classList.remove("visible");
});

formulario.addEventListener("submit", guardarVecino);
inputBuscar.addEventListener("input", filtrarVecinos);

/* Delegación de eventos para los botones Editar y Eliminar de la tabla */
cuerpoTabla.addEventListener("click", function (evento) {
    const boton = evento.target;
    const accion = boton.getAttribute("data-accion");
    const id = Number(boton.getAttribute("data-id"));

    if (accion === "editar") {
        cargarParaEditar(id);
    } else if (accion === "eliminar") {
        eliminarVecino(id);
    }
});

/* Eventos de validación en tiempo real */
inputCedula.addEventListener("input", validarCedula);
inputNombre.addEventListener("input", validarNombre);
inputDireccion.addEventListener("input", validarDireccion);
inputTelefono.addEventListener("input", validarTelefono);
inputCorreo.addEventListener("input", validarCorreo);
selectTipoResidente.addEventListener("change", validarTipoResidente);

document.querySelectorAll('input[name="estado"]').forEach(function (radio) {
    radio.addEventListener("change", validarEstado);
});

document.querySelectorAll('input[name="permisos"]').forEach(function (check) {
    check.addEventListener("change", validarPermisos);
});

/* Renderizado inicial al abrir la página */
renderizarTabla(vecinos);