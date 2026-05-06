import express from 'express'
import Location from '../models/Location'
import InventoryLocation from '../models/InventoryLocation'

const router = express.Router()

// Get all active locations
router.get('/', async (req, res) => {
  try {
    const locations = await Location.find({ isActive: true })
    res.json(locations)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Get product availability by location
router.get('/product/:productId/availability', async (req, res) => {
  try {
    const { productId } = req.params
    const availability = await InventoryLocation.find({ productId })
      .populate('locationId')
    res.json(availability)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
