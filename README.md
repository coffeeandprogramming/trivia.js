# Trivia.js - Proyecto Final (Grupo 03)

## Descripción
Trivia.js es un juego de preguntas y respuestas desarrollado como proyecto final por mi persona y un compañero para el seminario de lenguajes opción JavaScript en 2025. Este proyecto utiliza tecnologías modernas como Node.js, Express y Socket.IO para ofrecer una experiencia interactiva y en tiempo real.

## Características principales
- **Juego en tiempo real:** Los jugadores pueden unirse a salas y competir entre ellos.
- **Gestión de salas:** Creación y administración de salas de juego.
- **Interfaz interactiva:** Diseñada para ser intuitiva y atractiva.
- **Preguntas dinámicas:** Las preguntas se cargan desde un archivo JSON.

## Tecnologías utilizadas
- **Node.js**: Entorno de ejecución para JavaScript.
- **Express**: Framework para la creación de servidores web.
- **Socket.IO**: Comunicación en tiempo real entre cliente y servidor.
- **EJS**: Motor de plantillas para renderizar vistas dinámicas.

## Instalación
1. Clona este repositorio:
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   ```
2. Navega al directorio del proyecto:
   ```bash
   cd grupo-03
   ```
3. Instala las dependencias:
   ```bash
   npm install
   ```

## Scripts disponibles
- `npm run dev`: Inicia el servidor en modo desarrollo con nodemon. (Provisto por la catedra). 
- `npm run start`: Inicia el servidor en modo producción.
- `npm run prettier`: Formatea el código en la carpeta `app`. (Provisto por la catedra).

## Estructura del proyecto
```
grupo-03/
├── app/
│   ├── app.js
│   ├── server.js
│   ├── routes/
│   │   └── index.js
│   ├── sockets/
│   │   ├── events.js
│   │   ├── gameManager.js
│   │   ├── preguntaManager.js
│   │   ├── roomManager.js
│   │   └── socketHandler.js
│   └── utils/
│       └── timeoutLobby.js
├── data/
│   └── preguntas.json
├── public/
│   ├── board.html
│   ├── lobby.html
│   ├── css/
│   │   ├── estilos.css
│   │   └── lobbystyles.css
│   ├── img/
│   └── scripts/
│       ├── app.js
│       ├── lobby.js
│       └── seguridad.js
├── package.json
└── README.md
```

## Autores
- **Gamalero Villalba Pablo Fabián**  
  - Email: gapablo9@gmail.com  
  - Email Estudiantil: pablo.gamalero210986@alumnos.info.unlp.edu.ar
- **Igea Nazareno**  
  - Email: nazarenoigea@gmail.com

## Licencia
Este proyecto está licenciado bajo la licencia MIT. Consulta el archivo LICENSE para más detalles.

## Cómo jugar
1. **Crear una sala:**
   - Para crear una sala, simplemente inventa un nombre o número único para la sala y únete a ella. Si la sala no existe, se creará automáticamente.
2. **Unirse a una sala existente:**
   - Ingresa el nombre o número de una sala ya creada para unirte a ella.
3. **Comenzar el juego:**
   - Una vez que todos los jugadores estén listos, el anfitrión puede iniciar el juego.
4. **Responder preguntas:**
   - Responde las preguntas lo más rápido posible para ganar puntos. El jugador con más puntos al final gana.
