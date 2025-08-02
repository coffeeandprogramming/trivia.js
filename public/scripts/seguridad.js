export function seguridad() {
    // Detectar recarga y redirigir, esto lo puse por seguridad y vi mil formas distintas de hacerlo.
    const nav = performance.getEntriesByType("navigation")[0];
    if (nav?.type === "reload") { // el "?" sirva para evitar errores si nav es undefined o null.
        // borra los datos, por si acaso.
        sessionStorage.clear(); //
        // redirige al lobby
        window.location.href = "lobby.html"; // cambia de pagina al lobby si se recarga la página.
        throw new Error("Redirigiendo por recarga"); // corta la ejecución de este script pq sino se ejecuta hasta el final y es una mala practica.
    }

    window.addEventListener('beforeunload', (event) => {
        event.preventDefault(); // Prviene el comportamiento por defecto de la recarga o cierre de pestaña
        alert('Estás a punto de abandonar la página. ¿Estás seguro?'); // Muestra un mensaje de confirmación
    })

    window.addEventListener('unload', () => {
        // Borra los datos de sessionStorage al cerrar la pestaña o recargar la página
        sessionStorage.clear(); //
    })
}