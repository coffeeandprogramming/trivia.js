import { handleJoinRoom, handleDisconnect } from './roomManager.js';
import { handleTirarDado, handleRespuesta } from './gameManager.js';

export function registerSocketEvents(io, socket) {
    socket.on('join-room', (data, callback) => handleJoinRoom(io, socket, data, callback));
    socket.on('tirar-dado', () => handleTirarDado(io, socket));
    socket.on('respuesta-pregunta', (data) => handleRespuesta(io, socket, data));
    socket.on('disconnect', () => handleDisconnect(io, socket));
}