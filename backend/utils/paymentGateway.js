const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createStripePaymentIntent = async (amount, currency = 'inr') => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Convert to paise
      currency,
      metadata: { integration_check: 'accept_a_payment' },
    });
    return paymentIntent;
  } catch (error) {
    throw new Error(error.message);
  }
};

const createRazorpayOrder = async (amount, currency = 'INR') => {
  try {
    const order = await razorpay.orders.create({
      amount: amount * 100, // Convert to paise
      currency,
      receipt: `receipt_${Date.now()}`,
    });
    return order;
  } catch (error) {
    throw new Error(error.message);
  }
};

const verifyRazorpayPayment = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const crypto = require('crypto');
  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
                                   .update(body.toString())
                                   .digest('hex');
  
  return expectedSignature === razorpaySignature;
};

module.exports = {
  createStripePaymentIntent,
  createRazorpayOrder,
  verifyRazorpayPayment,
};
