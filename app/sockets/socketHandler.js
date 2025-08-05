import { registerSocketEvents } from './events.js';

export default function socketHandler(io) {
    io.on('connection', (socket) => {
        registerSocketEvents(io, socket);
    });
}