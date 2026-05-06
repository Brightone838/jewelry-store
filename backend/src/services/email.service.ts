import nodemailer from 'nodemailer'

interface EmailOptions {
  to: string
  subject: string
  html: string
}

class EmailService {
  private transporter: nodemailer.Transporter

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })
  }

  async sendOrderConfirmation(to: string, orderDetails: any) {
    const itemsList = orderDetails.items.map((item: any) => 
      `<tr>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${item.price}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
      </tr>`
    ).join('')

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #000000, #1a1a2e); padding: 30px; text-align: center;">
          <h1 style="color: #eab308; margin: 0;">Luxury & Tech</h1>
          <p style="color: white; margin: 10px 0 0;">Order Confirmation</p>
        </div>
        
        <div style="padding: 20px; background: #ffffff;">
          <h2 style="color: #333;">Thank you for your order!</h2>
          <p style="color: #666;">Order #${orderDetails._id}</p>
          <p style="color: #666;">Date: ${new Date(orderDetails.createdAt).toLocaleDateString()}</p>
          
          <h3 style="color: #333; margin-top: 20px;">Order Summary</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #f5f5f5;">
                <th style="padding: 10px; text-align: left;">Product</th>
                <th style="padding: 10px; text-align: center;">Qty</th>
                <th style="padding: 10px; text-align: right;">Price</th>
                <th style="padding: 10px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsList}
              <tr>
                <td colspan="3" style="padding: 10px; text-align: right; font-weight: bold;">Total:</td>
                <td style="padding: 10px; text-align: right; font-weight: bold; color: #eab308;">$${orderDetails.totalAmount}</td>
              </tr>
            </tbody>
          </table>
          
          <h3 style="color: #333; margin-top: 20px;">Shipping Information</h3>
          <p style="color: #666;">${orderDetails.shippingAddress}</p>
          <p style="color: #666;">Phone: ${orderDetails.phone}</p>
          
          <h3 style="color: #333; margin-top: 20px;">Payment Information</h3>
          <p style="color: #666;">Method: ${orderDetails.paymentMethod?.toUpperCase()}</p>
          <p style="color: #666;">Status: ${orderDetails.paymentStatus}</p>
          
          <div style="background: #f5f5f5; padding: 15px; margin-top: 20px; text-align: center;">
            <p style="margin: 0; color: #666;">We'll notify you when your order ships.</p>
            <p style="margin: 10px 0 0;">
              <a href="${process.env.FRONTEND_URL}/order-tracking?id=${orderDetails._id}" style="color: #eab308;">Track your order →</a>
            </p>
          </div>
        </div>
        
        <div style="background: #1a1a2e; padding: 20px; text-align: center;">
          <p style="color: #888; margin: 0;">Questions? Contact us at support@luxurytech.com</p>
          <p style="color: #666; margin: 10px 0 0;">&copy; ${new Date().getFullYear()} Luxury & Tech. All rights reserved.</p>
        </div>
      </div>
    `

    return this.sendEmail({
      to,
      subject: `Order Confirmation #${orderDetails._id}`,
      html
    })
  }

  async sendOrderShipped(to: string, orderDetails: any) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #eab308; padding: 20px; text-align: center;">
          <h1 style="color: black; margin: 0;">Your Order Has Shipped! 🚚</h1>
        </div>
        <div style="padding: 20px; background: #ffffff;">
          <p>Good news! Your order #${orderDetails._id} is on its way.</p>
          <p>Estimated delivery: 3-5 business days</p>
          <p>Track your order: ${process.env.FRONTEND_URL}/order-tracking?id=${orderDetails._id}</p>
        </div>
      </div>
    `

    return this.sendEmail({
      to,
      subject: `Order Shipped #${orderDetails._id}`,
      html
    })
  }

  private async sendEmail(options: EmailOptions) {
    try {
      const info = await this.transporter.sendMail({
        from: `"Luxury & Tech" <${process.env.EMAIL_FROM}>`,
        to: options.to,
        subject: options.subject,
        html: options.html
      })
      console.log('✉️ Email sent:', info.messageId)
      return true
    } catch (error) {
      console.error('Email error:', error)
      return false
    }
  }
}

export default new EmailService()
