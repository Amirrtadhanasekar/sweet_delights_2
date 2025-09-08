import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../api/orderApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
  FaArrowLeft, 
  FaCheckCircle, 
  FaClock, 
  FaTruck, 
  FaBox,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaCreditCard,
  FaPhone
} from 'react-icons/fa';
import './TrackOrder.css';

const TrackOrder = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const { data: orderData, isLoading, error } = useQuery(
    ['order', id],
    () => orderApi.getOrderById(id, token),
    {
      enabled: !!id && !!token,
    }
  );

  const order = orderData?.data;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getOrderSteps = () => {
    const steps = [
      { 
        key: 'Pending', 
        label: 'Order Placed', 
        icon: FaBox,
        description: 'Your order has been received'
      },
      { 
        key: 'Processing', 
        label: 'Preparing', 
        icon: FaClock,
        description: 'Your cake is being prepared'
      },
      { 
        key: 'Shipped', 
        label: 'Out for Delivery', 
        icon: FaTruck,
        description: 'Your order is on the way'
      },
      { 
        key: 'Delivered', 
        label: 'Delivered', 
        icon: FaCheckCircle,
        description: 'Order delivered successfully'
      },
    ];

    const currentStepIndex = steps.findIndex(step => step.key === order?.orderStatus);
    
    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentStepIndex,
      active: index === currentStepIndex,
    }));
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading order details..." />;
  }

  if (error || !order) {
    return (
      <div className="track-order-page">
        <div className="container">
          <div className="error-message">
            <h2>Order Not Found</h2>
            <p>The order you're looking for doesn't exist or you don't have permission to view it.</p>
            <button className="btn btn-primary" onClick={() => navigate('/orders')}>
              <FaArrowLeft /> Back to Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  const orderSteps = getOrderSteps();

  return (
    <div className="track-order-page">
      <div className="container">
        <div className="page-header">
          <button onClick={() => navigate(-1)} className="back-btn">
            <FaArrowLeft /> Back
          </button>
          <div className="header-content">
            <h1>Track Your Order</h1>
            <p>Order #{order.orderNumber}</p>
          </div>
        </div>

        <div className="track-content">
          <div className="track-main">
            {/* Order Status Timeline */}
            <div className="status-timeline">
              <h2>Order Status</h2>
              <div className="timeline">
                {orderSteps.map((step, index) => {
                  const IconComponent = step.icon;
                  return (
                    <div 
                      key={step.key} 
                      className={`timeline-step ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}`}
                    >
                      <div className="step-icon">
                        <IconComponent />
                      </div>
                      <div className="step-content">
                        <h3>{step.label}</h3>
                        <p>{step.description}</p>
                        {step.active && order.updatedAt && (
                          <small>Updated: {formatDate(order.updatedAt)}</small>
                        )}
                      </div>
                      {index < orderSteps.length - 1 && (
                        <div className={`step-connector ${step.completed ? 'completed' : ''}`}></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Items */}
            <div className="order-items-section">
              <h2>Order Items</h2>
              <div className="items-list">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="order-item">
                    <img
                      src={item.image || '/placeholder-cake.jpg'}
                      alt={item.name}
                      className="item-image"
                    />
                    <div className="item-details">
                      <h3>{item.name}</h3>
                      <p className="item-quantity">Quantity: {item.quantity}</p>
                      <p className="item-price">Price: {formatPrice(item.price)}</p>
                      {item.customization && (
                        <div className="customization-details">
                          {item.customization.message && (
                            <p><strong>Message:</strong> "{item.customization.message}"</p>
                          )}
                          {item.customization.flavor && (
                            <p><strong>Flavor:</strong> {item.customization.flavor}</p>
                          )}
                          {item.customization.color && (
                            <p><strong>Color:</strong> {item.customization.color}</p>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="item-total">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Special Instructions */}
            {order.specialInstructions && (
              <div className="special-instructions">
                <h3>Special Instructions</h3>
                <p>{order.specialInstructions}</p>
              </div>
            )}
          </div>

          <div className="track-sidebar">
            {/* Order Summary */}
            <div className="order-summary-card">
              <h3>Order Summary</h3>
              
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(order.totalPrice - order.taxPrice - order.shippingPrice)}</span>
              </div>
              
              <div className="summary-row">
                <span>Delivery Fee</span>
                <span>{order.shippingPrice === 0 ? 'FREE' : formatPrice(order.shippingPrice)}</span>
              </div>
              
              <div className="summary-row">
                <span>Tax</span>
                <span>{formatPrice(order.taxPrice)}</span>
              </div>
              
              <div className="summary-divider"></div>
              
              <div className="summary-row total">
                <span>Total</span>
                <span>{formatPrice(order.totalPrice)}</span>
              </div>
            </div>

            {/* Delivery Information */}
            <div className="delivery-info-card">
              <h3><FaMapMarkerAlt /> Delivery Address</h3>
              <div className="address">
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                <p>{order.shippingAddress.country}</p>
                <p><FaPhone /> {order.shippingAddress.phone}</p>
              </div>
            </div>

            {/* Delivery Date */}
            <div className="delivery-date-card">
              <h3><FaCalendarAlt /> Delivery Information</h3>
              <div className="delivery-details">
                <p><strong>Expected Delivery:</strong></p>
                <p className="delivery-date">{formatDate(order.deliveryDate)}</p>
                {order.orderStatus === 'Delivered' && order.deliveredAt && (
                  <p className="delivered-date">
                    <strong>Delivered on:</strong> {formatDate(order.deliveredAt)}
                  </p>
                )}
              </div>
            </div>

            {/* Payment Information */}
            <div className="payment-info-card">
              <h3><FaCreditCard /> Payment Details</h3>
              <div className="payment-details">
                <p><strong>Method:</strong> {order.paymentMethod}</p>
                <p><strong>Status:</strong> 
                  <span className={`payment-status ${order.isPaid ? 'paid' : 'pending'}`}>
                    {order.isPaid ? 'Paid' : 'Pending'}
                  </span>
                </p>
                {order.paidAt && (
                  <p><strong>Paid on:</strong> {formatDate(order.paidAt)}</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="order-actions">
              {!order.isPaid && order.paymentMethod !== 'Cash on Delivery' && (
                <button className="btn btn-primary">
                  Complete Payment
                </button>
              )}
              {order.orderStatus === 'Delivered' && (
                <button className="btn btn-secondary">
                  Reorder Items
                </button>
              )}
              <button className="btn btn-outline">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;
