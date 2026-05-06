import express from 'express'
import emailService from '../services/email.service'
import Order from '../models/Order'
import Product from '../models/Product'

const router = express.Router()

// Create order with auto stock update
router.post('/', async (req, res) => {
  try {
    const { userId, items, totalAmount, shippingAddress, phone, paymentMethod, customerName, customerEmail } = req.body
    
    // Validate stock before creating order
    for (const item of items) {
      const product = await Product.findById(item.productId)
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${item.name}. Available: ${product?.stock || 0}` 
        })
      }
    }
    
    // Create order
    const order = await Order.create({
      userId: userId || 'guest_' + Date.now(),
      items: items.map((item: any) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalAmount,
      shippingAddress,
      phone,
      paymentMethod: paymentMethod || 'mpesa',
      customerName,
      customerEmail
    })
    
    // Update stock for each product
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      })
    }
    
    console.log(`✅ Order created: ${order._id}, stock updated`)
        
    // Send confirmation email
    if (customerEmail) {
      await emailService.sendOrderConfirmation(customerEmail, order)
    }
    res.status(201).json({ success: true, orderId: order._id, _id: order._id })
    
  } catch (error) {
    console.error('Order error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// ... rest of routes
export default router

