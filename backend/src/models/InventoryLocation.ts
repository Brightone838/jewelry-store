import mongoose from 'mongoose'

const inventoryLocationSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: String }, // For product variants
  locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Location', required: true },
  quantity: { type: Number, default: 0 },
  reservedQuantity: { type: Number, default: 0 }
})

// Compound unique index: one product variant per location
inventoryLocationSchema.index({ productId: 1, variantId: 1, locationId: 1 }, { unique: true })

export default mongoose.model('InventoryLocation', inventoryLocationSchema)
