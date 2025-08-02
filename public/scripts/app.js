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
document.addEventListener('DOMContentLoaded', function () {

    // Socket.io para la comunicación bidireccional
    const socket = io();

    // Agarro lo de sessionStorage
    const nombre = sessionStorage.getItem('nombre');
    const color = sessionStorage.getItem('color');
    const room = sessionStorage.getItem('room');

    // Variables y elementos del DOM
    const tablero = document.getElementById('tablero');
    const listaTablero = document.getElementById('lista-tablero');
    const mensajeJuego = document.getElementById('mensaje-juego');
    const botonDado = document.getElementById('boton-dado');
    const areaPregunta = document.getElementById('area-pregunta');
    const textoPregunta = document.getElementById('texto-pregunta');
    const botonesRespuesta = document.querySelectorAll('.boton-respuesta');

    const posicionTextoJugador1 = document.getElementById('posicion-jugador1');
    const nombreJugador1 = document.getElementById('nombre-jugador1');
    const colorJugador1 = document.getElementById('color-jugador1');

    const posicionTextoJugador2 = document.getElementById('posicion-jugador2');
    const nombreJugador2 = document.getElementById('nombre-jugador2');
    const colorJugador2 = document.getElementById('color-jugador2');

    // Objeto para almacenar las referencias a las fichas (clave: nombre del jugador, valor: elemento DOM de la ficha)
    const fichasEnJuego = {}; 

    // Emite el evento para unirse a la sala, le pasa en forma de objeto los datos y una funcion callback para manejar la respuesta del servidor.
    socket.emit('join-room', { nombre, color, room }, (response) => {
        if (response.success) {
            console.log('Te uniste a la sala');
            asignarTarjetas(response);
        }
        else {
            console.error('Error al unirse a la sala:', response.message);
            alert(response.message);
            window.location.href = "lobby.html"; // Redirige al lobby si hay error
        }
    })

    socket.on('user-joined', (data) => {  // cuando se une un jugador se actualizan las tarjetas
        asignarTarjetas(data);
    });

    socket.on('start-game', (data) => {
        mensajeJuego.textContent = data.message || '¡El juego ha comenzado!';
        // Mostramos el tablero y el botón de tirar dado
        tablero.style.display = 'block';
        
        // Habilitar/deshabilitar el botón del dado según el turno inicial
        if (data.turnoActual === nombre) { 
            botonDado.disabled = false;
            mensajeJuego.textContent = '¡Es tu turno! Tira el dado.';
        } else {
            botonDado.disabled = true;
            mensajeJuego.textContent = `Es el turno de ${data.turnoActual}.`; 
        }
        botonDado.hidden = false;
        
        // Crear las fichas y colocarlas en la posición inicial
        if (data.jugadores) {
            data.jugadores.forEach(jugador => {
                // Primero creamos la ficha (solo una vez por jugador al inicio del juego)
                crearFicha(jugador.nombre, jugador.color); 
                // Luego la movemos a la posición inicial (casilla 1)
                moverFicha(jugador.nombre, 1); 
            });
        }
    });

    //  Escucha al evento disconnect en caso de un microcorte del servidor, para evitar problemas directamente devuelve al lobby.
    socket.on('disconnect', () => {
        console.log('Desconectado del servidor');
        alert('Te has desconectado del servidor. Por favor, vuelve a unirte a la sala.');
        sessionStorage.clear(); // Limpia la sesión también en caso de desconexión
        window.location.href = "lobby.html"; // Redirige al lobby
        throw new Error("Desconectado del servidor"); // Corta la ejecución de este script pq sino se ejecuta hasta el final y es una mala practica.
    })


    // Bucle para crear las 20 casillas (li) del enunciado
    const totalCasillas = 22;
    for (let i = 1; i <= totalCasillas; i++) {
        const casilla = document.createElement('li');
        casilla.classList.add('casilla');
        casilla.id = 'casilla-' + i;
        if (i === 1) {
            casilla.textContent = '🚪'; // Casilla de Salida/Entrada
        } else if (i === 22) {
            casilla.textContent = '🏆'; // Casilla de Llegada
        } else {
            casilla.textContent = i - 1;
        }
        listaTablero.appendChild(casilla);
    }

    // Escucha el evento de pregunta asignada y actualiza la casilla correspondiente
    socket.on('pregunta-asignada', (data) => {
        const casilla = document.getElementById('casilla-' + data.casillaID);
        if (!casilla) return; 
        casilla.dataset.idPregunta = data.ID; // Asigna el ID de la pregunta a la casilla
        casilla.dataset.pregunta = data.pregunta; // Asigna la pregunta a la casilla
        casilla.dataset.opciones = JSON.stringify(data.opciones); // Asigna las opciones a la casilla
    });


    function asignarTarjetas(data) {
        if (data.jugadores[0]) {
            nombreJugador1.textContent = data.jugadores[0].nombre;
            colorJugador1.style.backgroundColor = data.jugadores[0].color;
        }
        if (data.jugadores[1]) {
            nombreJugador2.textContent = data.jugadores[1].nombre;
            colorJugador2.style.backgroundColor = data.jugadores[1].color;
        }
    }

    // Envía la acción de tirar el dado al servidor
    botonDado.addEventListener('click', () => {
        botonDado.disabled = true; // Deshabilita el botón inmediatamente para evitar clics múltiples
        socket.emit('tirar-dado');
        mensajeJuego.textContent = 'Tirando dado...';
    });

    //agrego listener a los botones de respuesta
    botonesRespuesta.forEach(boton => {
        boton.addEventListener('click', () => {
            const respuestaSeleccionada = boton.textContent; // Obtiene el texto del botón presionado
            const casillaActual = document.querySelector('.casilla[data-id-pregunta]');
            if (!casillaActual) return; // Si no hay casilla actual, no hago nada
            const idPregunta = casillaActual.dataset.idPregunta; // Obtiene el ID de la pregunta de la casilla actual
            const pregunta = casillaActual.dataset.pregunta; // Obtiene la pregunta de la casilla actual
            const opciones = JSON.parse(casillaActual.dataset.opciones); // Obtiene las opciones de la casilla actual
            // Envía la respuesta al servidor
            socket.emit('respuesta-pregunta', {
                respuesta: respuestaSeleccionada,
                idPregunta: idPregunta,
                pregunta: pregunta,
                opciones: opciones,
                jugador: nombre // Envía el nombre del jugador que respondió
            });
            // Limpia el área de preguntas
            areaPregunta.style.display = 'none';
        })
    });
    // Escucha el evento de tirar el dado y actualiza el mensaje del juego
    socket.on('dado-tirado', (data) => {
        mensajeJuego.textContent = `${data.jugador} tiró el dado y sacó ${data.res}`;
        
        // Llama a moverFicha con la nueva posición
        moverFicha(data.jugador, data.nuevaPos);

        // Actualiza el mensaje del turno
        if (data.turnoActual === nombre) { 
            mensajeJuego.textContent += ' ¡Es tu turno! Tira el dado.';
            botonDado.disabled = false; // Habilita el botón si es tu turno
        } else {
            mensajeJuego.textContent += ` Es el turno de ${data.turnoActual}.`; 
            botonDado.disabled = true; // Deshabilita el botón si no es tu turno
        }
    });

    socket.on('respuesta-pregunta', (data) => {
        // Limpia el área de preguntas
        areaPregunta.style.display = 'none';
        // si la respuesta es correcta, muevo la ficha del jugador
        if (data.mensaje=== 'Respuesta correcta') {
            mensajeJuego.textContent = `${data.jugador} respondió correctamente. ¡Sigue avanzando!`;
            moverFicha(data.jugador, data.nuevaPos);
        }
        else {
            mensajeJuego.textContent = `${data.jugador} respondió incorrectamente. ¡Se queda en su lugar!`;
        }
    });

    // FUNCIÓN: Para crear la ficha por primera vez
    function crearFicha(jugadorNombre, colorFicha) {
        const ficha = document.createElement('span');
        ficha.className = 'ficha-jugador';
        ficha.style.backgroundColor = colorFicha;
        ficha.dataset.jugador = jugadorNombre; // Para identificar la ficha

        // Asigna las clases de jugador para el estilo
        if (jugadorNombre === nombreJugador1.textContent) {
            ficha.classList.add('jugador1');
        } else if (jugadorNombre === nombreJugador2.textContent) {
            ficha.classList.add('jugador2');
        }
        
        // Guarda la referencia a la ficha para poder moverla en el futuro
        fichasEnJuego[jugadorNombre] = ficha;
    }

    // FUNCIÓN: Se encarga únicamente de mover una ficha existente
    function moverFicha(jugadorNombre, nuevaPos) {
        const ficha = fichasEnJuego[jugadorNombre]; // Obtenemos la ficha del jugador desde nuestro almacén
        if (!ficha) {
            console.error(`Error: No se encontró la ficha para el jugador ${jugadorNombre}. Asegúrate de que se haya creado primero.`);
            return; 
        }

        // Obtiene la casilla de destino
        const casillaNueva = document.getElementById('casilla-' + nuevaPos);
        if (casillaNueva) {
            // appendChild automáticamente mueve el elemento si ya está en otro padre
            casillaNueva.appendChild(ficha);

            // Actualiza la posición de texto en las tarjetas de jugadores
            if (jugadorNombre === nombreJugador1.textContent) {
                posicionTextoJugador1.innerText = nuevaPos;
            } else if (jugadorNombre === nombreJugador2.textContent) {
                posicionTextoJugador2.innerText = nuevaPos;
            }
        }
    }   
})// llave del DOMContentLoaded