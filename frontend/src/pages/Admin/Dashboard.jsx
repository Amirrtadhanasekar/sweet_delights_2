import React from 'react';
import { useQuery } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../api/adminApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
  FaUsers, 
  FaShoppingBag, 
  FaDollarSign, 
  FaBirthdayCake,
  FaArrowUp,        // Fixed: Use FaArrowUp instead of FaTrendingUp
  FaArrowDown,      // Fixed: Use FaArrowDown instead of FaTrendingDown
  FaEye,
  FaEdit
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const { token } = useAuth();

  const { data: statsData, isLoading, error } = useQuery(
    'dashboard-stats',
    () => adminApi.getDashboardStats(token),
    {
      enabled: !!token,
      refetchInterval: 30000,
    }
  );

  const stats = statsData?.data;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="container">
          <div className="error-message">
            <h2>Error Loading Dashboard</h2>
            <p>Unable to load dashboard data. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div className="header-content">
            <h1>Admin Dashboard</h1>
            <p>Welcome back! Here's what's happening with Sweet Delights today.</p>
          </div>
          <div className="header-date">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-grid">
          <div className="stat-card users">
            <div className="stat-icon">
              <FaUsers />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats?.totalUsers || 0}</div>
              <div className="stat-label">Total Users</div>
              <div className="stat-change">
                <span className="active-users">{stats?.activeUsers || 0} active</span>
              </div>
            </div>
          </div>

          <div className="stat-card orders">
            <div className="stat-icon">
              <FaShoppingBag />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats?.totalOrders || 0}</div>
              <div className="stat-label">Total Orders</div>
              <div className="stat-change">
                <span className="pending-orders">{stats?.pendingOrders || 0} pending</span>
              </div>
            </div>
          </div>

          <div className="stat-card revenue">
            <div className="stat-icon">
              <FaDollarSign />
            </div>
            <div className="stat-content">
              <div className="stat-number">{formatPrice(stats?.totalRevenue || 0)}</div>
              <div className="stat-label">Total Revenue</div>
              <div className="stat-change">
                <FaArrowUp className="trend-up" />
                <span>This month: {formatPrice(stats?.monthlyRevenue || 0)}</span>
              </div>
            </div>
          </div>

          <div className="stat-card products">
            <div className="stat-icon">
              <FaBirthdayCake />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats?.totalProducts || 0}</div>
              <div className="stat-label">Total Products</div>
              <div className="stat-change">
                <span className="delivered-orders">{stats?.deliveredOrders || 0} delivered</span>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          {/* Recent Orders */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Orders</h2>
              <Link to="/admin/orders" className="view-all-btn">
                View All Orders
              </Link>
            </div>
            
            <div className="orders-table">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Total</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recentOrders?.map((order) => (
                    <tr key={order._id}>
                      <td>#{order.orderNumber}</td>
                      <td>
                        <div className="customer-info">
                          <span className="customer-name">{order.user?.name}</span>
                          <span className="customer-email">{order.user?.email}</span>
                        </div>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>
                        <span className={`status-badge ${order.orderStatus.toLowerCase()}`}>
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="price">{formatPrice(order.totalPrice)}</td>
                      <td>
                        <div className="action-buttons">
                          <Link 
                            to={`/admin/orders/${order._id}`} 
                            className="action-btn view"
                            title="View Order"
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
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {(!stats?.recentOrders || stats.recentOrders.length === 0) && (
                <div className="empty-table">
                  <p>No recent orders found</p>
                </div>
              )}
            </div>
          </div>

          {/* Top Products */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Top Selling Products</h2>
              <Link to="/admin/products" className="view-all-btn">
                Manage Products
              </Link>
            </div>
            
            <div className="top-products">
              {stats?.topProducts?.map((product, index) => (
                <div key={product._id} className="product-item">
                  <div className="product-rank">#{index + 1}</div>
                  <div className="product-info">
                    <h4>{product.name}</h4>
                    <div className="product-stats">
                      <span className="sold-count">{product.totalSold} sold</span>
                      <span className="revenue">{formatPrice(product.revenue)}</span>
                    </div>
                  </div>
                  <div className="product-trend">
                    <FaArrowUp className="trend-icon" />
                  </div>
                </div>
              ))}
              
              {(!stats?.topProducts || stats.topProducts.length === 0) && (
                <div className="empty-products">
                  <p>No product data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/admin/add-product" className="action-card add-product">
              <div className="action-icon">
                <FaBirthdayCake />
              </div>
              <div className="action-content">
                <h3>Add New Product</h3>
                <p>Add a new cake to your inventory</p>
              </div>
            </Link>

            <Link to="/admin/orders" className="action-card manage-orders">
              <div className="action-icon">
                <FaShoppingBag />
              </div>
              <div className="action-content">
                <h3>Manage Orders</h3>
                <p>View and update order status</p>
              </div>
            </Link>

            <Link to="/admin/users" className="action-card manage-users">
              <div className="action-icon">
                <FaUsers />
              </div>
              <div className="action-content">
                <h3>Manage Users</h3>
                <p>View and manage customer accounts</p>
              </div>
            </Link>

            <Link to="/admin/products" className="action-card manage-products">
              <div className="action-icon">
                <FaBirthdayCake />
              </div>
              <div className="action-content">
                <h3>Manage Products</h3>
                <p>Edit existing cake products</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
