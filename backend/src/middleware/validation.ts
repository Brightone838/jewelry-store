import { body, validationResult } from 'express-validator'

// Product validation rules
export const validateProduct = [
  body('name').notEmpty().withMessage('Product name is required').trim().isLength({ min: 2, max: 100 }),
  body('category').isIn(['Jewelry', 'Watches', 'Earbuds', 'Headphones']).withMessage('Invalid category'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('description').notEmpty().withMessage('Description is required').isLength({ min: 10, max: 2000 }),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a positive integer'),
  (req: any, res: any, next: any) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]

// Order validation rules
export const validateOrder = [
  body('items').isArray({ min: 1 }).withMessage('At least one item required'),
  body('shippingAddress').notEmpty().withMessage('Shipping address required'),
  body('phone').matches(/^[0-9]{10,12}$/).withMessage('Invalid phone number'),
  (req: any, res: any, next: any) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]
