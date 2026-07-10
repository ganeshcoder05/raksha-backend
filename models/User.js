import mongoose from 'mongoose'

const { Schema } = mongoose

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['user', 'volunteer', 'admin'],
      default: 'user',
      required: true,
    },

    // Volunteer-only fields
    verified: { type: Boolean, default: false }, // volunteers must be verified before receiving alerts
    verificationDoc: { type: String, default: null }, // path/URL to submitted ID proof, Phase 2
    available: { type: Boolean, default: true },

    // Current location — used to find nearby volunteers.
    // Only meaningfully populated/updated for volunteers and during a live alert for users.
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },
  },
  { timestamps: true }
)

userSchema.index({ location: '2dsphere' })

export default mongoose.model('User', userSchema)
