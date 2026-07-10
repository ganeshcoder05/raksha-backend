import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'

let io = null

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_ORIGIN || '*' },
  })

  // Auth handshake: client connects with { auth: { token } }
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token
      if (!token) return next(new Error('Missing auth token'))
      const payload = jwt.verify(token, process.env.JWT_SECRET)
      socket.userId = payload.id
      socket.role = payload.role
      next()
    } catch (err) {
      next(new Error('Invalid auth token'))
    }
  })

  io.on('connection', (socket) => {
    // Put every user in a personal room so we can target them directly.
    socket.join(`user:${socket.userId}`)

    // Volunteers join a shared room so we can also broadcast city/area-wide if needed later.
    if (socket.role === 'volunteer') {
      socket.join('volunteers')
    }
    if (socket.role === 'admin') {
      socket.join('admins')
    }

    socket.on('disconnect', () => {})
  })

  return io
}

export function getIO() {
  if (!io) throw new Error('Socket.io not initialized — call initSocket(server) first')
  return io
}

// Notify a specific set of volunteer user IDs about a new alert
export function notifyVolunteers(volunteerIds, alert) {
  const ioInstance = getIO()
  volunteerIds.forEach((id) => {
    ioInstance.to(`user:${id}`).emit('alert:new', alert)
  })
}

export function notifyUser(userId, event, payload) {
  getIO().to(`user:${userId}`).emit(event, payload)
}

export function notifyAdmins(event, payload) {
  getIO().to('admins').emit(event, payload)
}
