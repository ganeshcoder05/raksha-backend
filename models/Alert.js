import mongoose from 'mongoose'

const { Schema } = mongoose

const alertSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    address: { type: String, default: '' }, // optional human-readable label

    status: {
      type: String,
      enum: ['live', 'accepted', 'resolved', 'cancelled'],
      default: 'live',
      required: true,
    },

    respondedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null }, // volunteer who accepted
    notifiedVolunteers: [{ type: Schema.Types.ObjectId, ref: 'User' }], // who was pinged
    declinedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],

    acceptedAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
)

alertSchema.index({ location: '2dsphere' })

export default mongoose.model('Alert', alertSchema)
