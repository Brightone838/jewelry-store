import express from 'express'
import Product from '../models/Product'

const router = express.Router()

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find()
    res.json(products)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }
    res.json(product)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Create product (admin only - add auth later)
router.post('/', async (req, res) => {
  try {
    const product = await Product.create(req.body)
    res.status(201).json(product)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})


// Get similar products (same category, exclude current product)
router.get('/:id/similar', async (req: any, res: any) => {
  try {
    const productId = req.params.id
    const currentProduct = await Product.findById(productId)
    
    if (!currentProduct) {
      return res.status(404).json({ message: 'Product not found' })
    }
    
    // Find products in same category, exclude current, limit to 4
    const similarProducts = await Product.find({
      category: currentProduct.category,
      _id: { $ne: productId }
    }).limit(4)
    
    res.json(similarProducts)
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})
export default router

