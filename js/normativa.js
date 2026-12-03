/* Interactividad DOM para el acordeón de normativa y preguntas frecuentes */
/* Autor: Brithany Valentina Holguin Aveiga */

document.addEventListener("DOMContentLoaded", function () {
    /* Selección de elementos del DOM */
    const botonesAcordeon = document.querySelectorAll(".acordeon-boton");
    const itemsAcordeon = document.querySelectorAll("#lista-acordeon .acordeon-item");
    const inputBuscarNorma = document.getElementById("buscar-norma");
    const selectTipoNorma = document.getElementById("filtro-tipo-norma");
    const btnExpandirTodo = document.getElementById("btn-expandir-todo");
    const btnContraerTodo = document.getElementById("btn-contraer-todo");
    const btnLimpiarNormativa = document.getElementById("btn-limpiar-normativa");
    const contadorNormas = document.getElementById("contador-normas");
    const mensajeVacio = document.getElementById("mensaje-vacio-normativa");

    /* Alterna la visibilidad de un panel del acordeón usando navegación entre nodos */
    function alternarElementoAcordeon() {
        /* El botón está dentro de h3 y el panel de contenido es el hermano siguiente del h3 */
        const encabezado = this.parentNode;
        const panelContenido = encabezado.nextElementSibling;
        const estaAbierto = this.getAttribute("aria-expanded") === "true";

        if (estaAbierto) {
            panelContenido.classList.add("oculto");
            this.setAttribute("aria-expanded", "false");
        } else {
            panelContenido.classList.remove("oculto");
            this.setAttribute("aria-expanded", "true");
        }
    }

    /* Registro de eventos click en cada encabezado del acordeón */
    botonesAcordeon.forEach(function (boton) {
        boton.addEventListener("click", alternarElementoAcordeon);
    });

    /* Abre todos los paneles visibles del acordeón */
    btnExpandirTodo.addEventListener("click", function () {
        botonesAcordeon.forEach(function (boton) {
            const panelContenido = boton.parentNode.nextElementSibling;
            panelContenido.classList.remove("oculto");
            boton.setAttribute("aria-expanded", "true");
        });
    });

    /* Cierra todos los paneles del acordeón */
    btnContraerTodo.addEventListener("click", function () {
        botonesAcordeon.forEach(function (boton) {
            const panelContenido = boton.parentNode.nextElementSibling;
            panelContenido.classList.add("oculto");
            boton.setAttribute("aria-expanded", "false");
        });
    });

    /* Filtrado en tiempo real por palabra clave y tipo de elemento */
    function filtrarNormativa() {
        const textoBuscado = inputBuscarNorma.value.trim().toLowerCase();
        const tipoSeleccionado = selectTipoNorma.value;
        let visibles = 0;

        itemsAcordeon.forEach(function (item) {
            const tipoItem = item.getAttribute("data-tipo");
            const textoItem = item.textContent.toLowerCase();

            const coincideTexto = textoItem.includes(textoBuscado);
            const coincideTipo = tipoSeleccionado === "todos" || tipoItem === tipoSeleccionado;

            if (coincideTexto && coincideTipo) {
                item.classList.remove("oculto");
                visibles = visibles + 1;
            } else {
                item.classList.add("oculto");
            }
        });

        contadorNormas.textContent = visibles;

        if (visibles === 0) {
            mensajeVacio.classList.remove("oculto");
        } else {
            mensajeVacio.classList.add("oculto");
        }
    }

    /* Restablece el buscador y el selector de tipo */
    btnLimpiarNormativa.addEventListener("click", function () {
        inputBuscarNorma.value = "";
        selectTipoNorma.value = "todos";
        filtrarNormativa();
    });

    /* Registro de eventos de búsqueda y selección */
    inputBuscarNorma.addEventListener("input", filtrarNormativa);
    selectTipoNorma.addEventListener("change", filtrarNormativa);
});