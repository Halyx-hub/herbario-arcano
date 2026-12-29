/* ==========================================================
   HERBARIO ARCANO · Carrito (Mi canasta)
   Guarda en el navegador (localStorage) las plantas elegidas,
   para que sigan ahí al cambiar de página o al volver otro día.
   El carrito es un objeto { id: cantidad }, por ejemplo:
     { "romero": 2, "lavanda": 1 }
   Se carga en todas las páginas, después de productos.js:
     - En todas: actualiza el contador del encabezado.
     - En plantas.html: conecta los botones .boton-agregar.
     - En canasta.html: dibuja la tabla y calcula los totales
       (los botones de la tabla y el formulario están en checkout.js).
   ========================================================== */

const CLAVE_CANASTA = 'herbario-canasta'; // nombre con el que se guarda en localStorage
const CANTIDAD_MAXIMA = 99;

let carrito = cargar();
let temporizadorAviso = null;


/* ---------- Ayudantes ---------- */

// Devuelve el producto de productos.js con ese id, o undefined si no existe
function buscarProducto(id) {
    return PRODUCTOS.find(function (producto) {
        return producto.id === id;
    });
}

// 1050 → "$1,050.00 MXN"
function formatoDinero(cantidad) {
    return '$' + cantidad.toLocaleString('es-MX', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + ' MXN';
}

// Escribe un mensaje breve en el aviso flotante (role="status": lo leen
// también los lectores de pantalla) y lo borra a los 4 segundos
function avisar(texto) {
    const aviso = document.querySelector('.canasta-aviso');
    if (!aviso) return;
    aviso.textContent = texto;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () {
        aviso.textContent = '';
    }, 4000);
}


/* ---------- Guardar y leer (localStorage) ---------- */

// Lee la canasta guardada (texto JSON → objeto). Si no hay nada, si el texto
// está dañado o si localStorage está bloqueado, empieza vacía.
// Solo se aceptan productos que existen y cantidades entre 1 y 99.
function cargar() {
    let guardado;
    try {
        guardado = JSON.parse(localStorage.getItem(CLAVE_CANASTA)) || {};
    } catch (error) {
        guardado = {};
    }

    const limpio = {};
    PRODUCTOS.forEach(function (producto) {
        const cantidad = parseInt(guardado[producto.id], 10);
        if (cantidad > 0) limpio[producto.id] = Math.min(cantidad, CANTIDAD_MAXIMA);
    });
    return limpio;
}

// Guarda la canasta como texto JSON (objeto → texto)
function guardar() {
    try {
        localStorage.setItem(CLAVE_CANASTA, JSON.stringify(carrito));
    } catch (error) { /* no se recuerda al recargar, pero la canasta funciona */ }
}


/* ---------- Cambiar la canasta ---------- */

// Algoritmo de la clase
function agregar(id) {
    // 1. Si el id no existe en PRODUCTOS, terminar
    if (!buscarProducto(id)) return;

    // 2. Si ya está en el carrito, sumar 1; si no, agregarlo con cantidad 1
    if (carrito[id]) {
        carrito[id] = carrito[id] + 1;
    } else {
        carrito[id] = 1;
    }

    // 3. Limitar a 99
    carrito[id] = Math.min(carrito[id], CANTIDAD_MAXIMA);

    // 4. Guardar en localStorage
    guardar();

    // 5. Renderizar (contador, tabla, subtotales y total)
    renderizar();
}

function eliminar(id) {
    delete carrito[id];
    guardar();
    renderizar();
}

// La cantidad llega como texto desde el campo numérico: se convierte
// a número entero y se deja entre 1 y 99
function cambiarCantidad(id, cantidad) {
    if (!carrito[id]) return;
    let nueva = parseInt(cantidad, 10);
    if (isNaN(nueva) || nueva < 1) nueva = 1;
    carrito[id] = Math.min(nueva, CANTIDAD_MAXIMA);
    guardar();
    actualizarFila(id);
}

