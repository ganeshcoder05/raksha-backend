import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { signToken } from '../middleware/auth.js'

export async function register(req, res) {
  try {
    const { name, phone, password, role } = req.body

    if (!name || !phone || !password) {
      return res.status(400).json({ error: 'name, phone and password are required' })
    }

    const allowedRoles = ['user', 'volunteer', 'admin']
    const finalRole = allowedRoles.includes(role) ? role : 'user'

    const existing = await User.findOne({ phone })
    if (existing) {
      return res.status(409).json({ error: 'An account with this phone number already exists' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await User.create({
      name,
      phone,
      passwordHash,
      role: finalRole,
      // Volunteers start unverified — must be approved by an admin before receiving alerts.
      verified: finalRole === 'volunteer' ? false : true,
    })

    const token = signToken(user)

    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    })
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed', detail: err.message })
  }
}

export async function login(req, res) {
  try {
    const { phone, password } = req.body

    if (!phone || !password) {
      return res.status(400).json({ error: 'phone and password are required' })
    }

    const user = await User.findOne({ phone })
    if (!user) {
      return res.status(401).json({ error: 'Invalid phone number or password' })
    }

    const match = await bcrypt.compare(password, user.passwordHash)
    if (!match) {
      return res.status(401).json({ error: 'Invalid phone number or password' })
    }

    const token = signToken(user)

    return res.json({
      token,
      user: sanitizeUser(user),
    })
  } catch (err) {
    return res.status(500).json({ error: 'Login failed', detail: err.message })
  }
}

export async function me(req, res) {
  return res.json({ user: sanitizeUser(req.user) })
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    phone: user.phone,
    role: user.role,
    verified: user.verified,
  }
}
