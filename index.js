const express = require('express')
const fs = require('fs')
const app = express()

app.use(express.json())
app.use(require('express').static('.'))
const DB = 'news.json'

function load() {
  if (!fs.existsSync(DB)) return []
  return JSON.parse(fs.readFileSync(DB))
}

function save(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2))
}

// GET all news
app.get('/news', (req, res) => {
  res.json(load())
})

// GET one article
app.get('/news/:id', (req, res) => {
  const article = load().find(a => a.id === parseInt(req.params.id))
  if (!article) return res.status(404).json({ error: 'Not found' })
  res.json(article)
})

// CREATE article
app.post('/news', (req, res) => {
  const articles = load()
  const { title, body, author, category } = req.body
  const article = {
    id: articles.length + 1,
    title,
    body,
    author,
    category,
    date: new Date().toISOString()
  }
  articles.push(article)
  save(articles)
  res.status(201).json(article)
})

// UPDATE article
app.put('/news/:id', (req, res) => {
  const articles = load()
  const index = articles.findIndex(a => a.id === parseInt(req.params.id))
  if (index === -1) return res.status(404).json({ error: 'Not found' })
  articles[index] = { ...articles[index], ...req.body }
  save(articles)
  res.json(articles[index])
})

// DELETE article
app.delete('/news/:id', (req, res) => {
  let articles = load()
  articles = articles.filter(a => a.id !== parseInt(req.params.id))
  save(articles)
  res.json({ message: 'Deleted!' })
})

app.listen(3000, () => console.log('News API running on port 3000'))