// Deja la canasta en blanco y la borra del navegador (al confirmar el pedido)
function vaciar() {
    carrito = {};
    try {
        localStorage.removeItem(CLAVE_CANASTA);
    } catch (error) { /* nada que borrar */ }
    renderizar();
}


/* ---------- Cálculos ---------- */

// Suma de precio × cantidad de todos los productos (sin envío)
function calcularSubtotal() {
    let subtotal = 0;
    Object.keys(carrito).forEach(function (id) {
        subtotal = subtotal + buscarProducto(id).precio * carrito[id];
    });
    return subtotal;
}

// Costo de la zona de envío elegida en el formulario; 0 si aún no hay
function calcularEnvio() {
    const zona = document.querySelector('input[name="zona"]:checked');
    return zona ? ENVIOS[zona.value].costo : 0;
}


/* ---------- Mostrar ---------- */

// Número de piezas en el círculo de la canasta de cada página
function actualizarContador() {
    let piezas = 0;
    Object.keys(carrito).forEach(function (id) {
        piezas = piezas + carrito[id];
    });

    document.querySelectorAll('.canasta-contador').forEach(function (contador) {
        contador.textContent = piezas > 99 ? '99+' : piezas;
    });
    // El lector de pantalla también escucha cuántos productos hay
    document.querySelectorAll('.canasta-enlace').forEach(function (enlace) {
        enlace.setAttribute('aria-label', 'Ver mi canasta: ' + piezas + (piezas === 1 ? ' producto' : ' productos'));
    });
}

// Crea una celda <td> con texto o con un elemento dentro.
// append() mete el texto como texto, nunca como HTML.
function crearCelda(contenido, clase) {
    const celda = document.createElement('td');
    if (clase) celda.className = clase;
    celda.append(contenido);
    return celda;
}

// Actualiza el contador y, en canasta.html, vuelve a dibujar la tabla
// y calcula los subtotales, el envío y el total
function renderizar() {
    actualizarContador();

    const filas = document.getElementById('canasta-filas');
    if (!filas) return; // esta página no tiene la tabla de la canasta

    // Si la persona estaba cambiando una cantidad, se le devuelve el foco al final
    const activo = document.activeElement;
    const idEnfocado = activo && activo.classList.contains('canasta-cantidad') ? activo.dataset.producto : null;

    filas.replaceChildren(); // borra las filas anteriores

    Object.keys(carrito).forEach(function (id) {
        const producto = buscarProducto(id);
        const fila = document.createElement('tr');

        // Foto pequeña (decorativa: el nombre está en la celda de al lado)
        const foto = document.createElement('img');
        foto.src = '../img/' + producto.imagen;
        foto.alt = '';
        foto.width = 48;
        foto.height = 60;

        // Nombre común y nombre científico
        const nombre = document.createElement('th');
        nombre.scope = 'row';
        nombre.textContent = producto.nombre;
        const cientifico = document.createElement('span');
        cientifico.className = 'cientifico';
        cientifico.lang = 'la';
        cientifico.textContent = producto.cientifico;
        // Precio y presentación bajo el nombre: solo se ve en celular, donde se oculta la columna Precio
        const unitario = document.createElement('span');
        unitario.className = 'canasta-unitario';
        unitario.textContent = formatoDinero(producto.precio) + ' · ' + producto.presentacion;
        nombre.append(cientifico, unitario);

        // Precio con la presentación debajo (ej. "50 g (seco)")
        const presentacion = document.createElement('span');
        presentacion.className = 'canasta-presentacion';
        presentacion.textContent = producto.presentacion;
        const precio = crearCelda(formatoDinero(producto.precio), 'canasta-precio');
        precio.append(presentacion);

        // Cantidad (1 a 99)
        const cantidad = document.createElement('input');
        cantidad.type = 'number';
        cantidad.min = 1;
        cantidad.max = CANTIDAD_MAXIMA;
        cantidad.value = carrito[id];
        cantidad.className = 'canasta-cantidad';
        cantidad.dataset.producto = id;
        cantidad.setAttribute('aria-label', 'Cantidad de ' + producto.nombre);

        // Botón para quitar el producto
        const quitar = document.createElement('button');
        quitar.type = 'button';
        quitar.className = 'boton-linea canasta-quitar';
        quitar.dataset.producto = id;
        quitar.textContent = 'Quitar';
        quitar.setAttribute('aria-label', 'Quitar ' + producto.nombre + ' de la canasta');

        fila.append(
            crearCelda(foto, 'canasta-foto'),
            nombre,
            precio,
            crearCelda(cantidad),
            crearCelda(formatoDinero(producto.precio * carrito[id]), 'canasta-importe'), // subtotal de la fila
            crearCelda(quitar)
        );
        filas.append(fila);
    });

    const vacia = Object.keys(carrito).length === 0;
    document.getElementById('canasta-llena').hidden = vacia;
    document.getElementById('canasta-vacia').hidden = !vacia;
    mostrarTotales();

    if (idEnfocado) {
        const campo = filas.querySelector('.canasta-cantidad[data-producto="' + idEnfocado + '"]');
        if (campo) campo.focus();
    }
}

