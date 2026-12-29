/* ==========================================================
   HERBARIO ARCANO · Productos de la tienda
   Datos de las plantas que se pueden agregar a la canasta y
   de las zonas de envío y formas de pago. Los precios son demostrativos, en
   pesos mexicanos (MXN). Lo usan carrito.js y checkout.js,
   por eso se carga antes que ellos en todas las páginas.
     id          → el mismo que el data-producto del botón
                   "Agregar a mi canasta" en plantas.html
     presentacion → cuánto trae cada pieza (ej. "50 g (seco)")
     imagen      → nombre del archivo dentro de img/
     advertencia → texto que se pregunta con confirm() antes
                   de agregar, o null si no hace falta
   Para cambiar un precio o una presentación, cámbialo solo aquí:
   la ficha de plantas.html, la canasta y el mensaje de WhatsApp
   lo toman de esta lista.
   ========================================================== */

const PRODUCTOS = [
    {
        id: 'romero',
        nombre: 'Romero',
        cientifico: 'Salvia rosmarinus',
        precio: 18,
        presentacion: '50 g (seco)',
        imagen: 'romero.jpg',
        advertencia: null
    },
    {
        id: 'ruda',
        nombre: 'Ruda',
        cientifico: 'Ruta graveolens',
        precio: 22,
        presentacion: '50 g (seca)',
        imagen: 'ruda.jpg',
        advertencia: 'La ruda es tóxica si se ingiere y su savia con sol puede quemar la piel. Es solo para uso ritual externo. ¿Deseas agregarla?'
    },
    {
        id: 'salvia-blanca',
        nombre: 'Salvia blanca cultivada',
        cientifico: 'Salvia apiana',
        precio: 65,
        presentacion: '1 atado (10 cm)',
        imagen: 'salvia-blanca.jpg',
        advertencia: null
    },
    {
        id: 'pirul',
        nombre: 'Pirul',
        cientifico: 'Schinus molle',
        precio: 25,
        presentacion: '1 manojo (~100–150 g)',
        imagen: 'pirul.jpg',
        advertencia: null
    },
    {
        id: 'lavanda',
        nombre: 'Lavanda',
        cientifico: 'Lavandula angustifolia',
        precio: 55,
        presentacion: '50 g (flor seca)',
        imagen: 'lavanda.jpg',
        advertencia: null
    },
    {
        id: 'manzanilla',
        nombre: 'Manzanilla',
        cientifico: 'Matricaria chamomilla',
        precio: 35,
        presentacion: '50 g (flor seca)',
        imagen: 'manzanilla.jpg',
        advertencia: null
    }
];

// Zonas de envío: la clave es el value de cada opción del formulario en canasta.html
const ENVIOS = {
    local: { nombre: 'Entrega local', costo: 60 },
    nacional: { nombre: 'Envío nacional', costo: 120 }
};

// Formas de pago simuladas: la clave es el value de cada opción en canasta.html
const PAGOS = {
    spei: 'Transferencia SPEI',
    mercadopago: 'Mercado Pago',
    clip: 'Clip'
};
