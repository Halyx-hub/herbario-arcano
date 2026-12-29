/* ==========================================================
   HERBARIO ARCANO · Compra (solo canasta.html)
   1. Cantidades y botón "Quitar" de la tabla
   2. Zona de envío: recalcula el envío y el total
   3. Validación del formulario (entrega, zona y forma de pago)
   4. Resumen del pedido ("Revisar pedido")
   5. Envío por WhatsApp y "Confirmar pedido"
   Usa los datos de productos.js y las funciones de carrito.js
   (cambiarCantidad, eliminar, vaciar, renderizar…), que se
   cargan antes. Sin JavaScript, el formulario conserva la
   validación del navegador (required, pattern, type="email").
   ========================================================== */

// WHATSAPP: la tienda es una simulación y no tiene número propio. El pedido se
// abre en el chat de la misma persona: 52 (México) + los 10 dígitos que
// escribió en "Teléfono". Ese número no se guarda en ningún lado.
const WHATSAPP_PAIS = '52';

const formulario = document.getElementById('form-entrega');
const seccionResumen = document.getElementById('resumen');
const accionesResumen = document.getElementById('resumen-acciones');
const mensajeConfirmacion = document.getElementById('confirmacion');
const errorRevisar = document.getElementById('error-revisar');

let pedido = null; // se arma al revisar; lo usan WhatsApp y Confirmar

// Con JavaScript, los errores los muestra este archivo junto a cada campo
formulario.noValidate = true;

// Si algo cambia después de revisar, el resumen ya no vale: se esconde
function ocultarResumen() {
    seccionResumen.hidden = true;
    pedido = null;
}

// Si la canasta cambia en otra pestaña, el resumen por confirmar tampoco vale
window.addEventListener('storage', function (evento) {
    if (pedido && (evento.key === CLAVE_CANASTA || evento.key === null)) ocultarResumen();
});

// Al volver con "Atrás", el navegador puede dejar marcada la zona de envío:
// se recalcula el total. Si la página viene de su memoria, se revisa de nuevo
window.addEventListener('pageshow', function (evento) {
    if (evento.persisted && pedido) ocultarResumen();
    mostrarTotales();
});


/* ---------- 1. Tabla: cantidades y "Quitar" ---------- */
const filasCanasta = document.getElementById('canasta-filas');

filasCanasta.addEventListener('change', function (evento) {
    if (!evento.target.classList.contains('canasta-cantidad')) return;
    cambiarCantidad(evento.target.dataset.producto, evento.target.value);
    ocultarResumen();
});

filasCanasta.addEventListener('click', function (evento) {
    const boton = evento.target.closest('.canasta-quitar');
    if (!boton) return;
    const producto = buscarProducto(boton.dataset.producto);
    eliminar(producto.id);
    ocultarResumen();
    avisar(producto.nombre + ' se quitó de tu canasta.');
    // La fila desapareció: el foco pasa al título de la tabla
    document.getElementById('titulo-productos').focus();
});


/* ---------- 2. Zona de envío ---------- */

// El costo que se ve en cada opción se toma de ENVIOS (productos.js)
formulario.querySelectorAll('input[name="zona"]').forEach(function (opcion) {
    opcion.parentElement.querySelector('.opcion-costo').textContent = formatoDinero(ENVIOS[opcion.value].costo);
});

formulario.addEventListener('change', function (evento) {
    const nombre = evento.target.name;
    if (!OPCIONES[nombre]) return; // solo la zona de envío y la forma de pago
    if (nombre === 'zona') mostrarTotales(); // recalcula envío y total
    if (evento.target.getAttribute('aria-invalid')) validarOpcion(nombre);
});


/* ---------- 3. Validación ---------- */

