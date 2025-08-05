import preguntasArray from '../../data/preguntas.json' with { type: 'json' };
import { asignarPreguntas } from './preguntaManager.js';
import { timeoutLobby } from '../utils/timeoutLobby.js';
import { limpiarTimeout } from '../utils/timeoutLobby.js';

const rooms = {};

export function handleJoinRoom(io, socket, data, callback) {
    socket.data.ok = false // Inicializo el socket.data.ok en false para asegurarme de que cumpla todo para unirse a la sala o crearla.
    // Verifico si los datos son validos
    if (!data.nombre || !data.color || !data.room) {

        return callback({ success: false, message: 'Faltan datos' })
    }

    // Guarda los datos del usuario en el socket para uso posterior
    socket.data.nombre = data.nombre
    socket.data.color = data.color
    socket.data.room = data.room


    // Verifico si existe la sala
    if (!rooms[data.room]) {
        // Si no existe la creo con un vector de usuarios y un contador de jugadores.
        rooms[data.room] = {
            users: [],
            players: 0,
            timeoutLobby: null, // Timeout para lobby, se inicializa en null.
            ingame: 'Esperando',
            preguntasAsignadas: {}, // Preguntas asignadas a la sala, se inicializa vacio.
            preguntasDisponibles: [...preguntasArray], // Copia las preguntas del objeto a la sala, esto lo hago por escalabilidad y porque hay que descartar las preguntas usadas.
            turnoActual: null
        }
    }

    // Si la sala existe, verifico si ya hay 2 jugadores
    if (rooms[data.room].players >= 2) {
        return callback({ success: false, message: 'Sala llena' })
    }


    // Si esta en juego o terminada la partida, no se puede unir.
    if (rooms[data.room].ingame !== 'Esperando') {
        return callback({ success: false, message: rooms[data.room].ingame })
    }


    if (rooms[data.room].users.some(user => user.nombre === data.nombre)) {
        // Si el nombre del usuario ya existe en la sala, no se puede unir.
        return callback({ success: false, message: 'Nombre de usuario ocupado' })
    }

    // Si la sala existe, verifico si el color ya esta ocupado
    if ((rooms[data.room].players >= 1) && (rooms[data.room].users.some(user => user.color === data.color))) {
        return callback({ success: false, message: 'Color ocupado' })
    }

    console.log('Cliente conectado:', data.nombre, 'Color:', data.color, 'Sala:', data.room)
    // Creo un objeto con los datos del user
    const userNuevo = {
        nombre: data.nombre,
        color: data.color,
        pos: 1,
        posPendiente: undefined // Posicion pendiente de asignar
    }

    rooms[data.room].users.push(userNuevo) // agrega al user al vector de usuarios de la sala
    rooms[data.room].players += 1 // suma el contador de usuarios
    socket.join(data.room) // une al user a la sala 
    // le paso a la funcion callback un objeto de respuesta con success true 
    callback({ success: true, jugadores: rooms[data.room].users }) // Devuelve la lista actualizada de jugadores
    socket.data.ok = true // Si todo sale bien, seteo el ok en true para comprobaciones posteriores.

    // Pongo timeout de la sala para evitar una sala abierta por mucho tiempo sin actividad.
    if (rooms[data.room].players === 1) {
        timeoutLobby(rooms[data.room], io, socket, data); // Inicia el timeout para eliminar la sala si no hay jugadores
    }

    // Avisa en la sala que se unio un usuario. envia la lista de jugadores actualizada.
    io.to(data.room).emit('user-joined', {
        jugadores: rooms[data.room].users

    })
    // Si hay 2 jugadores, inicia el juego
    if (rooms[data.room].players === 2) {
        // Limpio el timeout de lobby
        limpiarTimeout(rooms[data.room]); // Limpio el timeout de lobby
        rooms[data.room].ingame = 'En juego' // Marca la sala como en juego
        // console.log('Iniciando juego en la sala:', data.room)

        // Asignar el turno al primer jugador que se unio
        rooms[data.room].turnoActual = rooms[data.room].users[0].nombre; // El primer jugador de la lista inicia el turno

        asignarPreguntas(io, rooms[data.room], data.room); // Asigna preguntas a las casillas del tablero
        io.to(data.room).emit('start-game', {
            message: 'El juego ha comenzado',
            jugadores: rooms[data.room].users, // Enviá la lista de jugadores con sus posiciones
            turnoActual: rooms[data.room].turnoActual // Envía el nombre del jugador en turno
        })
    }
}


export function handleDisconnect(io, socket) {
    console.log('Cliente desconectado')
    const sala = rooms[socket.data.room];

    if (!sala) return // Si la sala no existe, retorno.
    // Si el socket.data.ok no es true, significa que no se unio a la sala, por lo que no hago nada.
    if (!socket.data.ok) return
    // Si el socket.data.ok es true, significa que se unio a la sala, por lo que lo elimino del vector de usuarios de la sala.
    sala.users = sala.users.filter(user => user.nombre !== socket.data.nombre) // Filtro dejando el usuario que no se desconecto
    sala.players -= 1 // Bajo el contador de usuarios

    if (sala.users.length === 1) {
        if (sala.ingame !== 'partida finalizada') { // verifica si la partida estaba en juego y no había terminado
            // Si queda un solo jugador, se le da por ganada la partida.
            const ganador = sala.users[0];
            sala.ingame = 'partida finalizada'; // Marca la sala como finalizada
            io.to(socket.data.room).emit('juego-terminado', {
                mensaje: `¡${ganador.nombre} ha ganado el juego por abandono!`,
                ganador: ganador.nombre,
                color: ganador.color
            });
            timeoutLobby(sala, io, socket, { room: socket.data.room });
        }

    }
    // Avisa en la sala que se desconecto un jugador.
    io.to(socket.data.room).emit('user-left', {
        nombre: socket.data.nombre,
        color: socket.data.color
    })
    // Si la sala queda sin jugadores, la elimino.
    if (sala.players === 0) {
        delete rooms[socket.data.room];
        console.log(`Sala ${socket.data.room} eliminada.`);
    }

}

export { rooms };