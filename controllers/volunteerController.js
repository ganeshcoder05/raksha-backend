import User from '../models/User.js'

// PATCH /api/volunteers/location  (volunteer) — keep live location fresh
export async function updateLocation(req, res) {
  const { lng, lat } = req.body

  if (typeof lng !== 'number' || typeof lat !== 'number') {
    return res.status(400).json({ error: 'lng and lat (numbers) are required' })
  }

  req.user.location = { type: 'Point', coordinates: [lng, lat] }
  await req.user.save()

  res.json({ location: req.user.location })
}

// PATCH /api/volunteers/availability  (volunteer)
export async function setAvailability(req, res) {
  const { available } = req.body

  if (typeof available !== 'boolean') {
    return res.status(400).json({ error: 'available (boolean) is required' })
  }

  req.user.available = available
  await req.user.save()

  res.json({ available: req.user.available })
}

// GET /api/volunteers/me/stats  (volunteer) — basic response stats
export async function myStats(req, res) {
  // Kept simple on purpose — Alert has respondedBy; a real version would
  // aggregate response times, acceptance rate, etc. from the Alert collection.
  res.json({
    note: 'Wire this up to Alert aggregation once real data exists.',
    volunteerId: req.user._id,
  })
}
