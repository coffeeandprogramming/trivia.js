import { rooms } from './roomManager.js';
import preguntasArray from '../../data/preguntas.json' with { type: 'json' };
import { timeoutLobby } from '../utils/timeoutLobby.js';

export function handleTirarDado(io, socket) {
    const sala = rooms[socket.data.room];
    if (!sala) return;
    if (!sala.ingame) return; // Si no ta en juego, no tiro el dado (Por seguridad).


    // Si el nombre del jugador que emite el evento no es el mismo que el jugador del turno actual, ignorar la solicitud.
    if (sala.turnoActual !== socket.data.nombre) {
        console.log(`${socket.data.nombre} intentó tirar el dado fuera de su turno.`);
        return;
    }

    // Busca el usuario que tiró el dado
    const user = sala.users.find(u => u.nombre === socket.data.nombre);
    if (!user) return;

    if (user.posPendiente !== undefined) {
        console.log(`${user.nombre} intentó tirar el dado sin responder aún.`);
        return;
    }

    // Busca al jugador oponente para validar su posición
    const oponente = sala.users.find(u => u.nombre !== socket.data.nombre);
    if (!oponente) return; // Esto no debería pasar en un juego de 2, pero es una buena práctica.


    const resultado = Math.ceil(Math.random() * 6);
    user.posPendiente = user.pos + resultado;
    let mensajeExtra = null;

    // Si la nueva posición es la misma que la del oponente, avanza un casillero más.
    if (user.posPendiente === oponente.pos) {
        user.posPendiente++;
        mensajeExtra = '¡Casilla ocupada! Avanzas al primer casillero libre si respondes correctamente.';
    }

    if (user.posPendiente > 22) user.posPendiente = 22;


    io.to(socket.data.room).emit('dado-tirado', {
        jugador: user.nombre,
        color: user.color,
        viejaPos: user.pos,
        nuevaPos: user.posPendiente,
        res: resultado,
        mensaje: mensajeExtra, // Mensaje adicional si la casilla estaba ocupada
        turnoActual: sala.turnoActual // Envía el nombre del siguiente jugador en turno
    });
}

export function handleRespuesta(io, socket, data) {
    const sala = rooms[socket.data.room];
    const user = sala.users.find(u => u.nombre === socket.data.nombre);
    const preguntaIDEsperada = sala.preguntasAsignadas[user.posPendiente];
    // Validaciones iniciales
    if (!sala || !sala.ingame) return; // Si la sala no existe o no está en juego, o ya terminó, retorno.
    if (sala.turnoActual !== socket.data.nombre) return; // Si no es el turno del jugador que respondió, retorno.
    // Validar que esté respondiendo la pregunta de la casilla correcta
    console.log(preguntaIDEsperada, data.ID)
    if (!preguntaIDEsperada || preguntaIDEsperada != data.ID) {
        console.log(`${user.nombre} intentó responder una pregunta incorrecta o de una casilla distinta.`);
        return;
    }

    console.log('Respuesta recibida:', data.ID, data.opcion);
    const pregunta = preguntasArray.find(p => p.ID == data.ID);
    console.log('Pregunta recibida:', pregunta);


    if (!pregunta) {
        console.error('Error: Pregunta no encontrada con ID:', data.ID);
        return;
    }

    if (data.opcion == pregunta.respuestaCorrecta) {
        //  El jugador respondió correctamente 
        // Comprueba si el jugador gano
        if (user.posPendiente === 22) {
            sala.ingame = 'partida finalizada'; // Marca la sala como finalizada
            io.to(socket.data.room).emit('juego-terminado', {
                mensaje: `¡${user.nombre} ha ganado el juego!`,
                ganador: user.nombre,
                color: user.color
            });
            timeoutLobby(sala, io, socket, data); // Inicia el timeout para eliminar la sala si no hay jugadores
            return; // detenemos la ejecución
        }
        //Si el juego no termino, notificar a los clientes sobre la respuesta y el movimiento
        io.to(socket.data.room).emit('respuesta-comprobacion', {
            mensaje: '¡Respuesta correcta! Avanzas.',
            correcta: true,
            jugador: user.nombre,
            color: user.color,
            viejaPos: user.pos,
            nuevaPos: user.posPendiente
        });
        // Mover la ficha del jugador a la posición pendiente en el server (actualizar su posición REAL)
        user.pos = user.posPendiente;

    } else {
        // El jugador respondió incorrectamente 
        // Notificar a los clientes que la respuesta fue incorrecta
        io.to(socket.data.room).emit('respuesta-comprobacion', {
            mensaje: 'Respuesta incorrecta. Pierdes el turno.',
            correcta: false,
            jugador: user.nombre,
            color: user.color,
            viejaPos: user.pos, // La ficha permanece en su posición actual
            nuevaPos: user.posPendiente // La ficha no se mueve, pero se mantiene la posición pendiente para quitar el marcado.
        });
    }
    // limpiamos posPendiente
    delete user.posPendiente;
    // Pasar el turno al siguiente jugador 
    let jugadorProximo = null;
    const indiceActual = sala.users.findIndex(u => u.nombre === socket.data.nombre);
    if (indiceActual !== -1) {
        jugadorProximo = sala.users[(indiceActual + 1) % sala.users.length].nombre;
    }
    sala.turnoActual = jugadorProximo;
    io.to(socket.data.room).emit('turno-cambiado', { turnoActual: sala.turnoActual });
}