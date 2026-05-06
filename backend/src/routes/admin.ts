import express from 'express'
import User from '../models/User'
import Product from '../models/Product'
import Order from '../models/Order'
import { authenticate, requireAdmin } from '../middleware/auth'

const router = express.Router()

// Apply authentication to all admin routes
router.use(authenticate)
router.use(requireAdmin)

// Dashboard stats
router.get('/stats', async (req: any, res: any) => {
  try {
    const totalProducts = await Product.countDocuments()
    const totalOrders = await Order.countDocuments()
    const totalUsers = await User.countDocuments()
    const totalRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ])

    res.json({
      totalProducts,
      totalOrders,
      totalUsers,
      totalRevenue: totalRevenue[0]?.total || 0
    })
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get all products
router.get('/products', async (req: any, res: any) => {
  try {
    const products = await Product.find()
    res.json(products)
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create product
router.post('/products', async (req: any, res: any) => {
  try {
    const product = await Product.create(req.body)
    res.status(201).json(product)
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update product
router.put('/products/:id', async (req: any, res: any) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(product)
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Delete product
router.delete('/products/:id', async (req: any, res: any) => {
  try {
    await Product.findByIdAndDelete(req.params.id)
    res.json({ message: 'Product deleted' })
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get all users
router.get('/users', async (req: any, res: any) => {
  try {
    const users = await User.find().select('-password')
    res.json(users)
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Toggle user status
router.patch('/users/:id/toggle', async (req: any, res: any) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    user.isActive = !user.isActive
    await user.save()
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}` })
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get all orders
router.get('/orders', async (req: any, res: any) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json(orders)
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update order status
router.patch('/orders/:id/status', async (req: any, res: any) => {
  try {
    const { orderStatus } = req.body
    const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus }, { new: true })
    res.json(order)
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Analytics endpoint - simple version
router.get('/analytics', async (req: any, res: any) => {
  try {
    // Get daily sales for last 7 days
    const dailySales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: "$totalAmount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ])

    // Get best selling products
    const bestSellers = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.name",
          totalSold: { $sum: "$items.quantity" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 }
    ])

    // Get monthly revenue
    const monthlyRevenue = await Order.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          total: { $sum: "$totalAmount" }
        }
      },
      { $sort: { _id: 1 } }
    ])

    res.json({
      dailySales,
      bestSellers,
      monthlyRevenue,
      totalOrders: await Order.countDocuments(),
      totalRevenue: await Order.aggregate([{ $group: { _id: null, total: { $sum: "$totalAmount" } } }]).then(r => r[0]?.total || 0)
    })
  } catch (error: any) {
    console.error('Analytics error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})


// Get low stock alerts (products with stock < 5)
router.get('/inventory/alerts', async (req: any, res: any) => {
  try {
    const lowStockProducts = await Product.find({ 
      stock: { $lt: 5 },
      isActive: true
    }).sort({ stock: 1 })
    
    const outOfStockProducts = await Product.find({ 
      stock: 0,
      isActive: true 
    })
    
    const totalProducts = await Product.countDocuments()
    const totalValue = await Product.aggregate([
      { $group: { _id: null, total: { $sum: { $multiply: ["$price", "$stock"] } } } }
    ])
    
    res.json({
      lowStock: lowStockProducts,
      outOfStock: outOfStockProducts,
      summary: {
        lowStockCount: lowStockProducts.length,
        outOfStockCount: outOfStockProducts.length,
        totalProducts,
        inventoryValue: totalValue[0]?.total || 0
      }
    })
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update stock for multiple products
router.post('/inventory/bulk-update', async (req: any, res: any) => {
  try {
    const { updates } = req.body // [{ id, stock }]
    
    for (const update of updates) {
      await Product.findByIdAndUpdate(update.id, { stock: update.stock })
    }
    
    res.json({ message: 'Inventory updated successfully', updatedCount: updates.length })
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})
export default router

