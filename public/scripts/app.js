// socket.io para la comunicación en tiempo real
const socket = io();

// Agarro lo de sessionStorage
const nombre = sessionStorage.getItem('nombre');
const color = sessionStorage.getItem('color');
const room = sessionStorage.getItem('room');

//console.log('Conectando al servidor con los datos:', { nombre, color, room });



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



socket.emit('join-room', { nombre, color, room }, (response) => {
    if (response.success) {
        console.log('Te uniste a la sala:', response.room);
    }
    // añado listener a los botones de color
    else {
        console.error('Error al unirse a la sala:', response.message);
        alert(response.message);
        window.location.href = "lobby.html"; // Redirige al lobby si hay error
    }
})
socket.on('disconnect', () => {
    console.log('Desconectado del servidor');
    alert('Te has desconectado del servidor. Por favor, vuelve a unirte a la sala.');
    window.location.href = "lobby.html"; // Redirige al lobby si se desconecta 
})


 botonesColor.forEach(boton => {
        boton.addEventListener('click', function(){
            this.disabled = true; // Deshabilitar el botón una vez seleccionado
            this.style.display = 'none'; // Ocultar el botón seleccionado
            const colorSeleccionado = boton.textContent;
            
            // Enviar el color seleccionado al servidor
            //socket.emit('seleccionar-color', { color: colorSeleccionado }); // se envia el color en forma de objeto
          
            // Oculta la selección de color y mostrar el tablero
            document.getElementById('seleccion-color').style.display = 'none';
            document.getElementById('tablero').style.display = 'block'; 
            botonDado.hidden = false; // Mostrar el botón de tirar dado, no usamos style display para no interferir en el css  
            
            // Actualiza el mensaje del juego
            mensajeJuego.textContent = `Has seleccionado el color ${colorSeleccionado}. ¡Ahora tira el dado!`;
        });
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

