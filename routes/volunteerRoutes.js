import { Router } from 'express'
import { updateLocation, setAvailability, myStats } from '../controllers/volunteerController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('volunteer'))

router.patch('/location', updateLocation)
router.patch('/availability', setAvailability)
router.get('/me/stats', myStats)

export default router
