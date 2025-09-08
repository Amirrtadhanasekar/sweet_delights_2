import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../api/orderApi';
import { FaCreditCard, FaMapMarkerAlt, FaCalendarAlt, FaLock } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './Checkout.css';

const Checkout = () => {
  const { items, totalAmount, clearCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [shippingAddress, setShippingAddress] = useState({
    address: user?.address?.street || '',
    city: user?.address?.city || '',
    postalCode: user?.address?.zipCode || '',
    country: user?.address?.country || 'India',
    phone: user?.phone || '',
  });
  
  const [deliveryDate, setDeliveryDate] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');

  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
      return;
    }
    
    // Set minimum delivery date (tomorrow)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setDeliveryDate(tomorrow.toISOString().split('T')[0]);
  }, [items, navigate]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const calculateDeliveryFee = () => {
    return totalAmount >= 1000 ? 0 : 50;
  };

  const calculateTax = () => {
    return Math.round(totalAmount * 0.05);
  };

  const deliveryFee = calculateDeliveryFee();
  const tax = calculateTax();
  const finalTotal = totalAmount + deliveryFee + tax;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.phone) {
      toast.error('Please fill in all required fields');
      return;
    }
    setStep(2);
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!deliveryDate) {
      toast.error('Please select a delivery date');
      return;
    }

    setLoading(true);
    
    try {
      const orderData = {
        orderItems: items.map(item => ({
          product: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          image: item.product.images?.[0]?.url || '',
          price: item.price,
          customization: item.customization,
        })),
        shippingAddress,
        paymentMethod,
        taxPrice: tax,
        shippingPrice: deliveryFee,
        totalPrice: finalTotal,
        deliveryDate: new Date(deliveryDate),
        specialInstructions,
      };

      const response = await orderApi.createOrder(orderData, token);
      const order = response.data;

      // Handle different payment methods
      if (paymentMethod === 'Cash on Delivery') {
        clearCart();
        toast.success('Order placed successfully!');
        navigate(`/track-order/${order._id}`);
      } else {
        // For online payments, redirect to payment gateway
        // This would integrate with Razorpay or Stripe
        handleOnlinePayment(order);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const handleOnlinePayment = async (order) => {
    try {
      // Mock payment success for demo
      // In real implementation, you would integrate with Razorpay/Stripe
      await orderApi.updateOrderToPaid(order._id, {
        id: 'mock_payment_id',
        status: 'COMPLETED',
        update_time: new Date().toISOString(),
        email_address: user.email,
      }, token);

      clearCart();
      toast.success('Payment successful! Order placed.');
      navigate(`/track-order/${order._id}`);
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 14); // 2 weeks from now
    return maxDate.toISOString().split('T')[0];
  };

  if (items.length === 0) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <div className="checkout-header">
          <h1>Checkout</h1>
          <div className="progress-bar">
            <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
              <span className="step-number">1</span>
              <span className="step-label">Address</span>
            </div>
            <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
              <span className="step-number">2</span>
              <span className="step-label">Payment</span>
            </div>
          </div>
        </div>

        <div className="checkout-content">
          <div className="checkout-main">
            {step === 1 && (
              <div className="checkout-step">
                <div className="step-header">
                  <FaMapMarkerAlt />
                  <h2>Delivery Address</h2>
                </div>
                
                <form onSubmit={handleAddressSubmit} className="address-form">
                  <div className="form-group">
                    <label>Street Address *</label>
                    <textarea
                      value={shippingAddress.address}
                      onChange={(e) => setShippingAddress({
                        ...shippingAddress,
                        address: e.target.value
                      })}
                      placeholder="Enter your complete address"
                      className="form-control"
                      rows="3"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>City *</label>
                      <input
                        type="text"
                        value={shippingAddress.city}
                        onChange={(e) => setShippingAddress({
                          ...shippingAddress,
                          city: e.target.value
                        })}
                        className="form-control"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Postal Code *</label>
                      <input
                        type="text"
                        value={shippingAddress.postalCode}
                        onChange={(e) => setShippingAddress({
                          ...shippingAddress,
                          postalCode: e.target.value
                        })}
                        className="form-control"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Phone Number *</label>
                      <input
                        type="tel"
                        value={shippingAddress.phone}
                        onChange={(e) => setShippingAddress({
                          ...shippingAddress,
                          phone: e.target.value
                        })}
                        className="form-control"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Country</label>
                      <select
                        value={shippingAddress.country}
                        onChange={(e) => setShippingAddress({
                          ...shippingAddress,
                          country: e.target.value
                        })}
                        className="form-control"
                      >
                        <option value="India">India</option>
                        <option value="USA">USA</option>
                        <option value="UK">UK</option>
                      </select>
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg">
                    Continue to Payment
                  </button>
                </form>
              </div>
            )}

            {step === 2 && (
              <div className="checkout-step">
                <div className="step-header">
                  <FaCreditCard />
                  <h2>Payment & Delivery</h2>
                </div>

                <form onSubmit={handleOrderSubmit} className="payment-form">
                  <div className="form-section">
                    <h3><FaCalendarAlt /> Delivery Date</h3>
                    <div className="form-group">
                      <input
                        type="date"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        min={getMinDate()}
                        max={getMaxDate()}
                        className="form-control"
                        required
                      />
                      <small>Select your preferred delivery date (minimum 1 day notice)</small>
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>Special Instructions</h3>
                    <div className="form-group">
                      <textarea
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        placeholder="Any special delivery instructions..."
                        className="form-control"
                        rows="3"
                      />
                    </div>
                  </div>

                  <div className="form-section">
                    <h3><FaLock /> Payment Method</h3>
                    <div className="payment-methods">
                      <label className="payment-option">
                        <input
                          type="radio"
                          value="Razorpay"
                          checked={paymentMethod === 'Razorpay'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        <div className="payment-info">
                          <strong>Pay Online (Recommended)</strong>
                          <p>Credit/Debit Card, UPI, Net Banking</p>
                        </div>
                        <span className="payment-icon">💳</span>
                      </label>

                      <label className="payment-option">
                        <input
                          type="radio"
                          value="Cash on Delivery"
                          checked={paymentMethod === 'Cash on Delivery'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        <div className="payment-info">
                          <strong>Cash on Delivery</strong>
                          <p>Pay when you receive your order</p>
                        </div>
                        <span className="payment-icon">💵</span>
                      </label>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setStep(1)}
                    >
                      Back to Address
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg"
                      disabled={loading}
                    >
                      {loading ? 'Placing Order...' : `Place Order - ${formatPrice(finalTotal)}`}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          <div className="checkout-sidebar">
            <div className="order-summary">
              <h3>Order Summary</h3>
              
              <div className="summary-items">
                {items.map((item) => (
                  <div key={item._id} className="summary-item">
                    <img
                      src={item.product.images?.[0]?.url || '/placeholder-cake.jpg'}
                      alt={item.product.name}
                      className="item-image"
                    />
                    <div className="item-details">
                      <h4>{item.product.name}</h4>
                      <p>Qty: {item.quantity}</p>
                      {item.customization?.message && (
                        <p className="customization">"{item.customization.message}"</p>
                      )}
                    </div>
                    <span className="item-price">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="summary-totals">
                <div className="summary-line">
                  <span>Subtotal</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>
                <div className="summary-line">
                  <span>Delivery</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="free">FREE</span>
                    ) : (
                      formatPrice(deliveryFee)
                    )}
                  </span>
                </div>
                <div className="summary-line">
                  <span>Tax</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-line total">
                  <span>Total</span>
                  <span>{formatPrice(finalTotal)}</span>
                </div>
              </div>
            </div>

            <div className="security-info">
              <FaLock className="security-icon" />
              <div>
                <strong>Secure Checkout</strong>
                <p>Your payment information is encrypted and secure</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
