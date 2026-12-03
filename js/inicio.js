/* Interactividad DOM para la página de inicio (Autor: Omar Elias Ruiz Moreira) */

document.addEventListener("DOMContentLoaded", function () {
    /* Arreglo de objetos con el contenido de las pestañas informativas */
    const datosPestanas = [
        {
            id: "comunidad",
            titulo: "Comité Barrial Florida Norte (090609)",
            texto: "Agrupamos a los vecinos de Florida Norte, en el norte de Guayaquil, para administrar de forma equitativa el salón comunal, la cancha deportiva, el área de pérgola y los equipos para eventos y mingas barriales.",
            detalle: "Atención en la casa comunal: Lunes a sábado de 08:00 a 18:00."
        },
        {
            id: "pasos",
            titulo: "¿Cómo solicitar un recurso compartido?",
            texto: "Consulta la disponibilidad en el Catálogo, ingresa al módulo de Reservas para registrar tu nombre, Manzana y Villa, fecha y horario, y retira o recibe el espacio presentando tu cédula.",
            detalle: "Recuerda devolver las herramientas y entregar las instalaciones limpias al finalizar tu turno."
        },
        {
            id: "contacto",
            titulo: "Horarios de atención y canales oficiales",
            texto: "La directiva atiende presencialmente de lunes a sábado de 08:00 a 18:00. Para consultas sobre disponibilidad o mantenimiento puedes escribir a comite.floridanorte@gmail.com.",
            detalle: "Ante emergencias comunitarias en Guayaquil comunícate de inmediato con el ECU 911."
        }
    ];

    /* Selección de elementos del DOM */
    const botonesPestana = document.querySelectorAll(".btn-pestana");
    const tituloPestana = document.getElementById("titulo-pestana");
    const textoPestana = document.getElementById("texto-pestana");
    const detallePestana = document.getElementById("detalle-pestana");

    const btnToggleAvisos = document.getElementById("btn-toggle-avisos");
    const btnResaltarAviso = document.getElementById("btn-resaltar-aviso");
    const botonesFiltroAviso = document.querySelectorAll(".btn-filtro-aviso");
    const panelAvisos = document.getElementById("panel-avisos");
    const listaAvisos = document.querySelectorAll("#panel-avisos .aviso-item");
    const contadorAvisos = document.getElementById("contador-avisos");

    /* Función para cambiar el contenido y estado activo de las pestañas */
    function cambiarPestana(evento) {
        const botonSeleccionado = evento.target;
        const idBuscado = botonSeleccionado.getAttribute("data-tab");

        const informacion = datosPestanas.find(function (item) {
            return item.id === idBuscado;
        });

        if (informacion) {
            tituloPestana.textContent = informacion.titulo;
            textoPestana.textContent = informacion.texto;
            detallePestana.textContent = informacion.detalle;
        }

        botonesPestana.forEach(function (boton) {
            boton.classList.remove("activa");
        });
        botonSeleccionado.classList.add("activa");
    }

    botonesPestana.forEach(function (boton) {
        boton.addEventListener("click", cambiarPestana);
    });

    /* Actualiza el contador dinámico de avisos sin leer */
    function actualizarContadorAvisos() {
        let sinLeer = 0;
        listaAvisos.forEach(function (aviso) {
            if (!aviso.classList.contains("aviso-leido")) {
                sinLeer = sinLeer + 1;
            }
        });

        if (sinLeer === 0) {
            contadorAvisos.textContent = "Todos leídos";
            contadorAvisos.classList.remove("estado-ocupado");
            contadorAvisos.classList.add("estado-disponible");
        } else {
            contadorAvisos.textContent = sinLeer + " sin leer";
            contadorAvisos.classList.remove("estado-disponible");
            contadorAvisos.classList.add("estado-ocupado");
        }
    }

    /* Evento para mostrar u ocultar el panel de avisos barriales */
    btnToggleAvisos.addEventListener("click", function () {
        if (panelAvisos.classList.contains("oculto")) {
            panelAvisos.classList.remove("oculto");
            btnToggleAvisos.textContent = "Ocultar avisos";
        } else {
            panelAvisos.classList.add("oculto");
            btnToggleAvisos.textContent = "Mostrar avisos";
        }
    });

    /* Evento para alternar el resaltado en todos los avisos urgentes */
    let urgentesResaltados = false;

    btnResaltarAviso.addEventListener("click", function () {
        if (panelAvisos.classList.contains("oculto")) {
            panelAvisos.classList.remove("oculto");
            btnToggleAvisos.textContent = "Ocultar avisos";
        }

        urgentesResaltados = !urgentesResaltados;

        listaAvisos.forEach(function (aviso) {
            if (aviso.getAttribute("data-prioridad") === "urgente") {
                if (urgentesResaltados) {
                    aviso.classList.add("aviso-destacado");
                } else {
                    aviso.classList.remove("aviso-destacado");
                }
            }
        });

        btnResaltarAviso.textContent = urgentesResaltados
            ? "Quitar resaltado"
            : "Resaltar urgentes";
    });

    /* Filtrado de avisos por categoría (Todos, Urgentes, Informativos) */
    botonesFiltroAviso.forEach(function (boton) {
        boton.addEventListener("click", function () {
            const filtro = this.getAttribute("data-filtro");

            if (panelAvisos.classList.contains("oculto")) {
                panelAvisos.classList.remove("oculto");
                btnToggleAvisos.textContent = "Ocultar avisos";
            }

            botonesFiltroAviso.forEach(function (b) {
                b.classList.remove("activo");
            });
            this.classList.add("activo");

            listaAvisos.forEach(function (aviso) {
                const prioridad = aviso.getAttribute("data-prioridad");
                if (filtro === "todos" || prioridad === filtro) {
                    aviso.classList.remove("oculto");
                } else {
                    aviso.classList.add("oculto");
                }
            });
        });
    });

    /* Delegación de eventos para marcar o desmarcar cada aviso como leído */
    panelAvisos.addEventListener("click", function (evento) {
        if (evento.target.classList.contains("btn-leido")) {
            const boton = evento.target;
            const tarjetaAviso = boton.parentNode;

            if (tarjetaAviso.classList.contains("aviso-leido")) {
                tarjetaAviso.classList.remove("aviso-leido");
                boton.textContent = "Marcar como leído";
            } else {
                tarjetaAviso.classList.add("aviso-leido");
                boton.textContent = "Marcar como no leído";
            }

            actualizarContadorAvisos();
        }
    });

    /* Inicialización del contador */
    actualizarContadorAvisos();
});