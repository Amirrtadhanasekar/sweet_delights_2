import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../api/orderApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
  FaArrowLeft, 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaCreditCard,
  FaTruck,
  FaEdit,
  FaSave
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import './UpdateOrder.css';

const UpdateOrder = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [editMode, setEditMode] = useState(false);
  const [orderStatus, setOrderStatus] = useState('');
  const [notes, setNotes] = useState('');

  const { data: orderData, isLoading, error } = useQuery(
    ['order', id],
    () => orderApi.getOrderById(id, token),
    {
      enabled: !!id,
      onSuccess: (data) => {
        setOrderStatus(data.data.orderStatus);
        setNotes(data.data.notes || '');
      }
    }
  );

  const updateOrderMutation = useMutation(
    (updateData) => orderApi.updateOrderStatus(id, updateData, token),
    {
      onSuccess: () => {
        toast.success('Order updated successfully!');
        queryClient.invalidateQueries(['order', id]);
        queryClient.invalidateQueries(['admin-orders']);
        setEditMode(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update order');
      },
    }
  );

  const markAsDeliveredMutation = useMutation(
    () => orderApi.markAsDelivered(id, token),
    {
      onSuccess: () => {
        toast.success('Order marked as delivered!');
        queryClient.invalidateQueries(['order', id]);
        queryClient.invalidateQueries(['admin-orders']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to mark as delivered');
      },
    }
  );

  const handleSaveChanges = () => {
    updateOrderMutation.mutate({
      status: orderStatus,
      notes: notes,
    });
  };

  const handleMarkAsDelivered = () => {
    if (window.confirm('Are you sure you want to mark this order as delivered?')) {
      markAsDeliveredMutation.mutate();
    }
  };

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

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '#ffc107';
      case 'Processing': return '#17a2b8';
      case 'Shipped': return '#fd7e14';
      case 'Delivered': return '#28a745';
      default: return '#6c757d';
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading order details..." />;
  }

  if (error || !orderData) {
    return (
      <div className="update-order-page">
        <div className="container">
          <div className="error-message">
            <h2>Order Not Found</h2>
            <p>The order you're looking for doesn't exist.</p>
            <button className="btn btn-primary" onClick={() => navigate('/admin/orders')}>
              Back to Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  const order = orderData.data;

  return (
    <div className="update-order-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <button onClick={() => navigate(-1)} className="back-btn">
            <FaArrowLeft /> Back
          </button>
          <div className="header-content">
            <h1>Order Details</h1>
            <span className="order-number">#{order.orderNumber}</span>
          </div>
          <div className="header-actions">
            {!editMode ? (
              <button
                onClick={() => setEditMode(true)}
                className="btn btn-primary"
              >
                <FaEdit />
                Edit Order
              </button>
            ) : (
              <div className="edit-actions">
                <button
                  onClick={() => setEditMode(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveChanges}
                  className="btn btn-success"
                  disabled={updateOrderMutation.isLoading}
                >
                  <FaSave />
                  {updateOrderMutation.isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="order-detail-content">
          <div className="order-main">
            {/* Order Status Card */}
            <div className="order-status-card">
              <h2>Order Status</h2>
              <div className="status-section">
                {editMode ? (
                  <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    className="status-select-edit"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                ) : (
                  <span 
                    className="status-badge-large"
                    style={{ backgroundColor: getStatusColor(order.orderStatus) }}
                  >
                    {order.orderStatus}
                  </span>
                )}
                <div className="status-dates">
                  <p><strong>Order Placed:</strong> {formatDate(order.createdAt)}</p>
                  {order.deliveryDate && (
                    <p><strong>Expected Delivery:</strong> {formatDate(order.deliveryDate)}</p>
                  )}
                  {order.deliveredAt && (
                    <p><strong>Delivered On:</strong> {formatDate(order.deliveredAt)}</p>
                  )}
                </div>
              </div>
              
              {order.orderStatus !== 'Delivered' && order.isPaid && !editMode && (
                <button
                  onClick={handleMarkAsDelivered}
                  className="btn btn-success"
                  disabled={markAsDeliveredMutation.isLoading}
                >
                  <FaTruck />
                  {markAsDeliveredMutation.isLoading ? 'Processing...' : 'Mark as Delivered'}
                </button>
              )}
            </div>

            {/* Customer Information */}
            <div className="customer-info-card">
              <h2>Customer Information</h2>
              <div className="customer-details">
                <div className="customer-item">
                  <FaUser className="customer-icon" />
                  <div>
                    <strong>Name:</strong>
                    <span>{order.user?.name}</span>
                  </div>
                </div>
                <div className="customer-item">
                  <FaEnvelope className="customer-icon" />
                  <div>
                    <strong>Email:</strong>
                    <span>{order.user?.email}</span>
                  </div>
                </div>
                {order.shippingAddress?.phone && (
                  <div className="customer-item">
                    <FaPhone className="customer-icon" />
                    <div>
                      <strong>Phone:</strong>
                      <span>{order.shippingAddress.phone}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="shipping-card">
              <h2><FaMapMarkerAlt /> Shipping Address</h2>
              <div className="address-details">
                <p>{order.shippingAddress?.address}</p>
                <p>{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}</p>
                <p>{order.shippingAddress?.country}</p>
              </div>
            </div>

            {/* Order Items */}
            <div className="order-items-card">
              <h2>Order Items</h2>
              <div className="items-list">
                {order.orderItems?.map((item, index) => (
                  <div key={index} className="order-item">
                    <img
                      src={item.image || '/placeholder-cake.jpg'}
                      alt={item.name}
                      className="item-image"
                    />
                    <div className="item-details">
                      <h3>{item.name}</h3>
                      <div className="item-info">
                        <span className="quantity">Qty: {item.quantity}</span>
                        <span className="price">Price: {formatPrice(item.price)}</span>
                      </div>
                      {item.customization && (
                        <div className="customization">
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

            {/* Admin Notes */}
            <div className="notes-card">
              <h2>Admin Notes</h2>
              {editMode ? (
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this order..."
                  className="notes-textarea"
                  rows="4"
                />
              ) : (
                <div className="notes-display">
                  {notes || <em>No notes added</em>}
                </div>
              )}
            </div>

            {/* Special Instructions */}
            {order.specialInstructions && (
              <div className="instructions-card">
                <h2>Special Instructions</h2>
                <p>{order.specialInstructions}</p>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="order-sidebar">
            {/* Payment Information */}
            <div className="payment-card">
              <h3><FaCreditCard /> Payment Information</h3>
              <div className="payment-details">
                <div className="payment-item">
                  <strong>Method:</strong>
                  <span>{order.paymentMethod}</span>
                </div>
                <div className="payment-item">
                  <strong>Status:</strong>
                  <span className={`payment-status ${order.isPaid ? 'paid' : 'pending'}`}>
                    {order.isPaid ? 'Paid' : 'Pending'}
                  </span>
                </div>
                {order.paidAt && (
                  <div className="payment-item">
                    <strong>Paid On:</strong>
                    <span>{formatDate(order.paidAt)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="summary-card">
              <h3>Order Summary</h3>
              <div className="summary-details">
                <div className="summary-item">
                  <span>Subtotal:</span>
                  <span>{formatPrice(order.totalPrice - order.taxPrice - order.shippingPrice)}</span>
                </div>
                <div className="summary-item">
                  <span>Delivery Fee:</span>
                  <span>{order.shippingPrice === 0 ? 'FREE' : formatPrice(order.shippingPrice)}</span>
                </div>
                <div className="summary-item">
                  <span>Tax:</span>
                  <span>{formatPrice(order.taxPrice)}</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-item total">
                  <span>Total:</span>
                  <span>{formatPrice(order.totalPrice)}</span>
                </div>
              </div>
            </div>

            {/* Order Timeline */}
            <div className="timeline-card">
              <h3><FaCalendarAlt /> Order Timeline</h3>
              <div className="timeline">
                <div className="timeline-item completed">
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <strong>Order Placed</strong>
                    <small>{formatDate(order.createdAt)}</small>
                  </div>
                </div>
                {order.isPaid && (
                  <div className="timeline-item completed">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <strong>Payment Received</strong>
                      <small>{order.paidAt && formatDate(order.paidAt)}</small>
                    </div>
                  </div>
                )}
                {(['Processing', 'Shipped', 'Delivered'].includes(order.orderStatus)) && (
                  <div className="timeline-item completed">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <strong>Order Processing</strong>
                      <small>{formatDate(order.updatedAt)}</small>
                    </div>
                  </div>
                )}
                {(['Shipped', 'Delivered'].includes(order.orderStatus)) && (
                  <div className="timeline-item completed">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <strong>Order Shipped</strong>
                      <small>{formatDate(order.updatedAt)}</small>
                    </div>
                  </div>
                )}
                {order.orderStatus === 'Delivered' && (
                  <div className="timeline-item completed">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <strong>Order Delivered</strong>
                      <small>{order.deliveredAt && formatDate(order.deliveredAt)}</small>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateOrder;
