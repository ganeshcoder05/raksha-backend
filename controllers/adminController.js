import User from '../models/User.js'
import Alert from '../models/Alert.js'

// GET /api/admin/volunteers/pending  (admin)
export async function pendingVolunteers(req, res) {
  const volunteers = await User.find({ role: 'volunteer', verified: false }).select('-passwordHash')
  res.json({ volunteers })
}

// PATCH /api/admin/volunteers/:id/verify  (admin)
export async function verifyVolunteer(req, res) {
  const { id } = req.params

  const volunteer = await User.findOne({ _id: id, role: 'volunteer' })
  if (!volunteer) {
    return res.status(404).json({ error: 'Volunteer not found' })
  }

  volunteer.verified = true
  await volunteer.save()

  res.json({ volunteer: { id: volunteer._id, name: volunteer.name, verified: volunteer.verified } })
}

// GET /api/admin/incidents  (admin) — live monitoring, coordination-only
export async function liveIncidents(req, res) {
  const alerts = await Alert.find({ status: { $in: ['live', 'accepted'] } })
    .populate('user', 'name phone')
    .populate('respondedBy', 'name phone')
    .sort({ createdAt: -1 })

  res.json({ alerts })
}

// GET /api/admin/stats  (admin) — platform KPIs
export async function platformStats(req, res) {
  const [totalUsers, totalVolunteers, verifiedVolunteers, totalAlerts, resolvedAlerts] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'volunteer' }),
    User.countDocuments({ role: 'volunteer', verified: true }),
    Alert.countDocuments({}),
    Alert.countDocuments({ status: 'resolved' }),
  ])

  const successRate = totalAlerts > 0 ? Number(((resolvedAlerts / totalAlerts) * 100).toFixed(1)) : null

  res.json({
    totalUsers,
    totalVolunteers,
    verifiedVolunteers,
    totalAlerts,
    resolvedAlerts,
    successRate, // percentage, or null if no alerts yet
  })
}
