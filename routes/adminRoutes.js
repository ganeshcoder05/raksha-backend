import { Router } from 'express'
import {
  pendingVolunteers,
  verifyVolunteer,
  liveIncidents,
  platformStats,
} from '../controllers/adminController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('admin'))

router.get('/volunteers/pending', pendingVolunteers)
router.patch('/volunteers/:id/verify', verifyVolunteer)
router.get('/incidents', liveIncidents)
router.get('/stats', platformStats)

export default router
