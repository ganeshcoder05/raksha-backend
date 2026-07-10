import Contact from '../models/Contact.js'

export async function listContacts(req, res) {
  const contacts = await Contact.find({ owner: req.user._id }).sort({ createdAt: -1 })
  res.json({ contacts })
}

export async function addContact(req, res) {
  const { name, relation, phone } = req.body

  if (!name || !phone) {
    return res.status(400).json({ error: 'name and phone are required' })
  }

  const contact = await Contact.create({
    owner: req.user._id,
    name,
    relation: relation || '',
    phone,
  })

  res.status(201).json({ contact })
}

export async function deleteContact(req, res) {
  const { id } = req.params

  const contact = await Contact.findOneAndDelete({ _id: id, owner: req.user._id })
  if (!contact) {
    return res.status(404).json({ error: 'Contact not found' })
  }

  res.json({ deleted: true })
}
