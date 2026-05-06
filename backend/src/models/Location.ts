import mongoose from 'mongoose'

const locationSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., "Nairobi CBD", "Westlands", "Mombasa"
  address: { type: String },
  city: { type: String, required: true },
  isActive: { type: Boolean, default: true }
})

export default mongoose.model('Location', locationSchema)
