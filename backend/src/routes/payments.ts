import express from 'express'
import axios from 'axios'
import Order from '../models/Order'

const router = express.Router()

// M-Pesa Configuration
const MPESA_CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY || ''
const MPESA_CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET || ''
const MPESA_PASSKEY = process.env.MPESA_PASSKEY || ''
const MPESA_SHORTCODE = process.env.MPESA_SHORTCODE || '174379'
const MPESA_ENVIRONMENT = process.env.MPESA_ENVIRONMENT || 'sandbox'

let authToken: string | null = null
let tokenExpiry: number = 0

// Get M-Pesa Access Token
async function getAccessToken(): Promise<string> {
  if (authToken && Date.now() < tokenExpiry) {
    return authToken
  }

  const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64')
  const url = MPESA_ENVIRONMENT === 'sandbox' 
    ? 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials'
    : 'https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials'

  const response = await axios.get(url, {
    headers: { Authorization: `Basic ${auth}` }
  })

  authToken = response.data.access_token
  tokenExpiry = Date.now() + (response.data.expires_in - 60) * 1000
  return authToken
}

// Get formatted timestamp
function getTimestamp(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}${month}${day}${hours}${minutes}${seconds}`
}

// Initiate STK Push
router.post('/mpesa/stkpush', async (req, res) => {
  try {
    const { phoneNumber, amount, orderId } = req.body
    
    // Format phone number (remove 0 or +254)
    let formattedPhone = phoneNumber.toString().replace(/\D/g, '')
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '254' + formattedPhone.substring(1)
    }
    if (formattedPhone.startsWith('254')) {
      formattedPhone = formattedPhone
    }

    const token = await getAccessToken()
    const timestamp = getTimestamp()
    const password = Buffer.from(`${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`).toString('base64')
    
    const url = MPESA_ENVIRONMENT === 'sandbox'
      ? 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest'
      : 'https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest'

    const data = {
      BusinessShortCode: MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: Math.round(amount),
      PartyA: formattedPhone,
      PartyB: MPESA_SHORTCODE,
      PhoneNumber: formattedPhone,
      CallBackURL: `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/payments/mpesa/callback`,
      AccountReference: orderId,
      TransactionDesc: 'Payment for order'
    }

    const response = await axios.post(url, data, {
      headers: { Authorization: `Bearer ${token}` }
    })

    res.json({ success: true, data: response.data })
  } catch (error: any) {
    console.error('M-Pesa error:', error.response?.data || error.message)
    res.status(500).json({ success: false, message: error.response?.data?.errorMessage || 'Payment initiation failed' })
  }
})

// M-Pesa Callback URL
router.post('/mpesa/callback', async (req, res) => {
  try {
    const { Body } = req.body
    if (Body?.stkCallback) {
      const { ResultCode, ResultDesc, CallbackMetadata } = Body.stkCallback
      
      if (ResultCode === 0) {
        // Payment successful
        const items = CallbackMetadata?.Item || []
        const mpesaReceipt = items.find((item: any) => item.Name === 'MpesaReceiptNumber')?.Value
        const transactionDate = items.find((item: any) => item.Name === 'TransactionDate')?.Value
        
        // Update order payment status
        const orderId = Body.stkCallback?.AccountReference
        if (orderId) {
          await Order.findByIdAndUpdate(orderId, {
            paymentStatus: 'paid',
            mpesaReceipt: mpesaReceipt,
            orderStatus: 'processing'
          })
        }
        
        console.log(`✅ Payment successful for order ${orderId}, Receipt: ${mpesaReceipt}`)
      } else {
        console.log(`❌ Payment failed: ${ResultDesc}`)
      }
    }
    res.json({ ResultCode: 0, ResultDesc: 'Success' })
  } catch (error) {
    console.error('Callback error:', error)
    res.json({ ResultCode: 0, ResultDesc: 'Success' })
  }
})

export default router
