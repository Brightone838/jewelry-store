const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  description: String,
  stock: Number,
  brand: String,
  featured: Boolean
});

const Product = mongoose.model('Product', productSchema);

const products = [
  { name: "Diamond Gold Ring", category: "Jewelry", price: 299.99, description: "18K Gold with authentic diamond", stock: 10, brand: "Luxury Co", featured: true },
  { name: "Smart Watch Pro", category: "Watches", price: 249.99, description: "GPS, Heart rate, 7-day battery", stock: 15, brand: "TechPro", featured: true },
  { name: "Wireless Earbuds", category: "Earbuds", price: 89.99, description: "Noise cancelling, 24hr battery", stock: 20, brand: "AudioTech", featured: true },
  { name: "Gold Chain Necklace", category: "Jewelry", price: 159.99, description: "14K solid gold chain", stock: 8, brand: "Luxury Co", featured: false },
  { name: "Premium Headphones", category: "Headphones", price: 199.99, description: "Studio sound, wireless", stock: 12, brand: "AudioTech", featured: false },
  { name: "Silver Bracelet", category: "Jewelry", price: 79.99, description: "Sterling silver, adjustable", stock: 25, brand: "Luxury Co", featured: false }
];

async function addProducts() {
  try {
    await mongoose.connect('mongodb://localhost:27017/jewelry_store');
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log('? 6 products added to database!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addProducts();
