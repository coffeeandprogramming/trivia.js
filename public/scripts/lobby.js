document.addEventListener('DOMContentLoaded', () => {
    // Referencias a los elementos del DOM
    const form = document.getElementById('data-form'); 
    const nombreInput = document.getElementById('nombre');
    const colorSelect = document.getElementById('color');
    const codigoSalaInput = document.getElementById('codigoSala');
    const mensajeError = document.getElementById('mensajeError');

    // Manejador del evento de envío del formulario
    form.addEventListener('submit', (e) => {
        // Evita el comportamiento por defecto de recargar la página
        e.preventDefault();

        const nombre = nombreInput.value.trim();// trim elimina espacios al inicio y al final del string
        const color = colorSelect.value;
        const codigoSala = codigoSalaInput.value.trim();

        // Validaciones
        if (!nombre) {
            mensajeError.textContent = 'Por favor, ingrese su nombre.';
            return;
        }
        if (!codigoSala) {
            mensajeError.textContent = 'Por favor, ingrese o cree un código de sala.';
            return;
        }

        // Guardar datos en sessionStorage y redirigir
        sessionStorage.setItem('nombre', nombre);
        sessionStorage.setItem('color', color);
        sessionStorage.setItem('room', codigoSala);
        window.location.href = 'board.html';
    });
});