// Cada regla recibe el texto del campo (sin espacios a los lados)
// y devuelve el mensaje de error, o '' si está bien
const REGLAS = {
    nombre: function (valor) {
        return valor.length >= 3 ? '' : 'Escribe tu nombre completo.';
    },
    correo: function (valor) {
        if (!valor) return 'Escribe tu correo.';
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ? '' : 'Revisa tu correo; debe verse como nombre@correo.com.';
    },
    telefono: function (valor) {
        if (!valor) return 'Escribe tu teléfono.';
        return /^\d{10}$/.test(soloDigitos(valor)) ? '' : 'El teléfono debe tener 10 dígitos.';
    },
    calle: function (valor) {
        return valor ? '' : 'Escribe la calle y el número.';
    },
    colonia: function (valor) {
        return valor ? '' : 'Escribe tu colonia.';
    },
    ciudad: function (valor) {
        return valor ? '' : 'Escribe tu ciudad o municipio.';
    },
    estado: function (valor) {
        return valor ? '' : 'Elige tu estado.';
    },
    cp: function (valor) {
        if (!valor) return 'Escribe tu código postal.';
        return /^\d{5}$/.test(valor) ? '' : 'El código postal debe tener 5 dígitos.';
    }
};

// Grupos en los que hay que elegir una opción, y su mensaje de error
const OPCIONES = {
    zona: 'Elige una zona de envío.',
    pago: 'Elige una forma de pago.'
};

// "55 1234-5678" → "5512345678"
function soloDigitos(texto) {
    return texto.replace(/[\s-]/g, '');
}

function valorDe(id) {
    return document.getElementById(id).value.trim();
}

// Muestra (o borra) el mensaje junto al campo. El campo ya apunta a su
// mensaje con aria-describedby; aria-invalid avisa que tiene un error.
function marcarError(campo, idError, mensaje) {
    document.getElementById(idError).textContent = mensaje;
    if (mensaje) {
        campo.setAttribute('aria-invalid', 'true');
    } else {
        campo.removeAttribute('aria-invalid');
    }
}

function validarCampo(id) {
    const mensaje = REGLAS[id](valorDe(id));
    marcarError(document.getElementById(id), 'error-' + id, mensaje);
    return mensaje === '';
}

// Opción marcada en un grupo ("zona" o "pago"), o null si no hay
function opcionElegida(nombre) {
    return formulario.querySelector('input[name="' + nombre + '"]:checked');
}

function validarOpcion(nombre) {
    const mensaje = opcionElegida(nombre) ? '' : OPCIONES[nombre];
    formulario.querySelectorAll('input[name="' + nombre + '"]').forEach(function (opcion) {
        marcarError(opcion, 'error-' + nombre, mensaje);
    });
    return mensaje === '';
}

// Revisa todos los campos y lleva el foco al primero con error
function validarFormulario() {
    let primerError = null;
    Object.keys(REGLAS).forEach(function (id) {
        if (!validarCampo(id) && !primerError) primerError = document.getElementById(id);
    });
    Object.keys(OPCIONES).forEach(function (nombre) {
        if (!validarOpcion(nombre) && !primerError) primerError = formulario.querySelector('input[name="' + nombre + '"]');
    });

    if (primerError) primerError.focus();
    return primerError === null;
}

// Al corregir un campo que tenía error, el mensaje se actualiza al momento
formulario.addEventListener('input', function (evento) {
    ocultarResumen();
    const id = evento.target.id;
    if (REGLAS[id] && evento.target.getAttribute('aria-invalid')) validarCampo(id);
});


/* ---------- 4. Revisar pedido ---------- */

// Junta en un objeto todo lo que va en el resumen y en el mensaje de WhatsApp
function armarPedido() {
    const zona = ENVIOS[opcionElegida('zona').value];
    const subtotal = calcularSubtotal();

    return {
        folio: 'HA-' + Math.floor(1000 + Math.random() * 9000), // número inventado, ej. HA-4821
        productos: Object.keys(carrito).map(function (id) {
            const producto = buscarProducto(id);
            return {
                nombre: producto.nombre,
                presentacion: producto.presentacion,
                cantidad: carrito[id],
                subtotal: producto.precio * carrito[id]
            };
        }),
        subtotal: subtotal,
        zona: zona.nombre,
        envio: zona.costo,
        total: subtotal + zona.costo,
        pago: PAGOS[opcionElegida('pago').value],
        nombre: valorDe('nombre'),
        correo: valorDe('correo'),
        telefono: soloDigitos(valorDe('telefono')),
        direccion: valorDe('calle') + ', col. ' + valorDe('colonia') + ', ' + valorDe('ciudad') +
            ', ' + valorDe('estado') + ', C.P. ' + valorDe('cp')
    };
}

