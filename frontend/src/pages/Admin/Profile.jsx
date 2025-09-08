import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useMutation, useQueryClient } from 'react-query';
import { adminApi } from '../../api/adminApi';
import { 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaLock, 
  FaSave,
  FaCamera,
  FaShieldAlt
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import './Profile.css';

const AdminProfile = () => {
  const { user, token, updateUser } = useAuth();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [showPasswordSection, setShowPasswordSection] = useState(false);

  const updateProfileMutation = useMutation(
    (profileData) => adminApi.updateProfile(profileData, token),
    {
      onSuccess: (data) => {
        toast.success('Profile updated successfully!');
        updateUser(data.data);
        queryClient.invalidateQueries('user-profile');
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }));
        setShowPasswordSection(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update profile');
      },
    }
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatar(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.email) {
      toast.error('Name and email are required');
      return;
    }
    
    if (showPasswordSection) {
      if (!formData.currentPassword) {
        toast.error('Current password is required to change password');
        return;
      }
      
      if (formData.newPassword.length < 6) {
        toast.error('New password must be at least 6 characters');
        return;
      }
      
      if (formData.newPassword !== formData.confirmPassword) {
        toast.error('New passwords do not match');
        return;
      }
    }

    const profileData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      avatar: avatar,
    };

    if (showPasswordSection && formData.newPassword) {
      profileData.currentPassword = formData.currentPassword;
      profileData.newPassword = formData.newPassword;
    }

    updateProfileMutation.mutate(profileData);
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <FaShieldAlt className="page-icon" />
            <div>
              <h1>Admin Profile</h1>
              <p>Manage your account settings and preferences</p>
            </div>
          </div>
        </div>

        <div className="profile-content">
          <div className="profile-sidebar">
            <div className="avatar-section">
              <div className="avatar-container">
                <img
                  src={avatar || '/default-avatar.png'}
                  alt="Profile Avatar"
                  className="avatar-image"
                  onError={(e) => {
                    e.target.src = '/default-avatar.png';
                  }}
                />
                <label htmlFor="avatar-upload" className="avatar-upload-btn">
                  <FaCamera />
                </label>
                <input
                  type="file"
                  id="avatar-upload"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="avatar-upload-input"
                />
              </div>
              <div className="user-info">
                <h3>{user?.name}</h3>
                <p className="user-role">Administrator</p>
                <p className="user-email">{user?.email}</p>
              </div>
            </div>

            <div className="account-stats">
              <div className="stat-item">
                <span className="stat-number">Admin</span>
                <span className="stat-label">Role</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">
                  {new Date(user?.createdAt).toLocaleDateString()}
                </span>
                <span className="stat-label">Member Since</span>
              </div>
            </div>
          </div>

          <div className="profile-main">
            <form onSubmit={handleSubmit} className="profile-form">
              {/* Basic Information */}
              <div className="form-section">
                <h2><FaUser /> Basic Information</h2>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="form-control"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="form-control"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>

              {/* Password Section */}
              <div className="form-section">
                <div className="section-header">
                  <h2><FaLock /> Password Settings</h2>
                  <button
                    type="button"
                    onClick={() => setShowPasswordSection(!showPasswordSection)}
                    className="toggle-password-btn"
                  >
                    {showPasswordSection ? 'Cancel' : 'Change Password'}
                  </button>
                </div>

                {showPasswordSection && (
                  <div className="password-fields">
                    <div className="form-group">
                      <label htmlFor="currentPassword">Current Password</label>
                      <input
                        type="password"
                        id="currentPassword"
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Enter your current password"
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="newPassword">New Password</label>
                        <input
                          type="password"
                          id="newPassword"
                          name="newPassword"
                          value={formData.newPassword}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter new password"
                        />
                        <small>Password must be at least 6 characters</small>
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm New Password</label>
                        <input
                          type="password"
                          id="confirmPassword"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Confirm new password"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Form Actions */}
              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={updateProfileMutation.isLoading}
                >
                  <FaSave />
                  {updateProfileMutation.isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
