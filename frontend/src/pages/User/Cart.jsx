import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import CartItem from '../../components/CartItem';
import LoadingSpinner from '../../components/LoadingSpinner';
import { FaShoppingCart, FaArrowRight, FaTrash } from 'react-icons/fa';
import './Cart.css';

const Cart = () => {
  const { items, totalAmount, totalItems, loading, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleClearCart = () => {
    clearCart();
    setShowClearConfirm(false);
  };

  const calculateDeliveryFee = () => {
    return totalAmount >= 1000 ? 0 : 50;
  };

  const calculateTax = () => {
    return Math.round(totalAmount * 0.05); // 5% tax
  };

  const deliveryFee = calculateDeliveryFee();
  const tax = calculateTax();
  const finalTotal = totalAmount + deliveryFee + tax;

  if (!isAuthenticated) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="auth-required">
            <FaShoppingCart className="cart-icon" />
            <h2>Please Login</h2>
            <p>You need to login to view your cart items.</p>
            <Link to="/login" className="btn btn-primary">
              Login Now
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner message="Loading your cart..." />;
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="page-header">
          <h1>Your Shopping Cart</h1>
          <span className="item-count">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-content">
              <FaShoppingCart className="empty-icon" />
              <h2>Your cart is empty</h2>
              <p>Looks like you haven't added any delicious cakes to your cart yet!</p>
              <Link to="/products" className="btn btn-primary">
                Start Shopping <FaArrowRight />
              </Link>
            </div>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              <div className="cart-header">
                <h2>Items in Cart</h2>
                {items.length > 1 && (
                  <button
                    className="clear-cart-btn"
                    onClick={() => setShowClearConfirm(true)}
                  >
                    <FaTrash />
                    Clear Cart
                  </button>
                )}
              </div>

              <div className="items-list">
                {items.map((item) => (
                  <CartItem key={item._id} item={item} />
                ))}
              </div>
            </div>

            <div className="cart-summary">
              <div className="summary-card">
                <h3>Order Summary</h3>
                
                <div className="summary-line">
                  <span>Subtotal ({totalItems} items)</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>
                
                <div className="summary-line">
                  <span>Delivery Fee</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="free-delivery">FREE</span>
                    ) : (
                      formatPrice(deliveryFee)
                    )}
                  </span>
                </div>
                
                <div className="summary-line">
                  <span>Tax (5%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                
                <div className="summary-divider"></div>
                
                <div className="summary-line total">
                  <span>Total</span>
                  <span>{formatPrice(finalTotal)}</span>
                </div>

                {deliveryFee > 0 && (
                  <div className="delivery-notice">
                    <p>Add {formatPrice(1000 - totalAmount)} more for free delivery!</p>
                  </div>
                )}

                <button
                  className="checkout-btn"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout <FaArrowRight />
                </button>

                <div className="continue-shopping">
                  <Link to="/products">
                    ← Continue Shopping
                  </Link>
                </div>
              </div>

              <div className="cart-features">
                <div className="feature-item">
                  <span className="feature-icon">🚚</span>
                  <div>
                    <strong>Fast Delivery</strong>
                    <p>Same day delivery available</p>
                  </div>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">🔒</span>
                  <div>
                    <strong>Secure Payment</strong>
                    <p>Your payment info is safe</p>
                  </div>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">🎂</span>
                  <div>
                    <strong>Fresh & Quality</strong>
                    <p>Made fresh daily</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clear Cart Confirmation Modal */}
        {showClearConfirm && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Clear Cart</h3>
              <p>Are you sure you want to remove all items from your cart?</p>
              <div className="modal-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowClearConfirm(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={handleClearCart}
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
