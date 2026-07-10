import mongoose from 'mongoose'

const { Schema } = mongoose

const contactSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    relation: { type: String, trim: true, default: '' },
    phone: { type: String, required: true, trim: true },
  },
  { timestamps: true }
)

export default mongoose.model('Contact', contactSchema)