// Escribe el subtotal, el envío y el total debajo de la tabla
function mostrarTotales() {
    const subtotal = calcularSubtotal();
    const envio = calcularEnvio();
    document.getElementById('canasta-subtotal').textContent = formatoDinero(subtotal);
    document.getElementById('canasta-envio').textContent = envio ? formatoDinero(envio) : 'Elige una zona de envío';
    document.getElementById('canasta-total').textContent = formatoDinero(subtotal + envio) + (envio ? '' : ' + envío');
}

// Al cambiar una cantidad solo se actualiza su fila, sin volver a dibujar la
// tabla: así no se pierden el foco del teclado ni el clic en "Quitar"
function actualizarFila(id) {
    actualizarContador();
    const campo = document.querySelector('.canasta-cantidad[data-producto="' + id + '"]');
    if (!campo) return;
    campo.value = carrito[id];
    campo.closest('tr').querySelector('.canasta-importe').textContent =
        formatoDinero(buscarProducto(id).precio * carrito[id]);
    mostrarTotales();
}


/* ---------- Botones "Agregar a mi canasta" (plantas.html) ---------- */
document.querySelectorAll('.boton-agregar').forEach(function (boton) {
    const producto = buscarProducto(boton.dataset.producto);
    if (!producto) return;

    // El precio y la presentación de la ficha se escriben desde productos.js,
    // el único lugar donde están los precios. Queda: "$18.00 MXN · 50 g (seco)"
    const precio = boton.parentElement.querySelector('.ficha-precio');
    if (precio) {
        const presentacion = document.createElement('span');
        presentacion.className = 'ficha-presentacion';
        presentacion.textContent = ' · ' + producto.presentacion;
        precio.replaceChildren(formatoDinero(producto.precio), presentacion);
    }

    boton.addEventListener('click', function () {
        // Plantas con advertencia (ruda): solo se agrega si la persona acepta
        if (producto.advertencia && !window.confirm(producto.advertencia)) {
            avisar(producto.nombre + ' no se agregó a tu canasta.');
            return;
        }

        agregar(producto.id);
        avisar(producto.nombre + ' se agregó a tu canasta. Llevas ' + carrito[producto.id] +
            (carrito[producto.id] === CANTIDAD_MAXIMA ? ' (el máximo).' : '.'));
    });
});


/* ---------- Al abrir la página ---------- */
renderizar();

// Si la canasta cambia en otra pestaña, esta se pone al día
window.addEventListener('storage', function (evento) {
    if (evento.key === CLAVE_CANASTA || evento.key === null) {
        carrito = cargar();
        renderizar();
    }
});

// Al volver con el botón "Atrás", la página puede venir de la memoria
// del navegador con el contador viejo: se vuelve a leer la canasta
window.addEventListener('pageshow', function (evento) {
    if (evento.persisted) {
        carrito = cargar();
        renderizar();
    }
});
