// Este archivo maneja la asignación de preguntas a las casillas del tablero.
export function asignarPreguntas(io, sala, roomId) {
    for (let i = 2; i <= 22; i++) {
        const randomIndex = Math.floor(Math.random() * sala.preguntasDisponibles.length);
        const pregunta = sala.preguntasDisponibles.splice(randomIndex, 1)[0];

        sala.preguntasAsignadas[i] = pregunta.ID;

        const preguntaFront = {
            casillaID: i,
            ID: pregunta.ID,
            pregunta: pregunta.pregunta,
            opciones: pregunta.opciones
        };

        io.to(roomId).emit('pregunta-asignada', preguntaFront);
    }
}
