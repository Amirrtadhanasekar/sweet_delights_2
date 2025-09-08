import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../api/orderApi';
import LoadingSpinner from '../../components/LoadingSpinner';
// Update your existing import to include FaCog
import { 
  FaEye, 
  FaEdit, 
  FaSearch,
  FaFilter,
  FaDownload,
  FaCheck,
  FaTruck,
  FaClock,
  FaBoxOpen,
  FaCog  // Add this line
} from 'react-icons/fa';

import toast from 'react-hot-toast';
import './Orders.css';

const AdminOrders = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    keyword: '',
    status: '',
    paymentStatus: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
  });
  
  const [showFilters, setShowFilters] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState([]);

  const { data: ordersData, isLoading, error } = useQuery(
    ['admin-orders', filters],
    () => orderApi.getAllOrders(token),
    {
      keepPreviousData: true,
    }
  );

  const updateOrderStatusMutation = useMutation(
    ({ orderId, status }) => orderApi.updateOrderStatus(orderId, { status }, token),
    {
      onSuccess: () => {
        toast.success('Order status updated successfully!');
        queryClient.invalidateQueries(['admin-orders']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update order status');
      },
    }
  );

  const markAsDeliveredMutation = useMutation(
    (orderId) => orderApi.markAsDelivered(orderId, token),
    {
      onSuccess: () => {
        toast.success('Order marked as delivered!');
        queryClient.invalidateQueries(['admin-orders']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to mark as delivered');
      },
    }
  );

  const orders = ordersData?.data || [];

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, page: 1 }));
  };

  const handleStatusUpdate = (orderId, newStatus) => {
    updateOrderStatusMutation.mutate({ orderId, status: newStatus });
  };

  const handleMarkAsDelivered = (orderId) => {
    markAsDeliveredMutation.mutate(orderId);
  };

  const handleSelectOrder = (orderId) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleSelectAll = () => {
    setSelectedOrders(
      selectedOrders.length === orders.length 
        ? [] 
        : orders.map(order => order._id)
    );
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
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending':
        return <FaClock className="status-icon pending" />;
      case 'Processing':
        return <FaBoxOpen className="status-icon processing" />;
      case 'Shipped':
        return <FaTruck className="status-icon shipped" />;
      case 'Delivered':
        return <FaCheck className="status-icon delivered" />;
      default:
        return <FaClock className="status-icon" />;
    }
  };

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  const filteredOrders = orders.filter(order => {
    const matchesKeyword = !filters.keyword || 
      order.orderNumber.toLowerCase().includes(filters.keyword.toLowerCase()) ||
      order.user?.name.toLowerCase().includes(filters.keyword.toLowerCase()) ||
      order.user?.email.toLowerCase().includes(filters.keyword.toLowerCase());
    
    const matchesStatus = !filters.status || order.orderStatus === filters.status;
    const matchesPaymentStatus = !filters.paymentStatus || 
      (filters.paymentStatus === 'paid' && order.isPaid) ||
      (filters.paymentStatus === 'pending' && !order.isPaid);
    
    return matchesKeyword && matchesStatus && matchesPaymentStatus;
  });

  if (isLoading) {
    return <LoadingSpinner message="Loading orders..." />;
  }

  if (error) {
    return (
      <div className="admin-orders-page">
        <div className="container">
          <div className="error-message">
            <h2>Error Loading Orders</h2>
            <p>Unable to load orders. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-orders-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-left">
            <h1>Orders Management</h1>
            <p>Manage customer orders and delivery status</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-outline">
              <FaDownload />
              Export Orders
            </button>
          </div>
        </div>

        {/* Orders Stats */}
        <div className="orders-stats">
          <div className="stat-card">
            <div className="stat-number">{orders.length}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{orders.filter(o => o.orderStatus === 'Pending').length}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{orders.filter(o => o.orderStatus === 'Processing').length}</div>
            <div className="stat-label">Processing</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{orders.filter(o => o.orderStatus === 'Shipped').length}</div>
            <div className="stat-label">Shipped</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{orders.filter(o => o.orderStatus === 'Delivered').length}</div>
            <div className="stat-label">Delivered</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="orders-controls">
          <div className="search-section">
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-wrapper">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search orders by ID, customer name, or email..."
                  value={filters.keyword}
                  onChange={(e) => setFilters(prev => ({ ...prev, keyword: e.target.value }))}
                  className="search-input"
                />
              </div>
              <button type="submit" className="search-btn">
                Search
              </button>
            </form>
          </div>

          <div className="filter-section">
            <button
              className="filter-toggle"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter />
              Filters
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="advanced-filters">
            <div className="filter-group">
              <label>Order Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Payment Status</label>
              <select
                value={filters.paymentStatus}
                onChange={(e) => setFilters(prev => ({ ...prev, paymentStatus: e.target.value, page: 1 }))}
                className="filter-select"
              >
                <option value="">All Payments</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Sort By</label>
              <select
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split('-');
                  setFilters(prev => ({ ...prev, sortBy, sortOrder, page: 1 }));
                }}
                className="filter-select"
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="totalPrice-desc">Highest Amount</option>
                <option value="totalPrice-asc">Lowest Amount</option>
              </select>
            </div>

            <button
              className="clear-filters"
              onClick={() => setFilters({
                keyword: '',
                status: '',
                paymentStatus: '',
                sortBy: 'createdAt',
                sortOrder: 'desc',
                page: 1,
              })}
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Results Info */}
        <div className="results-info">
          <span>Showing {filteredOrders.length} of {orders.length} orders</span>
          {selectedOrders.length > 0 && (
            <span className="selected-info">{selectedOrders.length} orders selected</span>
          )}
        </div>

        {/* Orders Table */}
        <div className="orders-table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectedOrders.length === orders.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedOrders.includes(order._id)}
                      onChange={() => handleSelectOrder(order._id)}
                    />
                  </td>
                  <td>
                    <div className="order-info">
                      <strong>#{order.orderNumber}</strong>
                      <span className="order-id">ID: {order._id.slice(-6)}</span>
                    </div>
                  </td>
                  <td>
                    <div className="customer-info">
                      <div className="customer-name">{order.user?.name}</div>
                      <div className="customer-email">{order.user?.email}</div>
                    </div>
                  </td>
                  <td>
                    <div className="date-info">
                      <div className="order-date">{formatDate(order.createdAt)}</div>
                      {order.deliveryDate && (
                        <div className="delivery-date">
                          Delivery: {new Date(order.deliveryDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="items-info">
                      <span className="items-count">{order.orderItems.length} items</span>
                      <div className="items-preview">
                        {order.orderItems.slice(0, 2).map((item, index) => (
                          <span key={index} className="item-name">
                            {item.name} x{item.quantity}
                          </span>
                        ))}
                        {order.orderItems.length > 2 && (
                          <span className="more-items">+{order.orderItems.length - 2} more</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="price-info">
                      <strong>{formatPrice(order.totalPrice)}</strong>
                    </div>
                  </td>
                  <td>
                    <span className={`payment-badge ${order.isPaid ? 'paid' : 'pending'}`}>
                      {order.isPaid ? 'Paid' : 'Pending'}
                    </span>
                    <div className="payment-method">{order.paymentMethod}</div>
                  </td>
                  <td>
                    <div className="status-info">
                      <div className="current-status">
                        {getStatusIcon(order.orderStatus)}
                        <span className={`status-text ${getStatusClass(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                      </div>
                      {order.orderStatus !== 'Delivered' && (
                        <select
                          value={order.orderStatus}
                          onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                          className="status-select"
                          disabled={updateOrderStatusMutation.isLoading}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Link
                        to={`/admin/orders/${order._id}`}
                        className="action-btn view"
                        title="View Order Details"
                      >
                        <FaEye />
                      </Link>
                      <Link
                        to={`/admin/orders/${order._id}`}
                        className="action-btn edit"
                        title="Edit Order"
                      >
                        <FaEdit />
                      </Link>
                      {order.orderStatus !== 'Delivered' && order.isPaid && (
                        <button
                          onClick={() => handleMarkAsDelivered(order._id)}
                          className="action-btn deliver"
                          title="Mark as Delivered"
                          disabled={markAsDeliveredMutation.isLoading}
                        >
                          <FaCheck />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="empty-orders">
              <h3>No orders found</h3>
              <p>No orders match your current filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
