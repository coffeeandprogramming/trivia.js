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
                    preguntasDisponibles: [...preguntasArray] // Copia las preguntas del objeto a la sala esto lo hago por escalabilidad y porque hay que descartar las preguntas usadas.
                }
            }

            // Si la sala existe, verifico si ya hay 2 jugadores
            if (rooms[data.room].players >= 2) {
                return callback({ success: false, message: 'Sala llena' })
            }


            // Si esta en juego la partida, no se puede unir.
            if (rooms[data.room].ingame) {
                return callback({ success: false, message: 'Partida en juego' })
            }

            // Si la sala existe, verifico si el color ya esta ocupado
            if ((rooms[data.room].players >= 1) && (rooms[data.room].users.some(user => user.color === data.color))) {
                return callback({ success: false, message: 'Color ocupado' })
            }

            console.log('Cliente conectado:', data.nombre, 'Color:', data.color, 'Sala:', data.room)
            // Creo un objeto con los datos del user
            const userNuevo = {
                nombre: data.nombre,
                color: data.color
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

                asignarPreguntas(); // Asigna preguntas a las casillas del tablero
                io.to(data.room).emit('start-game', {
                    message: 'El juego ha comenzado',
                    jugadores: rooms[data.room].users // Enviá la lista de jugadores con sus posiciones
                })
            }
        })
        function asignarPreguntas() {
            for (let i = 1; i <= 20; i++) {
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
                // Envia la pregunta al cliente
                io.to(socket.data.room).emit('pregunta-asignada', preguntaFront);
            }

        }



        socket.on('tirar-dado', () => {
            const sala = rooms[socket.data.room];
            if (!sala) return;
            if (!sala.ingame) return; // Si no ta en juego, no tiro el dado (Por seguridad).
            // Buscá el usuario que tiró el dado
            const user = sala.users.find(u => u.nombre === socket.data.nombre);
            if (!user) return;

            // Si no tiene posición, inicializala en 1
            if (typeof user.pos !== 'number') user.pos = 1;

            const viejaPos = user.pos;
            const resultado = Math.ceil(Math.random() * 6);
            let nuevaPos = viejaPos + resultado;
            if (nuevaPos > 22) nuevaPos = 22;

            user.pos = nuevaPos;

            io.to(socket.data.room).emit('dado-tirado', {
                jugador: user.nombre,
                color: user.color,
                viejaPos,
                nuevaPos,
                res: resultado
            });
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

            // Si no quedan usuarios en la sala, la elimino
            if (sala.players === 0) {
                delete rooms[socket.data.room]
                return
            }

            // Avisa en la sala que se desconecto un jugador.
            io.to(socket.data.room).emit('user-left', {
                nombre: socket.data.nombre,
                color: socket.data.color
            })
        })

    })
}
