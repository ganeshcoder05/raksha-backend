import { Router } from 'express'
import {
  triggerSOS,
  myAlerts,
  incomingAlerts,
  acceptAlert,
  declineAlert,
  resolveAlert,
} from '../controllers/alertController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.post('/sos', requireRole('user'), triggerSOS)
router.get('/me', requireRole('user'), myAlerts)

router.get('/incoming', requireRole('volunteer'), incomingAlerts)
router.post('/:id/accept', requireRole('volunteer'), acceptAlert)
router.post('/:id/decline', requireRole('volunteer'), declineAlert)

// Owner, responding volunteer, or admin — checked inside the controller
router.patch('/:id/resolve', resolveAlert)

export default router
