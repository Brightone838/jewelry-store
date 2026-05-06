import express from 'express'
import Discount from '../models/Discount'

const router = express.Router()

// Get all discounts
router.get('/', async (req, res) => {
  try {
    const discounts = await Discount.find().sort({ createdAt: -1 })
    res.json(discounts)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Create discount
router.post('/', async (req, res) => {
  try {
    const discount = await Discount.create(req.body)
    res.status(201).json(discount)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Update discount
router.put('/:id', async (req, res) => {
  try {
    const discount = await Discount.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(discount)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete discount
router.delete('/:id', async (req, res) => {
  try {
    await Discount.findByIdAndDelete(req.params.id)
    res.json({ message: 'Discount deleted' })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Validate discount
router.post('/validate', async (req, res) => {
  try {
    const { code, orderAmount } = req.body
    const discount = await Discount.findOne({ code: code.toUpperCase(), isActive: true })
    
    if (!discount) {
      return res.json({ valid: false, message: 'Invalid discount code' })
    }
    
    const now = new Date()
    if (now < discount.validFrom || now > discount.validTo) {
      return res.json({ valid: false, message: 'Discount code expired' })
    }
    
    if (discount.usedCount >= discount.usageLimit) {
      return res.json({ valid: false, message: 'Discount code usage limit reached' })
    }
    
    if (orderAmount < discount.minOrderAmount) {
      return res.json({ valid: false, message: `Minimum order amount $${discount.minOrderAmount} required` })
    }
    
    let discountAmount = 0
    if (discount.discountType === 'percentage') {
      discountAmount = (orderAmount * discount.discountValue) / 100
      if (discount.maxDiscount && discountAmount > discount.maxDiscount) {
        discountAmount = discount.maxDiscount
      }
    } else {
      discountAmount = discount.discountValue
    }
    
    res.json({
      valid: true,
      discountAmount,
      finalAmount: orderAmount - discountAmount,
      discount
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
