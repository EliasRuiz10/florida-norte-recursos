/* Interactividad DOM para el visor y galería fotográfica comunitaria */
/* Autor: Alexander Jeanpaul Jaen Figueroa */

document.addEventListener("DOMContentLoaded", function () {
    /* Datos de las fotografías de la galería con títulos en formato tipo oración */
    const fotosGaleria = [
        {
            src: "images/comunidad-florida.jpg",
            alt: "Vista general de las áreas comunitarias del sector Florida Norte en Guayaquil",
            categoria: "Comunidad",
            titulo: "Áreas comunitarias de Florida Norte",
            descripcion: "Vista general de los espacios verdes y zonas de encuentro vecinal ubicadas en el sector 090609, al norte de Guayaquil."
        },
        {
            src: "images/salon-comunal.jpg",
            alt: "Salón comunal central del sector Florida Norte en Guayaquil",
            categoria: "Instalaciones",
            titulo: "Salón comunal central",
            descripcion: "Espacio cerrado con ventilación, iluminación y baños habilitados para asambleas barriales, capacitaciones y reuniones familiares."
        },
        {
            src: "images/cancha-deportiva.jpg",
            alt: "Cancha deportiva múltiple de Florida Norte para indor y básquet",
            categoria: "Instalaciones",
            titulo: "Cancha deportiva múltiple",
            descripcion: "Cancha comunitaria con arcos de indor, tableros de básquet e iluminación nocturna para encuentros deportivos vecinales."
        },
        {
            src: "images/area-pergola.jpg",
            alt: "Área de pérgola comunitaria en el parque de Florida Norte",
            categoria: "Instalaciones",
            titulo: "Área de pérgola y descanso",
            descripcion: "Zona techada al aire libre ubicada junto al parque central, ideal para encuentros vecinales diurnos y actividades recreativas."
        },
        {
            src: "images/kit-jardineria.jpg",
            alt: "Kit de herramientas de jardinería comunitaria de Florida Norte",
            categoria: "Herramientas",
            titulo: "Kit completo de jardinería",
            descripcion: "Incluye podadora de césped, tijeras de poda, rastrillo, pala y guantes para el mantenimiento de parterres y mingas."
        },
        {
            src: "images/mesas-sillas.jpg",
            alt: "Juego de mesas y sillas plegables del Comité Florida Norte",
            categoria: "Mobiliario y equipos",
            titulo: "Mesas y sillas plegables",
            descripcion: "Lote comunitario de 6 mesas rectangulares y 30 sillas plásticas reforzadas para eventos familiares o sesiones de manzana."
        },
        {
            src: "images/carpa-eventos.jpg",
            alt: "Carpa blanca plegable para eventos en Florida Norte",
            categoria: "Mobiliario y equipos",
            titulo: "Carpa para eventos (6x3 m)",
            descripcion: "Estructura metálica con lona impermeable de protección solar, pensada para ferias comunitarias y actividades al aire libre."
        },
        {
            src: "images/equipo-sonido.jpg",
            alt: "Parlante amplificado con micrófono del Comité Florida Norte",
            categoria: "Mobiliario y equipos",
            titulo: "Equipo de sonido amplificado",
            descripcion: "Parlante portátil recargable con trípode, conexión Bluetooth y dos micrófonos inalámbricos para asambleas y agasajos."
        }
    ];

    /* Selección de elementos del DOM */
    const imgPrincipal = document.getElementById("imagen-principal");
    const categoriaPrincipal = document.getElementById("categoria-principal");
    const contadorVisor = document.getElementById("contador-visor");
    const tituloImagen = document.getElementById("titulo-imagen");
    const descripcionImagen = document.getElementById("descripcion-imagen");

    const btnAnterior = document.getElementById("btn-anterior");
    const btnSiguiente = document.getElementById("btn-siguiente");
    const btnAmpliar = document.getElementById("btn-ampliar");
    const selectFiltro = document.getElementById("filtro-galeria");
    const botonesMiniatura = document.querySelectorAll(".miniatura-btn");

    /* Índices visibles según el filtro activo */
    let indicesVisibles = fotosGaleria.map(function (_, idx) {
        return idx;
    });
    let indiceActual = 0;

    /* Actualiza el visor principal y resalta la miniatura activa */
    function mostrarFoto(indice) {
        if (indice < 0 || indice >= fotosGaleria.length) {
            return;
        }

        indiceActual = indice;
        const foto = fotosGaleria[indiceActual];

        imgPrincipal.setAttribute("src", foto.src);
        imgPrincipal.setAttribute("alt", foto.alt);
        categoriaPrincipal.textContent = foto.categoria;

        const posicionVisible = indicesVisibles.indexOf(indiceActual);
        const numeroMostrado = posicionVisible !== -1 ? posicionVisible + 1 : indiceActual + 1;
        contadorVisor.textContent = "Imagen " + numeroMostrado + " de " + indicesVisibles.length;

        tituloImagen.textContent = foto.titulo;
        descripcionImagen.textContent = foto.descripcion;

        botonesMiniatura.forEach(function (boton) {
            const idx = parseInt(boton.getAttribute("data-indice"), 10);
            if (idx === indiceActual) {
                boton.classList.add("activa");
            } else {
                boton.classList.remove("activa");
            }
        });
    }

    /* Eventos de navegación del visor respetando el filtro activo */
    btnAnterior.addEventListener("click", function () {
        if (indicesVisibles.length === 0) {
            return;
        }
        const posActual = indicesVisibles.indexOf(indiceActual);
        const nuevaPos = posActual <= 0 ? indicesVisibles.length - 1 : posActual - 1;
        mostrarFoto(indicesVisibles[nuevaPos]);
    });

    btnSiguiente.addEventListener("click", function () {
        if (indicesVisibles.length === 0) {
            return;
        }
        const posActual = indicesVisibles.indexOf(indiceActual);
        const nuevaPos = posActual === -1 || posActual >= indicesVisibles.length - 1 ? 0 : posActual + 1;
        mostrarFoto(indicesVisibles[nuevaPos]);
    });

    /* Alternar ampliación de la fotografía principal */
    btnAmpliar.addEventListener("click", function () {
        if (imgPrincipal.classList.contains("imagen-ampliada")) {
            imgPrincipal.classList.remove("imagen-ampliada");
            btnAmpliar.textContent = "Ampliar vista";
        } else {
            imgPrincipal.classList.add("imagen-ampliada");
            btnAmpliar.textContent = "Reducir vista";
        }
    });

    /* Selección directa desde las miniaturas */
    botonesMiniatura.forEach(function (boton) {
        boton.addEventListener("click", function () {
            const indice = parseInt(this.getAttribute("data-indice"), 10);
            mostrarFoto(indice);
        });
    });

    /* Filtrado de miniaturas por categoría y sincronización automática del visor */
    selectFiltro.addEventListener("change", function () {
        const categoriaElegida = this.value;
        indicesVisibles = [];

        botonesMiniatura.forEach(function (boton) {
            const categoriaBoton = boton.getAttribute("data-categoria");
            const indiceBoton = parseInt(boton.getAttribute("data-indice"), 10);

            if (categoriaElegida === "todas" || categoriaBoton === categoriaElegida) {
                boton.classList.remove("oculto");
                indicesVisibles.push(indiceBoton);
            } else {
                boton.classList.add("oculto");
            }
        });

        if (indicesVisibles.length > 0) {
            mostrarFoto(indicesVisibles[0]);
        }
    });
});