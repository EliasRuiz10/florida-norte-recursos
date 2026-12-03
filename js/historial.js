/* Interactividad DOM para el historial de uso comunitario (Autor: Camilo Abel Galvez Mosquera) */

document.addEventListener("DOMContentLoaded", function () {
    /* Selección de elementos del DOM */
    const inputBusqueda = document.getElementById("filtro-busqueda");
    const selectTipo = document.getElementById("filtro-tipo");
    const selectEntrega = document.getElementById("filtro-entrega");
    const btnToggleTodas = document.getElementById("btn-toggle-todas");
    const btnResaltarNovedades = document.getElementById("btn-resaltar-novedades");
    const btnLimpiar = document.getElementById("btn-limpiar-historial");

    const cuerpoHistorial = document.getElementById("cuerpo-historial");
    const filasHistorial = document.querySelectorAll("#cuerpo-historial tr");
    const botonesObservacion = document.querySelectorAll(".btn-ver-obs");
    const contadorHistorial = document.getElementById("contador-historial");
    const mensajeVacio = document.getElementById("mensaje-vacio-historial");

    let todasVisibles = false;
    let novedadesResaltadas = false;

    /* Función de filtrado combinado por texto, categoría y estado de entrega */
    function filtrarHistorial() {
        const textoBuscado = inputBusqueda.value.trim().toLowerCase();
        const tipoSeleccionado = selectTipo.value;
        const estadoSeleccionado = selectEntrega.value;
        let visibles = 0;

        filasHistorial.forEach(function (fila) {
            const tipoFila = fila.getAttribute("data-tipo");
            const estadoFila = fila.getAttribute("data-estado");
            const contenidoFila = fila.textContent.toLowerCase();

            const coincideTexto = contenidoFila.includes(textoBuscado);
            const coincideTipo = tipoSeleccionado === "todos" || tipoFila === tipoSeleccionado;
            const coincideEstado = estadoSeleccionado === "todos" || estadoFila === estadoSeleccionado;

            if (coincideTexto && coincideTipo && coincideEstado) {
                fila.classList.remove("oculto");
                visibles = visibles + 1;
            } else {
                fila.classList.add("oculto");
            }
        });

        contadorHistorial.textContent = visibles;

        if (visibles === 0) {
            mensajeVacio.classList.remove("oculto");
        } else {
            mensajeVacio.classList.add("oculto");
        }
    }

    /* Delegación de eventos para mostrar u ocultar la observación de cada fila */
    cuerpoHistorial.addEventListener("click", function (evento) {
        if (evento.target.classList.contains("btn-ver-obs")) {
            const boton = evento.target;
            const detalle = boton.nextElementSibling;
            if (detalle.classList.contains("oculto")) {
                detalle.classList.remove("oculto");
                boton.textContent = "Ocultar observación";
            } else {
                detalle.classList.add("oculto");
                boton.textContent = "Ver observación";
            }
        }
    });

    /* Mostrar u ocultar todas las observaciones al mismo tiempo */
    btnToggleTodas.addEventListener("click", function () {
        todasVisibles = !todasVisibles;

        botonesObservacion.forEach(function (boton) {
            const detalle = boton.nextElementSibling;
            if (todasVisibles) {
                detalle.classList.remove("oculto");
                boton.textContent = "Ocultar observación";
            } else {
                detalle.classList.add("oculto");
                boton.textContent = "Ver observación";
            }
        });

        btnToggleTodas.textContent = todasVisibles
            ? "Ocultar todas las observaciones"
            : "Mostrar todas las observaciones";
    });

    /* Resaltar dinámicamente las filas con observación menor */
    btnResaltarNovedades.addEventListener("click", function () {
        novedadesResaltadas = !novedadesResaltadas;

        filasHistorial.forEach(function (fila) {
            if (fila.getAttribute("data-estado") === "observacion") {
                if (novedadesResaltadas) {
                    fila.classList.add("fila-resaltada");
                } else {
                    fila.classList.remove("fila-resaltada");
                }
            }
        });

        btnResaltarNovedades.textContent = novedadesResaltadas
            ? "Quitar resaltado"
            : "Resaltar con observación";
    });

    /* Restablecer filtros, observaciones y resaltado */
    btnLimpiar.addEventListener("click", function () {
        inputBusqueda.value = "";
        selectTipo.value = "todos";
        selectEntrega.value = "todos";

        todasVisibles = false;
        novedadesResaltadas = false;

        botonesObservacion.forEach(function (boton) {
            boton.nextElementSibling.classList.add("oculto");
            boton.textContent = "Ver observación";
        });
        btnToggleTodas.textContent = "Mostrar todas las observaciones";

        filasHistorial.forEach(function (fila) {
            fila.classList.remove("fila-resaltada");
        });
        btnResaltarNovedades.textContent = "Resaltar con observación";

        filtrarHistorial();
    });

    /* Registro de eventos para filtrado en tiempo real */
    inputBusqueda.addEventListener("input", filtrarHistorial);
    selectTipo.addEventListener("change", filtrarHistorial);
    selectEntrega.addEventListener("change", filtrarHistorial);
});