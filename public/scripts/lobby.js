

// Agarro los campos del formulario
const form = document.getElementById('data')
const inputNombre = document.getElementById('name')
const inputColor = document.getElementById('color')
const inputRoom = document.getElementById('room')


form.addEventListener('submit', (e) => {
    e.preventDefault()
    const name = inputNombre.value
    const color = inputColor.value
    const room = inputRoom.value

    localStorage.setItem('nombre', name)
    localStorage.setItem('color', color)
    localStorage.setItem('room', room)
    console.log('Guardando datos en localStorage:', { name, color, room });

    window.location.href = "board.html"
})
