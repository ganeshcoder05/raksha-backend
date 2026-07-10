import User from '../models/User.js'
import Alert from '../models/Alert.js'
import { notifyVolunteers, notifyUser, notifyAdmins } from '../socket.js'

const RADIUS_METERS = Number(process.env.ALERT_RADIUS_METERS) || 3000

// POST /api/alerts/sos  (user)
export async function triggerSOS(req, res) {
  try {
    const { lng, lat, address } = req.body

    if (typeof lng !== 'number' || typeof lat !== 'number') {
      return res.status(400).json({ error: 'lng and lat (numbers) are required' })
    }

    // Find verified, available volunteers within radius, closest first.
    const nearbyVolunteers = await User.find({
      role: 'volunteer',
      verified: true,
      available: true,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: RADIUS_METERS,
        },
      },
    }).limit(10)

    const alert = await Alert.create({
      user: req.user._id,
      location: { type: 'Point', coordinates: [lng, lat] },
      address: address || '',
      notifiedVolunteers: nearbyVolunteers.map((v) => v._id),
    })

    const payload = {
      id: alert._id,
      userName: req.user.name,
      location: alert.location,
      address: alert.address,
      createdAt: alert.createdAt,
      status: alert.status,
    }

    notifyVolunteers(nearbyVolunteers.map((v) => v._id), payload)
    notifyAdmins('alert:new', payload)

    return res.status(201).json({
      alert,
      volunteersNotified: nearbyVolunteers.length,
    })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to trigger SOS', detail: err.message })
  }
}

// GET /api/alerts/me  (user) — own alert history
export async function myAlerts(req, res) {
  const alerts = await Alert.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json({ alerts })
}

// GET /api/alerts/incoming  (volunteer) — live alerts routed to this volunteer
export async function incomingAlerts(req, res) {
  const alerts = await Alert.find({
    status: 'live',
    notifiedVolunteers: req.user._id,
    declinedBy: { $ne: req.user._id },
  })
    .populate('user', 'name phone')
    .sort({ createdAt: -1 })

  res.json({ alerts })
}

// POST /api/alerts/:id/accept  (volunteer)
export async function acceptAlert(req, res) {
  const { id } = req.params

  const alert = await Alert.findById(id)
  if (!alert) return res.status(404).json({ error: 'Alert not found' })
  if (alert.status !== 'live') {
    return res.status(409).json({ error: 'This alert has already been accepted or resolved' })
  }

  alert.status = 'accepted'
  alert.respondedBy = req.user._id
  alert.acceptedAt = new Date()
  await alert.save()

  notifyUser(alert.user, 'alert:accepted', {
    alertId: alert._id,
    volunteerName: req.user.name,
  })
  notifyAdmins('alert:accepted', { alertId: alert._id, volunteerId: req.user._id })

  res.json({ alert })
}

// POST /api/alerts/:id/decline  (volunteer)
export async function declineAlert(req, res) {
  const { id } = req.params

  const alert = await Alert.findById(id)
  if (!alert) return res.status(404).json({ error: 'Alert not found' })

  if (!alert.declinedBy.includes(req.user._id)) {
    alert.declinedBy.push(req.user._id)
    await alert.save()
  }

  res.json({ alert })
}

// PATCH /api/alerts/:id/resolve  (user, respondedBy volunteer, or admin)
export async function resolveAlert(req, res) {
  const { id } = req.params

  const alert = await Alert.findById(id)
  if (!alert) return res.status(404).json({ error: 'Alert not found' })

  const isOwner = alert.user.toString() === req.user._id.toString()
  const isResponder = alert.respondedBy && alert.respondedBy.toString() === req.user._id.toString()
  const isAdmin = req.user.role === 'admin'

  if (!isOwner && !isResponder && !isAdmin) {
    return res.status(403).json({ error: 'Not authorized to resolve this alert' })
  }

  alert.status = 'resolved'
  alert.resolvedAt = new Date()
  await alert.save()

  notifyUser(alert.user, 'alert:resolved', { alertId: alert._id })
  notifyAdmins('alert:resolved', { alertId: alert._id })

  res.json({ alert })
}
