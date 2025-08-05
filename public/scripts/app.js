import { seguridad } from "./seguridad.js";
seguridad(); // Llama a la función de seguridad al cargar el script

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

    const modalCuentaRegresiva = document.getElementById('modal-cuenta-regresiva');
    const numeroCuentaRegresiva = document.getElementById('numero-cuenta-regresiva');

    const posicionTextoJugador1 = document.getElementById('posicion-jugador1');
    const nombreJugador1 = document.getElementById('nombre-jugador1');
    const colorJugador1 = document.getElementById('color-jugador1');

    const posicionTextoJugador2 = document.getElementById('posicion-jugador2');
    const nombreJugador2 = document.getElementById('nombre-jugador2');
    const colorJugador2 = document.getElementById('color-jugador2');

    const modalJuegoTerminado = document.getElementById('modal-juego-terminado');
    const tituloGanador = document.getElementById('titulo-ganador');
    const mensajeFinal = document.getElementById('mensaje-final');
    const botonVolverLobby = document.getElementById('boton-volver-lobby');

    // Función para manejar el contador antes del inicio del juego
    function iniciarCuentaRegresiva(data) {
        modalCuentaRegresiva.style.display = 'flex';
        let count = 3;
        numeroCuentaRegresiva.textContent = count;

        const intervaloCuentaRegresiva = setInterval(() => {
            count--;
            numeroCuentaRegresiva.textContent = count;
            if (count === 0) {
                clearInterval(intervaloCuentaRegresiva);
                modalCuentaRegresiva.style.display = 'none';
                iniciarJuego(data);
            }
        }, 1000);
    }
    
    function iniciarJuego(data) {
        console.log('data recibida en start-game:', data);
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
        botonDado.hidden = false;// sea una u otra, el boton de dado se muestra siempre que se inicie el juego.

        // Crear las fichas en la posición inicial
        if (data.jugadores) {
            data.jugadores.forEach(jugador => {
                moverFicha(jugador.nombre, jugador.color, 1, 1);
            });
        }
    }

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

    // Emite el evento para unirse a la sala, le pasa en forma de objeto los datos y una funcion callback para manejar la respuesta del servidor.
    socket.emit('join-room', { nombre, color, room }, (response) => {
        if (response.success) {
            console.log('Te uniste a la sala');
            asignarTarjetas(response);
        }
        else {
            console.error('Error al unirse a la sala:', response.message);
            alert(response.message);
            window.location.href = "/"; // Redirige al lobby si hay error
        }
    })

    socket.on('user-joined', (data) => {  // cuando se une un jugador se actualizan las tarjetas
        asignarTarjetas(data);
    });

    socket.on('start-game', (data) => {
        iniciarCuentaRegresiva(data); // Llama a la función de contador
    });

    function moverFicha(jugador, color, viejaPos, nuevaPos) {
        // Quitar la ficha de la casilla anterior
        const casillaVieja = document.getElementById('casilla-' + viejaPos);
        if (casillaVieja) {
            // Elimina solo la ficha del jugador (si hay varias)
            const fichas = casillaVieja.querySelectorAll('.ficha-jugador');
            fichas.forEach(ficha => {
                if (ficha.dataset.jugador === jugador) ficha.remove();
            });
        }

        // Agregar la ficha en la nueva casilla
        const casillaNueva = document.getElementById('casilla-' + nuevaPos);
        if (casillaNueva) {
            const ficha = document.createElement('span');
            ficha.className = 'ficha-jugador';
            ficha.style.backgroundColor = color;
            ficha.dataset.jugador = jugador; // Para identificar la ficha
            if (jugador === nombreJugador1.textContent) {
                ficha.classList.add('jugador1');
                posicionTextoJugador1.innerText = nuevaPos;
            } else if (jugador === nombreJugador2.textContent) {
                ficha.classList.add('jugador2');
                posicionTextoJugador2.innerText = nuevaPos;
            }
            casillaNueva.appendChild(ficha);
        }
    }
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


    function moverFicha(jugador, color, viejaPos, nuevaPos) {
        // Quitar la ficha de la casilla anterior
        const casillaVieja = document.getElementById('casilla-' + viejaPos);
        if (casillaVieja) {
            // Elimina solo la ficha del jugador (si hay varias)
            const fichas = casillaVieja.querySelectorAll('.ficha-jugador');
            fichas.forEach(ficha => {
                if (ficha.dataset.jugador === jugador) ficha.remove();
            });
        }

        // Agregar la ficha en la nueva casilla
        const casillaNueva = document.getElementById('casilla-' + nuevaPos);
        if (casillaNueva) {
            const ficha = document.createElement('span');
            ficha.className = 'ficha-jugador';
            ficha.style.backgroundColor = color;
            ficha.dataset.jugador = jugador; // Para identificar la ficha
            if (jugador === nombreJugador1.textContent) {
                ficha.classList.add('jugador1');
                posicionTextoJugador1.innerText = nuevaPos;
            } else if (jugador === nombreJugador2.textContent) {
                ficha.classList.add('jugador2');
                posicionTextoJugador2.innerText = nuevaPos;
            }
            casillaNueva.appendChild(ficha);
        }
    }

    function marcarCasilla(color, nuevaPos, marcar) {
        const casilla = document.getElementById('casilla-' + nuevaPos);
        if (marcar) {
            casilla.style.backgroundColor = color; // Marca la casilla con el color del jugador
        }
        else {
            casilla.style.backgroundColor = ''; // Limpia el color de la casilla
        }
    }
    function mostrarAviso(texto, duracion = 3000) {
        const aviso = document.getElementById('aviso-responder');
        aviso.textContent = texto;

        // Mostrar el aviso: opacidad 1 y sin desplazamiento
        aviso.style.opacity = 1;
        aviso.style.transform = "translateY(0)";

        // Después de X milisegundos, ocultarlo con fade out y desplazamiento hacia abajo
        setTimeout(() => {
            aviso.style.opacity = 0;
            aviso.style.transform = "translateY(10px)";
        }, duracion);
    }

    function mostrarPregunta(pregunta, opciones, casilla) {
        textoPregunta.textContent = pregunta; // Muestra la pregunta en el área de preguntas
        areaPregunta.style.display = 'block'; // Muestra el área de preguntas
        botonesRespuesta.forEach((boton, index) => {
            boton.textContent = opciones[index]; // Asigna las opciones a los botones
            boton.onclick = () => {
                socket.emit('respuesta-pregunta', ({ ID: casilla.dataset.idPregunta, opcion: opciones[index] }));
                areaPregunta.style.display = 'none'; // Oculta el área de preguntas después de responder
            };
        });
    }

     function volverAlLobby() {
        sessionStorage.clear(); // Limpia la sesión 
        window.location.href = "/"; // te devuelve al lobby
    }

    

    //  Escucha al evento disconnect en caso de un microcorte del servidor, para evitar problemas directamente devuelve al lobby.
    socket.on('disconnect', () => {
        console.log('Desconectado del servidor');
        alert('Te has desconectado del servidor. Por favor, vuelve a unirte a la sala.');
        sessionStorage.clear(); // Limpia la sesión también en caso de desconexión
        window.location.href = "lobby.html"; // Redirige al lobby
        throw new Error("Desconectado del servidor"); // Corta la ejecución de este script pq sino se ejecuta hasta el final.
    })


    // Bucle para crear las 22 casillas (li) del enunciado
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
        if (!casilla) return; // Si la casilla no existe, no hago nada. No deberia no existir pero por si acaso lo agrego.
        casilla.dataset.idPregunta = data.ID; // Asigna el ID de la pregunta a la casilla
        casilla.dataset.pregunta = data.pregunta; // Asigna la pregunta a la casilla
        casilla.dataset.opciones = JSON.stringify(data.opciones); // Asigna las opciones a la casilla, lo parsea a json string porque no se puede asignar un array directamente a un atributo de un elemento HTML.
    });

    // Escucha el evento de tirar el dado y actualiza el mensaje del juego
    socket.on('dado-tirado', (data) => {
        const casilla = document.getElementById('casilla-' + data.nuevaPos);
        let mensajeDado = `${data.jugador} ha sacado un ${data.res}.`;

        // Si hay un mensaje adicional del servidor (casilla ocupada), lo agrega.
        if (data.mensaje) {
            mensajeDado += ` ${data.mensaje}`;
        }

        mensajeJuego.textContent = mensajeDado; // Actualiza el mensaje del juego
        marcarCasilla(data.color, data.nuevaPos, true); // Marca la casilla con el color del jugador
        mostrarPregunta(casilla.dataset.pregunta, JSON.parse(casilla.dataset.opciones), casilla); // Muestra la pregunta y las opciones
        mostrarAviso("¡Responde la pregunta para continuar!");
    });

    socket.on('turno-cambiado', (data) => {
        if (data.turnoActual === nombre) {
            mensajeJuego.textContent = '¡Es tu turno! Tira el dado.';
            botonDado.disabled = false;
        } else {
            mensajeJuego.textContent += ` Es el turno de ${data.turnoActual}.`;
            botonDado.disabled = true;
        }
    });

    socket.on('respuesta-comprobacion', (data) => {
        if (areaPregunta.style.display === 'block') areaPregunta.style.display = 'none';
        marcarCasilla(data.color, data.nuevaPos, false); // Marca la nueva casilla con el color del jugador
        if (data.correcta) {
            mensajeJuego.textContent = data.mensaje; // Muestra el mensaje de respuesta correcta
            // Mueve la ficha del jugador si la respuesta es correcta
            moverFicha(data.jugador, data.color, data.viejaPos, data.nuevaPos);
        } else {
            mensajeJuego.textContent = data.mensaje; // Muestra el mensaje de respuesta incorrecta
        }
    });

    socket.on('juego-terminado', (data) => {
        botonDado.disabled = true;
        if (areaPregunta.style.display === 'block') {
            areaPregunta.style.display = 'none';
        }

        tituloGanador.textContent = `¡${data.ganador} ha ganado!`;
        mensajeFinal.textContent = data.mensaje;
        tituloGanador.style.color = data.color;
        modalJuegoTerminado.style.display = 'flex';

        botonVolverLobby.textContent = 'Volver al Lobby';
        botonVolverLobby.disabled = false;
        botonVolverLobby.addEventListener('click', volverAlLobby);

        // Inicia el temporizador de 20 segundos para la redirección
        timer = setTimeout(() => {
            volverAlLobby();
        }, 20000);
    });

})// llave del DOMContentLoaded