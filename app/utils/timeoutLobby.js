export function timeoutLobby(sala, io, socket, data) {
    if (sala.timeoutLobby) clearTimeout(sala.timeoutLobby);
    sala.timeoutLobby = setTimeout(() => {
        io.in(socket.data.room).disconnectSockets();
    }, 900000); // Espera 15 minutos antes de eliminar la sala
}

export function limpiarTimeout(sala) {
    if (sala.timeoutLobby) {
        clearTimeout(sala.timeoutLobby);
        sala.timeoutLobby = null; // Limpio el timeout de lobby
    }
}