// Llena un <dl> con pares [término, valor] usando textContent
function llenarLista(id, pares) {
    const lista = document.getElementById(id);
    lista.replaceChildren();
    pares.forEach(function (par) {
        const termino = document.createElement('dt');
        termino.textContent = par[0];
        const valor = document.createElement('dd');
        valor.textContent = par[1];
        lista.append(termino, valor);
    });
}

function mostrarResumen() {
    document.getElementById('resumen-folio').textContent = 'Pedido ' + pedido.folio;

    const lista = document.getElementById('resumen-productos');
    lista.replaceChildren();
    pedido.productos.forEach(function (item) {
        const renglon = document.createElement('li');
        const nombre = document.createElement('span');
        nombre.textContent = item.nombre + ' × ' + item.cantidad;
        const precio = document.createElement('span');
        precio.textContent = formatoDinero(item.subtotal);
        renglon.append(nombre, precio);
        lista.append(renglon);
    });

    llenarLista('resumen-cuentas', [
        ['Subtotal', formatoDinero(pedido.subtotal)],
        ['Envío (' + pedido.zona + ')', formatoDinero(pedido.envio)],
        ['Total', formatoDinero(pedido.total)]
    ]);

    llenarLista('resumen-entrega', [
        ['Nombre', pedido.nombre],
        ['Correo', pedido.correo],
        ['Teléfono', pedido.telefono],
        ['Dirección', pedido.direccion],
        ['Pago', pedido.pago + ' (simulado)']
    ]);

    mensajeConfirmacion.textContent = '';
    accionesResumen.hidden = false;
    seccionResumen.hidden = false;
    document.getElementById('titulo-resumen').focus();
}

formulario.addEventListener('submit', function (evento) {
    evento.preventDefault();
    errorRevisar.textContent = '';

    // No se puede revisar un pedido sin productos
    if (Object.keys(carrito).length === 0) {
        errorRevisar.textContent = 'Tu canasta está vacía. Agrega al menos una planta antes de revisar tu pedido.';
        return;
    }

    if (!validarFormulario()) return;

    pedido = armarPedido();
    mostrarResumen();
});


/* ---------- 5. WhatsApp y confirmación ---------- */

// Texto del mensaje. En WhatsApp, *texto* se ve en negritas.
function mensajeWhatsApp() {
    const lineas = ['*Pedido ' + pedido.folio + ' · Herbario Arcano*', '', '*Productos*'];

    pedido.productos.forEach(function (item) {
        // Ej. "- Romero · 50 g (seco) × 2: $36.00 MXN"
        lineas.push('- ' + item.nombre + ' · ' + item.presentacion + ' × ' + item.cantidad + ': ' + formatoDinero(item.subtotal));
    });

    lineas.push(
        '',
        'Subtotal: ' + formatoDinero(pedido.subtotal),
        'Envío (' + pedido.zona + '): ' + formatoDinero(pedido.envio),
        '*Total: ' + formatoDinero(pedido.total) + '*',
        'Forma de pago (simulada): ' + pedido.pago,
        '',
        '*Datos de entrega*',
        'Nombre: ' + pedido.nombre,
        'Correo: ' + pedido.correo,
        'Teléfono: ' + pedido.telefono,
        'Dirección: ' + pedido.direccion
    );

    return lineas.join('\n');
}

document.getElementById('boton-whatsapp').addEventListener('click', function () {
    if (!pedido) return; // sin pedido revisado no hay nada que enviar
    // encodeURIComponent convierte espacios, acentos y saltos de línea
    // en un texto que se puede poner dentro de la dirección (URL)
    const url = 'https://wa.me/' + WHATSAPP_PAIS + pedido.telefono + '?text=' + encodeURIComponent(mensajeWhatsApp());
    window.open(url, '_blank', 'noopener');
});

document.getElementById('boton-confirmar').addEventListener('click', function () {
    if (!pedido) return; // un doble clic no confirma dos veces
    mensajeConfirmacion.textContent = '¡Gracias, ' + pedido.nombre + '! Tu pedido ' + pedido.folio +
        ' quedó confirmado. Forma de pago: ' + pedido.pago + ' (simulación académica: no se cobró nada).';
    accionesResumen.hidden = true; // el resumen se queda como comprobante
    pedido = null; // ya se confirmó: no se puede enviar ni confirmar otra vez

    formulario.reset();
    vaciar(); // canasta y localStorage en blanco; también recalcula los totales
    mensajeConfirmacion.focus();
});
