import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../api/orderApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { FaEye, FaShoppingBag, FaClock, FaCheckCircle, FaTruck,FaCog } from 'react-icons/fa';
import './Orders.css';

const Orders = () => {
  const { token } = useAuth();

  const { data: ordersData, isLoading, error } = useQuery(
    'my-orders',
    () => orderApi.getMyOrders(token),
    {
      enabled: !!token,
    }
  );

  const orders = ordersData?.data || [];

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
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending':
        return <FaClock className="status-icon pending" />;
      case 'Processing':
        return <FaCog className="status-icon processing" />;
      case 'Shipped':
        return <FaTruck className="status-icon shipped" />;
      case 'Delivered':
        return <FaCheckCircle className="status-icon delivered" />;
      default:
        return <FaClock className="status-icon" />;
    }
  };

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading your orders..." />;
  }

  if (error) {
    return (
      <div className="orders-page">
        <div className="container">
          <div className="error-message">
            <h2>Error Loading Orders</h2>
            <p>Unable to load your orders. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <FaShoppingBag className="page-icon" />
            <div>
              <h1>My Orders</h1>
              <p>Track and manage your cake orders</p>
            </div>
          </div>
          <div className="orders-count">
            {orders.length} order{orders.length !== 1 ? 's' : ''}
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="empty-orders">
            <div className="empty-content">
              <FaShoppingBag className="empty-icon" />
              <h2>No orders yet</h2>
              <p>You haven't placed any orders. Start shopping for delicious cakes!</p>
              <Link to="/products" className="btn btn-primary">
                Start Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order.orderNumber}</h3>
                    <p className="order-date">Placed on {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="order-status">
                    {getStatusIcon(order.orderStatus)}
                    <span className={`status-text ${getStatusClass(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                <div className="order-items">
                  {order.orderItems.slice(0, 3).map((item, index) => (
                    <div key={index} className="order-item">
                      <img
                        src={item.image || '/placeholder-cake.jpg'}
                        alt={item.name}
                        className="item-image"
                      />
                      <div className="item-details">
                        <h4>{item.name}</h4>
                        <p>Quantity: {item.quantity}</p>
                        {item.customization?.message && (
                          <p className="customization">"{item.customization.message}"</p>
                        )}
                      </div>
                      <span className="item-price">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                  {order.orderItems.length > 3 && (
                    <div className="more-items">
                      +{order.orderItems.length - 3} more item{order.orderItems.length - 3 !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>

                <div className="order-summary">
                  <div className="summary-row">
                    <span>Total Amount:</span>
                    <span className="total-amount">{formatPrice(order.totalPrice)}</span>
                  </div>
                  {order.deliveryDate && (
                    <div className="summary-row">
                      <span>Delivery Date:</span>
                      <span>{formatDate(order.deliveryDate)}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>Payment:</span>
                    <span className={`payment-status ${order.isPaid ? 'paid' : 'pending'}`}>
                      {order.isPaid ? 'Paid' : 'Pending'}
                    </span>
                  </div>
                </div>

                <div className="order-actions">
                  <Link to={`/track-order/${order._id}`} className="btn btn-primary btn-sm">
                    <FaEye />
                    View Details
                  </Link>
                  {!order.isPaid && order.paymentMethod !== 'Cash on Delivery' && (
                    <button className="btn btn-secondary btn-sm">
                      Pay Now
                    </button>
                  )}
                  {order.orderStatus === 'Delivered' && (
                    <button className="btn btn-outline btn-sm">
                      Reorder
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
