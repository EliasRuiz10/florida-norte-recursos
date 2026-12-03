/* Interactividad DOM para el catálogo de recursos comunitarios */
/* Autor: Katherinne Esther Argandoña Santos */

document.addEventListener("DOMContentLoaded", function () {
    /* Selección de elementos de filtrado */
    const inputTexto = document.getElementById("filtro-texto");
    const selectCategoria = document.getElementById("filtro-categoria");
    const selectEstado = document.getElementById("filtro-estado");
    const btnLimpiar = document.getElementById("btn-limpiar-filtros");

    const tarjetas = document.querySelectorAll("#grid-catalogo .tarjeta");
    const contadorCatalogo = document.getElementById("contador-catalogo");
    const mensajeSinResultados = document.getElementById("mensaje-sin-resultados");

    /* Selección de elementos de la ventana emergente (modal) */
    const modalFondo = document.getElementById("modal-condiciones");
    const modalTitulo = document.getElementById("modal-titulo");
    const modalEstado = document.getElementById("modal-estado");
    const modalCuerpo = document.getElementById("modal-cuerpo");
    const btnCerrarModal = document.getElementById("btn-cerrar-modal");
    const btnCerrarX = document.getElementById("btn-cerrar-x");
    const botonesDetalle = document.querySelectorAll(".btn-detalle");

    /* Filtrado combinado por texto, categoría y disponibilidad */
    function filtrarCatalogo() {
        const textoBuscado = inputTexto.value.trim().toLowerCase();
        const categoriaSeleccionada = selectCategoria.value;
        const estadoSeleccionado = selectEstado.value;
        let visibles = 0;

        tarjetas.forEach(function (tarjeta) {
            const categoriaTarjeta = tarjeta.getAttribute("data-categoria");
            const estadoTarjeta = tarjeta.getAttribute("data-estado");
            const textoTarjeta = tarjeta.textContent.toLowerCase();

            const coincideTexto = textoTarjeta.includes(textoBuscado);
            const coincideCategoria = categoriaSeleccionada === "todas" || categoriaTarjeta === categoriaSeleccionada;
            const coincideEstado = estadoSeleccionado === "todos" || estadoTarjeta === estadoSeleccionado;

            if (coincideTexto && coincideCategoria && coincideEstado) {
                tarjeta.classList.remove("oculto");
                visibles = visibles + 1;
            } else {
                tarjeta.classList.add("oculto");
            }
        });

        contadorCatalogo.textContent = visibles;

        if (visibles === 0) {
            mensajeSinResultados.classList.remove("oculto");
        } else {
            mensajeSinResultados.classList.add("oculto");
        }
    }

    /* Abre la ventana emergente con los datos de la ficha seleccionada */
    function abrirModal(tarjeta) {
        const titulo = tarjeta.querySelector("h3").textContent;
        const etiquetaEstado = tarjeta.querySelector(".etiqueta-estado");
        const condiciones = tarjeta.querySelector(".detalle-recurso").innerHTML;

        modalTitulo.textContent = titulo;
        modalEstado.textContent = etiquetaEstado.textContent;
        modalEstado.className = etiquetaEstado.className;
        modalCuerpo.innerHTML = condiciones;

        modalFondo.classList.remove("oculto");
    }

    /* Cierra la ventana emergente */
    function cerrarModal() {
        modalFondo.classList.add("oculto");
    }

    /* Eventos para abrir el modal desde cada botón "Ver condiciones" */
    botonesDetalle.forEach(function (boton) {
        boton.addEventListener("click", function () {
            const tarjeta = this.closest(".tarjeta");
            if (tarjeta) {
                abrirModal(tarjeta);
            }
        });
    });

    /* Eventos para cerrar el modal (botones, clic fuera del recuadro y tecla Escape) */
    btnCerrarModal.addEventListener("click", cerrarModal);
    btnCerrarX.addEventListener("click", cerrarModal);

    modalFondo.addEventListener("click", function (evento) {
        if (evento.target === modalFondo) {
            cerrarModal();
        }
    });

    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape" && !modalFondo.classList.contains("oculto")) {
            cerrarModal();
        }
    });

    /* Eventos de filtrado y limpieza */
    inputTexto.addEventListener("input", filtrarCatalogo);
    selectCategoria.addEventListener("change", filtrarCatalogo);
    selectEstado.addEventListener("change", filtrarCatalogo);

    btnLimpiar.addEventListener("click", function () {
        inputTexto.value = "";
        selectCategoria.value = "todas";
        selectEstado.value = "todos";
        filtrarCatalogo();
    });
});