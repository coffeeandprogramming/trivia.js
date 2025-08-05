import preguntasArray from "../../data/preguntas.json" with { type: 'json' };
export default function socketHandler(io) {


    const rooms = {} // Los objetos se pueden usar como una suerte de vector sin indice.

    io.on('connection', (socket) => {
        socket.on('join-room', (data, callback) => {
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
                    ingame: false,
                    preguntasAsignadas: {}, // Preguntas asignadas a la sala, se inicializa vacio.
                    preguntasDisponibles: [...preguntasArray], // Copia las preguntas del objeto a la sala, esto lo hago por escalabilidad y porque hay que descartar las preguntas usadas.
                    turnoActual: null
                }
            }

            // Si la sala existe, verifico si ya hay 2 jugadores
            if (rooms[data.room].players >= 2) {
                return callback({ success: false, message: 'Sala llena' })
            }


            // Si esta en juego la partida, no se puede unir.
            if (rooms[data.room].ingame) {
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

            // Avisa en la sala que se unio un usuario. envia la lista de jugadores actualizada.
            io.to(data.room).emit('user-joined', {
                jugadores: rooms[data.room].users

            })
            // Si hay 2 jugadores, inicia el juego
            if (rooms[data.room].players === 2) {
                rooms[data.room].ingame = true // Marca la sala como en juego
                // console.log('Iniciando juego en la sala:', data.room)

                // Asignar el turno al primer jugador que se unio
                rooms[data.room].turnoActual = rooms[data.room].users[0].nombre; // El primer jugador de la lista inicia el turno

                asignarPreguntas(); // Asigna preguntas a las casillas del tablero
                io.to(data.room).emit('start-game', {
                    message: 'El juego ha comenzado',
                    jugadores: rooms[data.room].users, // Enviá la lista de jugadores con sus posiciones
                    turnoActual: rooms[data.room].turnoActual // Envía el nombre del jugador en turno
                })
            }
        })
        function asignarPreguntas() {
            for (let i = 2; i <= 22; i++) {
                const sala = rooms[socket.data.room];
                if (!sala || !sala.ingame) return; // Si la sala no existe o no ta en juego, retorno.
                const randomIndex = Math.floor(Math.random() * sala.preguntasDisponibles.length);
                const pregunta = sala.preguntasDisponibles.splice(randomIndex, 1)[0]; // Asigna y elimina la pregunta del array de preguntas disponibles
                const preguntaFront = {
                    casillaID: i, // ID de la casilla
                    ID: pregunta.ID,
                    pregunta: pregunta.pregunta,
                    opciones: pregunta.opciones
                }
                sala.preguntasAsignadas[i] = pregunta.ID // Guarda la pregunta asignada a la sala
                // Envia la pregunta al cliente
                io.to(socket.data.room).emit('pregunta-asignada', preguntaFront);
            }

        }



        socket.on('tirar-dado', () => {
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
                mensajeExtra = '¡Casilla ocupada! Avanzas al primer casillero libre.';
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
        });
        socket.on('respuesta-pregunta', (data) => {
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
        });


        // Escucha el evento de desconexión del cliente
        socket.on('disconnect', () => {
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
                console.log(`Sala ${socket.data.room} eliminada por falta de jugadores.`);
            }
        })

    })
}