// Agarro los campos del formulario
const form = document.getElementById('data')
const inputNombre = document.getElementById('name')
const inputColor = document.getElementById('color')
const inputRoom = document.getElementById('room')

// Listener al formulario
form.addEventListener('submit', (e) => {
    e.preventDefault()
    const name = inputNombre.value
    const color = inputColor.value
    const room = inputRoom.value

    // Guardo los datos en sessionStorage
    sessionStorage.setItem('nombre', name)
    sessionStorage.setItem('color', color)
    sessionStorage.setItem('room', room)
    console.log('Guardando datos en localStorage:', { name, color, room });

    // Redirijo al tablero
    window.location.href = "board.html"
})
