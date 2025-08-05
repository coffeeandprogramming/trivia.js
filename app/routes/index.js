import express from 'express'
const router = express.Router()

router.get('/', (req, res) => {
  console.log(req)
  res.sendFile('lobby.html', { root: './public' })
})

router.get('/lobby.html', (req, res) => {
  console.log(req)
  res.status(404).send('No encontrado')
})

router.get('/board', (req, res) => {
  console.log(req)
  res.sendFile('board.html', { root: './public' })
})

router.get('/board.html', (req, res) => {
  console.log(req)
  res.status(404).send('No encontrado')
})


router.get('/app.js', (req, res) => {
  console.log(req)
  res.status(404).send('No encontrado')
})


router.get('/styles.css', (req, res) => {
  console.log(req)
  res.status(404).send('No encontrado')
})

router.get('/lobbystyles.css', (req, res) => {
  console.log(req)
  res.status(404).send('No encontrado')
})

router.get('/lobby.js', (req, res) => {
  console.log(req)
  res.status(404).send('No encontrado')
})

router.post('/', (req, res) => {
  console.log(req)
  res.send('Request POST')
})

router.put('/', (req, res) => {
  res.send('Request PUT')
})

router.delete('/', (req, res) => {
  console.log(req)
  res.send('Request DELETE')
})

export default router
