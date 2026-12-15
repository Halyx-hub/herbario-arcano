/* ==========================================================
   HERBARIO ARCANO · Buscador
   Filtra las tarjetas de la página mientras escribes.
   Lo usan plantas.html y simbolos.html. Cada formulario dice
   qué filtrar con atributos data-*:
     data-filtro    → qué elementos se muestran u ocultan
     data-nombre    → dónde está el nombre dentro de cada elemento
     data-singular / data-plural → palabra para el mensaje
   Sin JavaScript, el formulario sigue funcionando como antes.
   ========================================================== */

// Quita acentos y mayúsculas: "Júpiter" y "jupiter" son lo mismo
function normalizar(texto) {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

document.querySelectorAll('form[data-filtro]').forEach(function (form) {
    const campoTexto = form.querySelector('input[type="search"]');
    const campoIntencion = form.querySelector('select'); // solo existe en Plantas
    const estado = form.parentElement.querySelector('.buscador-estado');
    const elementos = Array.from(document.querySelectorAll(form.dataset.filtro));
    const ornamentos = document.querySelectorAll('main .ornamento');

    // Cada elemento pertenece a una categoría: la <section> con id que lo contiene
    const categorias = Array.from(new Set(elementos.map(function (el) {
        return el.closest('section[id]');
    })));

    function filtrar() {
        const texto = normalizar(campoTexto.value);
        const intencion = campoIntencion ? campoIntencion.value : '';
        let visibles = 0;

        // 1. Mostrar u ocultar cada tarjeta
        elementos.forEach(function (el) {
            const nombre = Array.from(el.querySelectorAll(form.dataset.nombre))
                .map(function (n) { return n.textContent; })
                .join(' ');
            const coincideNombre = normalizar(nombre).includes(texto);
            const coincideIntencion = !intencion || el.closest('section[id]').id === intencion;

            el.hidden = !(coincideNombre && coincideIntencion);
            if (!el.hidden) visibles++;
        });

        // 2. Ocultar las categorías que se quedaron vacías
        categorias.forEach(function (categoria) {
            categoria.hidden = !elementos.some(function (el) {
                return !el.hidden && categoria.contains(el);
            });
        });

        // 3. Los separadores sobran mientras hay un filtro activo
        const filtrando = texto !== '' || intencion !== '';
        ornamentos.forEach(function (hr) { hr.hidden = filtrando; });

        // 4. Mensaje de resultados (lo leen también los lectores de pantalla)
        if (!filtrando) {
            estado.textContent = '';
        } else if (visibles === 0) {
            estado.textContent = 'No encontramos ' + form.dataset.plural + ' con esa búsqueda. Prueba con otro nombre.';
        } else {
            estado.textContent = 'Resultados: ' + visibles + ' ' +
                (visibles === 1 ? form.dataset.singular : form.dataset.plural) + '.';
        }
    }

    // Filtra al escribir o al cambiar la intención, sin recargar la página
    form.addEventListener('input', filtrar);
    form.addEventListener('submit', function (evento) {
        evento.preventDefault();
        filtrar();
    });

    // Si la dirección trae una búsqueda (ej. plantas.html?intencion=calma), se aplica
    const parametros = new URLSearchParams(window.location.search);
    if (parametros.has('q')) campoTexto.value = parametros.get('q');
    if (campoIntencion && parametros.has(campoIntencion.name)) {
        campoIntencion.value = parametros.get(campoIntencion.name);
    }
    filtrar();
});
