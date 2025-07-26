import ejs from 'ejs'
import express from 'express'
import { fileURLToPath } from 'url'
import indexRouter from './routes/index.js'
import path from 'path'

// socket.io y sv http (explicado más adelante)
import { Server } from 'socket.io'
import { createServer } from 'http'

const app = express()
const port = 3000
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)



// Middleware para parsear el body de las peticiones: permite poder recibir datos en formato JSON
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

// Middleware para servir archivos estáticos: permite servir archivos estáticos como imágenes, CSS, JS, etc.
app.use(express.static(path.join(__dirname, '..', 'public')))

/*
 * Configuración de rutas: importa las rutas
 * Si querés agregar nuevas rutas, acá tenes que importarlas y configurarlas
 */
app.use('/', indexRouter)


// crear sv http (Se necesita crear manualmente el sv para usarlo con socket io)
const httpServer = createServer(app)

// Inicilización de socket.io
const io = new Server(httpServer)
const rooms = {} // Los objetos se pueden usar como una suerte de vector sin indice.

io.on('connection', (socket) => {
  console.log('Cliente conectado')
  socket.on('join-room', (data, callback) => {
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
        players: 0
      }
    }

    // Si la sala existe, verifico si ya hay 2 jugadores
    if (rooms[data.room].players >= 2) {
      return callback({ success: false, message: 'Sala llena' })
    }


    // Si la sala existe, verifico si el color ya esta ocupado
    if ((rooms[data.room].players >= 1) && (rooms[data.room].users.some(user => user.color === data.color))) {
      return callback({ success: false, message: 'Color ocupado' })
    }

    // Creo un objeto con los datos del user
    const userNuevo = {
      nombre: data.nombre,
      color: data.color
    }

    rooms[data.room].users.push(userNuevo) // agrega al user al vector de usuarios de la sala
    rooms[data.room].players += 1 // suma el contador de usuarios
    socket.join(data.room) // une al user a la sala 
    // le paso a la funcion callback un objeto de respuesta con success true 
    callback({ success: true })

    // Avisa en la sala que se unio un usuario.
    io.to(data.room).emit('user-joined', {
      nombre: data.nombre,
      color: data.color
    })
    // Si hay 2 jugadores, inicia el juego
    if (rooms[data.room].players === 2) {
      io.to(data.room).emit('start-game', {
        message: 'El juego ha comenzado',
      })
    }
  })

  // Escucha el evento de desconexión del cliente
  socket.on('disconnect', () => {
    console.log('Cliente desconectado')
    const sala = rooms[socket.data.room]

    if (!sala) return // Si la sala no existe, retorno.

    sala.users.filter(user => user.nombre !== socket.data.nombre) // Filtro dejando el usuario que no se desconecto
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


// Inicialización del servidor (si fuese con el handler (app) crearia el servidor además de escucharlo a posteriori)
httpServer.listen(port, () => {
  console.log(`Server is running on ${port}`)
})

