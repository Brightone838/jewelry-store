const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  isActive: Boolean
})

const User = mongoose.model('User', userSchema)

async function createSuperAdmin() {
  try {
    await mongoose.connect('mongodb://localhost:27017/jewelry_store')
    
    const adminEmail = 'admin@jewelrystore.com'
    const existingAdmin = await User.findOne({ email: adminEmail })
    
    if (existingAdmin) {
      console.log('Admin user already exists')
      process.exit(0)
    }
    
    const hashedPassword = await bcrypt.hash('Admin123!', 10)
    
    const admin = await User.create({
      name: 'Super Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'super_admin',
      isActive: true
    })
    
    console.log('? Super Admin created successfully!')
    console.log('?? Email: admin@jewelrystore.com')
    console.log('?? Password: Admin123!')
    console.log('?? Role: super_admin')
    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

createSuperAdmin()
