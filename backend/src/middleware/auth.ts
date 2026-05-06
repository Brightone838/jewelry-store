import jwt from 'jsonwebtoken'
import User from '../models/User'

interface DecodedToken {
  userId: string
  email: string
  role: string
}

export const authenticate = async (req: any, res: any, next: any) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' })
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as DecodedToken
    const user = await User.findById(decoded.userId)
    
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'User not found or inactive' })
    }
    
    req.user = user
    next()
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

export const requireAdmin = (req: any, res: any, next: any) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' })
  }
  
  if (req.user.role === 'super_admin' || req.user.role === 'admin') {
    next()
  } else {
    res.status(403).json({ message: 'Admin access required' })
  }
}

export const requireSuperAdmin = (req: any, res: any, next: any) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' })
  }
  
  if (req.user.role === 'super_admin') {
    next()
  } else {
    res.status(403).json({ message: 'Super admin access required' })
  }
}
