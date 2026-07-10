import { Router } from 'express'
import { listContacts, addContact, deleteContact } from '../controllers/contactController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('user'))

router.get('/', listContacts)
router.post('/', addContact)
router.delete('/:id', deleteContact)

export default router
