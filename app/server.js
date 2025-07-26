import socketHandler from './sockets/socketHandler.js'
import app from './app.js'

// socket.io y sv http (explicado más adelante)
import { Server } from 'socket.io'
import { createServer } from 'http'

// puerto
const port = 3000


// crear sv http (Se necesita crear manualmente el sv para usarlo con socket io)
const httpServer = createServer(app)

// inicilización de socket.io
const io = new Server(httpServer)
socketHandler(io) // Llama al handler de sockets, le pasa el servidor http para que pueda usarlo.

// inicialización del servidor (si fuese con el handler (app) crearia el servidor además de escucharlo a posteriori)
httpServer.listen(port, () => {
  console.log(`Server is running on ${port}`)
})

