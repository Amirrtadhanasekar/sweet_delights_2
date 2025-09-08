import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../api/adminApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
  FaCog, 
  FaSave, 
  FaStore, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt,
  FaClock,
  FaPalette,
  FaShieldAlt
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import './Settings.css';

const AdminSettings = () => {
  const { user, token } = useAuth();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    siteName: 'Sweet Delights',
    adminEmail: '',
    contactNumber: '',
    address: '',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
    taxRate: 5,
    freeShippingThreshold: 1000,
    maintenanceMode: false,
    emailNotifications: true,
    smsNotifications: false,
    themeColor: '#c87e31',
  });

  const { data: settingsData, isLoading } = useQuery(
    'admin-settings',
    () => adminApi.getSettings(token),
    {
      enabled: !!token,
      onSuccess: (data) => {
        setFormData(data.data);
      }
    }
  );

  const updateSettingsMutation = useMutation(
    (settingsData) => adminApi.updateSettings(settingsData, token),
    {
      onSuccess: () => {
        toast.success('Settings updated successfully!');
        queryClient.invalidateQueries('admin-settings');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update settings');
      },
    }
  );

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettingsMutation.mutate(formData);
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading settings..." />;
  }

  return (
    <div className="settings-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <FaCog className="page-icon" />
            <div>
              <h1>Admin Settings</h1>
              <p>Configure your cake shop settings and preferences</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="settings-form">
          {/* General Settings */}
          <div className="settings-section">
            <h2><FaStore /> General Settings</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="siteName">Site Name</label>
                <input
                  type="text"
                  id="siteName"
                  name="siteName"
                  value={formData.siteName}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="adminEmail">Admin Email</label>
                <input
                  type="email"
                  id="adminEmail"
                  name="adminEmail"
                  value={formData.adminEmail}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contactNumber">Contact Number</label>
                <input
                  type="tel"
                  id="contactNumber"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="timezone">Timezone</label>
                <select
                  id="timezone"
                  name="timezone"
                  value={formData.timezone}
                  onChange={handleInputChange}
                  className="form-control"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="America/New_York">America/New_York (EST)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                  <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address">Business Address</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="form-control"
                rows="3"
                placeholder="Enter your complete business address"
              />
            </div>
          </div>

          {/* Business Settings */}
          <div className="settings-section">
            <h2><FaEnvelope /> Business Settings</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="currency">Currency</label>
                <select
                  id="currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className="form-control"
                >
                  <option value="INR">Indian Rupee (₹)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="EUR">Euro (€)</option>
                  <option value="GBP">British Pound (£)</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="taxRate">Tax Rate (%)</label>
                <input
                  type="number"
                  id="taxRate"
                  name="taxRate"
                  value={formData.taxRate}
                  onChange={handleInputChange}
                  className="form-control"
                  min="0"
                  max="100"
                  step="0.1"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="freeShippingThreshold">Free Shipping Threshold</label>
              <input
                type="number"
                id="freeShippingThreshold"
                name="freeShippingThreshold"
                value={formData.freeShippingThreshold}
                onChange={handleInputChange}
                className="form-control"
                min="0"
              />
              <small>Orders above this amount will have free shipping</small>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="settings-section">
            <h2><FaPhone /> Notification Settings</h2>
            
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="emailNotifications"
                  checked={formData.emailNotifications}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                Email Notifications
                <small>Receive email notifications for new orders and important updates</small>
              </label>
            </div>

            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="smsNotifications"
                  checked={formData.smsNotifications}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                SMS Notifications
                <small>Receive SMS notifications for urgent order updates</small>
              </label>
            </div>
          </div>

          {/* Appearance Settings */}
          <div className="settings-section">
            <h2><FaPalette /> Appearance Settings</h2>
            
            <div className="form-group">
              <label htmlFor="themeColor">Primary Theme Color</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  id="themeColor"
                  name="themeColor"
                  value={formData.themeColor}
                  onChange={handleInputChange}
                  className="color-input"
                />
                <input
                  type="text"
                  value={formData.themeColor}
                  onChange={handleInputChange}
                  name="themeColor"
                  className="form-control color-text"
                  placeholder="#c87e31"
                />
              </div>
            </div>
          </div>

          {/* System Settings */}
          <div className="settings-section">
            <h2><FaShieldAlt /> System Settings</h2>
            
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="maintenanceMode"
                  checked={formData.maintenanceMode}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                Maintenance Mode
                <small>Enable maintenance mode to temporarily disable the website for users</small>
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={updateSettingsMutation.isLoading}
            >
              <FaSave />
              {updateSettingsMutation.isLoading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSettings;
