import express from 'express'
import User from '../models/User'
import Order from '../models/Order'

const router = express.Router()

// Get loyalty points for user
router.get('/loyalty/points', async (req: any, res: any) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ message: 'Unauthorized' })
    
    // Decode token and get user (simplified)
    const userId = req.user?._id
    if (!userId) return res.status(401).json({ message: 'Unauthorized' })
    
    // Calculate points based on order history
    const orders = await Order.find({ userId, paymentStatus: 'paid' })
    const totalSpent = orders.reduce((sum, order) => sum + order.totalAmount, 0)
    const points = Math.floor(totalSpent * 10) // 10 points per dollar
    
    let nextTier = "Silver"
    let progress = 0
    
    if (points < 1000) {
      nextTier = "Silver"
      progress = (points / 1000) * 100
    } else if (points < 5000) {
      nextTier = "Gold"
      progress = ((points - 1000) / 4000) * 100
    } else {
      nextTier = "Platinum"
      progress = Math.min(((points - 5000) / 5000) * 100, 100)
    }
    
    res.json({ points, nextTier, progress: Math.min(progress, 100) })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Apply referral code
router.post('/referral/apply', async (req: any, res: any) => {
  try {
    const { referralCode } = req.body
    // Logic to apply referral discount
    res.json({ success: true, discount: 15, message: '15% discount applied!' })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router

// Redeem loyalty points
router.post('/loyalty/redeem', async (req: any, res: any) => {
  try {
    const { points, userId } = req.body
    const discount = Math.floor(points / 100) // 100 points = $1 discount
    res.json({ 
      success: true, 
      discount, 
      message: `$${discount} discount applied!` 
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Get loyalty history
router.get('/loyalty/history', async (req: any, res: any) => {
  try {
    // Return user's points earning history
    res.json({ 
      history: [
        { date: new Date(), action: "First purchase", points: 100 },
        { date: new Date(), action: "Referral bonus", points: 50 }
      ]
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})
