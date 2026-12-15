/* ==========================================================
   HERBARIO ARCANO · Recordar el modo claro / oscuro
   Guarda en el navegador (localStorage) el modo que eligió la
   persona y lo vuelve a poner en cada página y en cada visita.

   Se carga justo después de la casilla #tema, y no en <head>,
   para poder marcarla antes de que se pinte la página: así no
   se ve un destello del otro modo al cambiar de página.
   ========================================================== */
(function () {
    const CLAVE = 'herbario-tema'; // nombre con el que se guarda: "claro" u "oscuro"
    const casilla = document.getElementById('tema');
    const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)');

    // localStorage puede estar bloqueado (modo privado, permisos): no debe romper la página
    function leer() {
        try { return localStorage.getItem(CLAVE); } catch (error) { return null; }
    }

    function guardar(valor) {
        try { localStorage.setItem(CLAVE, valor); } catch (error) { /* no se recuerda, pero funciona */ }
    }

    // En styles.css, la casilla marcada significa "lo contrario del modo del sistema".
    // Por eso se guarda el modo real ("oscuro" o "claro") y aquí se traduce a la casilla.
    function aplicar() {
        const guardado = leer();
        if (guardado === 'oscuro' || guardado === 'claro') {
            casilla.checked = (guardado === 'oscuro') !== sistemaOscuro.matches;
        } else {
            casilla.checked = false; // sin elección guardada: se sigue al sistema
        }
    }

    aplicar();

    // Cada vez que se toca el botón ☾/☼, se guarda el modo que quedó
    casilla.addEventListener('change', function () {
        const oscuro = casilla.checked !== sistemaOscuro.matches;
        guardar(oscuro ? 'oscuro' : 'claro');
    });

    // Si el sistema cambia de modo, se mantiene el que eligió la persona
    sistemaOscuro.addEventListener('change', aplicar);

    // Al volver con el botón "Atrás", la página puede venir de la memoria
    // del navegador con el modo viejo: se vuelve a aplicar
    window.addEventListener('pageshow', aplicar);
})();
