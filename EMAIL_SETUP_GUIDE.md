# 📧 Email Notification Setup Guide for Dead Concrete

## 🎯 **Overview**
This guide will help you set up automatic email notifications so you receive an email every time a customer makes a purchase on your Dead Concrete website.

## 🚀 **Quick Setup (5 minutes)**

### **Step 1: Create EmailJS Account**
1. Go to [https://www.emailjs.com/](https://www.emailjs.com/)
2. Sign up for a free account
3. Verify your email address

### **Step 2: Add Email Service**
1. In your EmailJS dashboard, go to **Email Services**
2. Click **Add New Service**
3. Choose **Gmail** (recommended) or your preferred email provider
4. Follow the setup instructions for your email provider
5. Copy the **Service ID** (e.g., `service_abc123`)

### **Step 3: Create Email Templates**

#### **Template 1: CEO Notification**
1. Go to **Email Templates** → **Create New Template**
2. Template ID: `ceo_notification_template`
3. Template Content:
```
Subject: 🛍️ New Order #{{order_id}} - Dead Concrete

Hello {{to_name}},

You have received a new order on your Dead Concrete website!

Order Details:
- Order ID: {{order_id}}
- Customer: {{customer_name}}
- Email: {{customer_email}}
- Phone: {{customer_phone}}
- Total: {{order_total}}
- Payment Method: {{payment_method}}
- Date: {{order_date}} at {{order_time}}

Items Ordered:
{{items_list}}

Delivery Address:
{{delivery_address}}

Tracking Number: {{tracking_number}}

Please process this order promptly.

Best regards,
Dead Concrete System
```

#### **Template 2: Customer Confirmation**
1. Create another template with ID: `customer_confirmation_template`
2. Template Content:
```
Subject: ✅ Order Confirmation #{{order_id}} - Dead Concrete

Dear {{to_name}},

Thank you for your order! Your payment has been processed successfully.

Order Details:
- Order ID: {{order_id}}
- Total: {{order_total}}
- Payment Method: {{payment_method}}
- Date: {{order_date}}

Items Ordered:
{{items_list}}

Tracking Number: {{tracking_number}}

We will process your order and send you tracking information soon.

If you have any questions, please contact us:
- Email: {{company_email}}
- Phone: {{company_phone}}

Thank you for choosing Dead Concrete!

Best regards,
Dead Concrete Team
```

### **Step 4: Get Your Keys**
1. Go to **Account** → **General**
2. Copy your **Public Key** (e.g., `user_abc123def456`)
3. Copy your **Service ID** (e.g., `service_xyz789`)
4. Copy your **Template IDs**:
   - `ceo_notification_template`
   - `customer_confirmation_template`

### **Step 5: Update Your Website**
1. Open `script.js` file
2. Find the `CONFIG` section at the top
3. Replace the placeholder values:

```javascript
const CONFIG = {
    PAYSTACK_PUBLIC_KEY: 'pk_test_12142e51c5075835d527c6251f9d7e86dd6bcfdd',
    CURRENCY: 'GHS',
    COUNTRY: 'Ghana',
    EMAILJS_SERVICE_ID: 'YOUR_SERVICE_ID', // Replace with your Service ID
    EMAILJS_TEMPLATE_ID: 'ceo_notification_template', // Replace with your CEO template ID
    EMAILJS_PUBLIC_KEY: 'YOUR_PUBLIC_KEY', // Replace with your Public Key
    CEO_EMAIL: 'Order.deadconcrete12@gmail.com' // Your email address
};
```

## ✅ **Testing**
1. Make a test purchase on your website
2. Check your email for the notification
3. Check the customer's email for the confirmation

## 🔧 **Troubleshooting**

### **No emails received?**
- Check your spam folder
- Verify your EmailJS keys are correct
- Check browser console for error messages
- Ensure your email service is properly connected in EmailJS

### **Emails going to spam?**
- Add your domain to EmailJS whitelist
- Use a professional email template
- Consider using a dedicated email service

## 💡 **Advanced Features**

### **Custom Email Templates**
You can customize the email templates with:
- Your company logo
- Brand colors
- Additional order details
- Links to order tracking

### **Multiple Recipients**
To send notifications to multiple people:
1. Create a group email address (e.g., `orders@deadconcrete.com`)
2. Set up email forwarding to multiple recipients
3. Or modify the code to send to multiple emails

### **Order Status Updates**
You can extend the system to send emails for:
- Order processing
- Shipping notifications
- Delivery confirmations

## 📞 **Support**
If you need help setting this up:
1. Check EmailJS documentation: [https://www.emailjs.com/docs/](https://www.emailjs.com/docs/)
2. EmailJS support: support@emailjs.com
3. Test your setup with small purchases first

## 🎉 **You're Done!**
Once configured, you'll receive automatic email notifications for every purchase made on your Dead Concrete website!

---

**Note:** EmailJS free tier allows 200 emails per month. For higher volume, consider upgrading to a paid plan.
