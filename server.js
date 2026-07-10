import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import http from 'http'

import { connectDB } from './config/db.js'
import { initSocket } from './socket.js'

import authRoutes from './routes/authRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import alertRoutes from './routes/alertRoutes.js'
import volunteerRoutes from './routes/volunteerRoutes.js'
import adminRoutes from './routes/adminRoutes.js'

const app = express()

app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }))
app.use(express.json())

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRoutes)
app.use('/api/contacts', contactRoutes)
app.use('/api/alerts', alertRoutes)
app.use('/api/volunteers', volunteerRoutes)
app.use('/api/admin', adminRoutes)

// Fallback 404
app.use((req, res) => res.status(404).json({ error: 'Route not found' }))

// Central error handler — catches anything thrown/rejected in route handlers
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

const PORT = process.env.PORT || 5000
const server = http.createServer(app)

initSocket(server)

async function start() {
  try {
    await connectDB()
    server.listen(PORT, () => {
      console.log(`[server] Raksha API running on port ${PORT}`)
    })
  } catch (err) {
    console.error('[server] Failed to start:', err.message)
    process.exit(1)
  }
}

start()
