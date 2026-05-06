import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },  // Changed from ObjectId to String
  items: [{
    productId: { type: String, required: true },  // Changed from ObjectId to String
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 }
  }],
  totalAmount: { type: Number, required: true },
  shippingAddress: { type: String, required: true },
  phone: { type: String, required: true },
  paymentMethod: { type: String, enum: ['mpesa', 'card'], default: 'mpesa' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  orderStatus: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  mpesaReceipt: { type: String },
  customerName: { type: String },
  customerEmail: { type: String },
  createdAt: { type: Date, default: Date.now }
})

// Create index for faster queries
orderSchema.index({ userId: 1 })
orderSchema.index({ createdAt: -1 })

export default mongoose.model('Order', orderSchema)
