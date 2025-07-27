// Detectar recarga y redirigir, esto lo puse por seguridad y vi mil formas distintas de hacerlo.
const nav = performance.getEntriesByType("navigation")[0];
if (nav?.type === "reload") { // el "?" sirva para evitar errores si nav es undefined o null.
    // borra los datos, por si acaso.
    sessionStorage.clear();
    // redirige al lobby
    window.location.href = "lobby.html"; // cambia de pagina al lobby si se recarga la página.
    throw new Error("Redirigiendo por recarga"); // corta la ejecución de este script pq sino se ejecuta hasta el final y es una mala practica.
}

window.addEventListener('beforeunload', (event) => {
    event.preventDefault(); // Previene el comportamiento por defecto de la recarga o cierre de pestaña
    alert('Estás a punto de abandonar la página. ¿Estás seguro?'); // Muestra un mensaje de confirmación
})

window.addEventListener('unload', () => {
    // Borra los datos de sessionStorage al cerrar la pestaña o recargar la página
    sessionStorage.clear();
})

// Socket.io para la comunicación bidireccional
const socket = io();

// Agarro lo de sessionStorage
const nombre = sessionStorage.getItem('nombre');
const color = sessionStorage.getItem('color');
const room = sessionStorage.getItem('room');

// Variables y elementos del DOM
const listaTablero = document.getElementById('lista-tablero');
const posicionTextoJugador1 = document.getElementById('posicion-jugador1');
const posicionTextoJugador2 = document.getElementById('posicion-jugador2');
const mensajeJuego = document.getElementById('mensaje-juego');
const botonDado = document.getElementById('boton-dado');
const areaPregunta = document.getElementById('area-pregunta');
const textoPregunta = document.getElementById('texto-pregunta');
const botonesRespuesta = document.querySelectorAll('.boton-respuesta');
const botonesColor = document.querySelectorAll('.opcion-color');



// Emite el evento para unirse a la sala, le pasa en forma de objeto los datos y una funcion callback para manejar la respuesta del servidor.
socket.emit('join-room', { nombre, color, room }, (response) => {
    if (response.success) {
        console.log('Te uniste a la sala');
    }
    // añado listener a los botones de color
    else {
        console.error('Error al unirse a la sala:', response.message);
        alert(response.message);
        window.location.href = "lobby.html"; // Redirige al lobby si hay error
    }
})

//  Escucha al evento disconnect en caso de un microcorte del servidor, para evitar problemas directamente devuelve al lobby.
socket.on('disconnect', () => {
    console.log('Desconectado del servidor');
    alert('Te has desconectado del servidor. Por favor, vuelve a unirte a la sala.');
    window.location.href = "lobby.html"; // Redirige al lobby 
    throw new Error("Desconectado del servidor"); // Corta la ejecución de este script pq sino se ejecuta hasta el final y es una mala practica.
})


// Bucle para crear las 20 casillas (li) del enunciado
const totalCasillas = 20;
for (let i = 1; i <= totalCasillas; i++) {
    const casilla = document.createElement('li');
    casilla.classList.add('casilla');
    casilla.id = 'casilla-' + i;
    casilla.textContent = i;
    listaTablero.appendChild(casilla);
}

// añado listener a los botones de color
botonesColor.forEach(boton => {
    boton.addEventListener('click', () => {
        this.disabled = true; // Deshabilitar el botón una vez seleccionado
        this.style.display = 'none'; // Ocultar el botón seleccionado
        const colorSeleccionado = boton.textContent;

        // Enviar el color seleccionado al servidor
        socket.emit('seleccionar-color', { color: colorSeleccionado }); // se envia el color en forma de objeto

        // Oculta la selección de color y mostrar el tablero
        document.getElementById('seleccion-color').style.display = 'none';
        document.getElementById('tablero').style.display = 'block';

        // Actualiza el mensaje del juego
        mensajeJuego.textContent = `Has seleccionado el color ${colorSeleccionado}. ¡Ahora tira el dado!`;
    });
})


// Envía la acción de tirar el dado al servidor
botonDado.addEventListener('click', () => {
    botonDado.disabled = true;
    socket.emit('tirar-dado');
    mensajeJuego.textContent = 'Tirando dado...';
});

