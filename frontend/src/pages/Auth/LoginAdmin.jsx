import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaShieldAlt, FaCogs } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './LoginAdmin.css';

const LoginAdmin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await login(formData, true); // true indicates admin login
      navigate('/admin/dashboard');
    } catch (error) {
      // Error handling is done in the auth context
    }
  };

  return (
    <div className="admin-auth-page">
      <div className="admin-auth-container">
        <div className="admin-auth-left">
          <div className="admin-brand">
            <FaShieldAlt className="admin-icon" />
            <h1>Admin Portal</h1>
            <p>Sweet Delights Management System</p>
          </div>
          
          <div className="admin-features">
            <div className="admin-feature">
              <FaCogs className="feature-icon" />
              <div>
                <h3>Dashboard Overview</h3>
                <p>Monitor sales, orders, and analytics</p>
              </div>
            </div>
            <div className="admin-feature">
              <span className="feature-icon">📦</span>
              <div>
                <h3>Product Management</h3>
                <p>Add, edit, and manage cake inventory</p>
              </div>
            </div>
            <div className="admin-feature">
              <span className="feature-icon">👥</span>
              <div>
                <h3>User Management</h3>
                <p>Manage customers and orders</p>
              </div>
            </div>
          </div>
        </div>

        <div className="admin-auth-right">
          <div className="admin-form-container">
            <div className="admin-header">
              <h2>Admin Login</h2>
              <p>Access the management dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-group">
                <label htmlFor="email">Admin Email</label>
                <div className="input-wrapper">
                  <FaUser className="input-icon" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter admin email"
                    className="form-control admin-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="input-wrapper">
                  <FaLock className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter admin password"
                    className="form-control admin-input"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="admin-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner-small"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    <FaShieldAlt />
                    Admin Sign In
                  </>
                )}
              </button>
            </form>

            <div className="admin-info">
              <div className="info-card">
                <h4>Admin Credentials</h4>
                <p><strong>Email:</strong> admin@sweetdelights.com</p>
                <p><strong>Password:</strong> admin123</p>
                <small>Demo credentials for testing</small>
              </div>
            </div>

            <div className="admin-footer">
              <Link to="/login" className="user-login-link">
                ← Back to User Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginAdmin;
