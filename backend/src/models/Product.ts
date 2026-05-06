import mongoose from 'mongoose'

const variantSchema = new mongoose.Schema({
  size: { type: String },
  color: { type: String },
  material: { type: String },
  price: { type: Number },
  stock: { type: Number, default: 0 },
  sku: { type: String, unique: true }
})

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  description: { type: String, required: true },
  images: [{ type: String }],
  stock: { type: Number, default: 10 },
  brand: { type: String },
  featured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isOnOffer: { type: Boolean, default: false },
  offerPercentage: { type: Number, default: 0 },
  variants: [variantSchema],
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.model('Product', productSchema)
