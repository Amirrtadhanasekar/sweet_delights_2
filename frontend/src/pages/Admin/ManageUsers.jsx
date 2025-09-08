import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../api/adminApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
  FaSearch, 
  FaFilter, 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaToggleOn, 
  FaToggleOff,
  FaDownload,
  FaUserPlus
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import './ManageUsers.css';

const ManageUsers = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    keyword: '',
    status: '',
    role: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const { data: usersData, isLoading, error } = useQuery(
    ['admin-users', filters],
    () => adminApi.getAllUsers(token),
    {
      keepPreviousData: true,
    }
  );

  const updateUserMutation = useMutation(
    ({ userId, userData }) => adminApi.updateUser(userId, userData, token),
    {
      onSuccess: () => {
        toast.success('User updated successfully!');
        queryClient.invalidateQueries(['admin-users']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update user');
      },
    }
  );

  const deleteUserMutation = useMutation(
    (userId) => adminApi.deleteUser(userId, token),
    {
      onSuccess: () => {
        toast.success('User deactivated successfully!');
        queryClient.invalidateQueries(['admin-users']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to deactivate user');
      },
    }
  );

  const users = usersData?.data || [];

  const handleSearch = (e) => {
    e.preventDefault();
  };

  const handleToggleUserStatus = (userId, currentStatus) => {
    updateUserMutation.mutate({
      userId,
      userData: { isActive: !currentStatus }
    });
  };

  const handleDeleteUser = (userId, userName) => {
    if (window.confirm(`Are you sure you want to deactivate user "${userName}"?`)) {
      deleteUserMutation.mutate(userId);
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    setSelectedUsers(
      selectedUsers.length === users.length 
        ? [] 
        : users.map(user => user._id)
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredUsers = users.filter(user => {
    const matchesKeyword = !filters.keyword || 
      user.name.toLowerCase().includes(filters.keyword.toLowerCase()) ||
      user.email.toLowerCase().includes(filters.keyword.toLowerCase()) ||
      user.phone?.toLowerCase().includes(filters.keyword.toLowerCase());
    
    const matchesStatus = !filters.status || 
      (filters.status === 'active' && user.isActive) ||
      (filters.status === 'inactive' && !user.isActive);
    
    const matchesRole = !filters.role || user.role === filters.role;
    
    return matchesKeyword && matchesStatus && matchesRole;
  });

  const sortedUsers = filteredUsers.sort((a, b) => {
    let aValue = a[filters.sortBy];
    let bValue = b[filters.sortBy];
    
    if (filters.sortBy === 'name') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }
    
    if (filters.sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  if (isLoading) {
    return <LoadingSpinner message="Loading users..." />;
  }

  if (error) {
    return (
      <div className="manage-users-page">
        <div className="container">
          <div className="error-message">
            <h2>Error Loading Users</h2>
            <p>Unable to load users. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="manage-users-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-left">
            <h1>User Management</h1>
            <p>Manage customer accounts and user permissions</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-outline">
              <FaDownload />
              Export Users
            </button>
            <button className="btn btn-primary">
              <FaUserPlus />
              Add User
            </button>
          </div>
        </div>

        {/* User Stats */}
        <div className="users-stats">
          <div className="stat-card">
            <div className="stat-number">{users.length}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{users.filter(u => u.isActive).length}</div>
            <div className="stat-label">Active Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{users.filter(u => !u.isActive).length}</div>
            <div className="stat-label">Inactive Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{users.filter(u => u.role === 'admin').length}</div>
            <div className="stat-label">Admins</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="users-controls">
          <div className="search-section">
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-wrapper">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search users by name, email, or phone..."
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
              <label>User Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="filter-group">
              <label>User Role</label>
              <select
                value={filters.role}
                onChange={(e) => setFilters(prev => ({ ...prev, role: e.target.value }))}
                className="filter-select"
              >
                <option value="">All Roles</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Sort By</label>
              <select
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split('-');
                  setFilters(prev => ({ ...prev, sortBy, sortOrder }));
                }}
                className="filter-select"
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
              </select>
            </div>

            <button
              className="clear-filters"
              onClick={() => setFilters({
                keyword: '',
                status: '',
                role: '',
                sortBy: 'createdAt',
                sortOrder: 'desc',
              })}
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Results Info */}
        <div className="results-info">
          <span>Showing {sortedUsers.length} of {users.length} users</span>
          {selectedUsers.length > 0 && (
            <span className="selected-info">{selectedUsers.length} users selected</span>
          )}
        </div>

        {/* Users Table */}
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === users.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedUsers.map((user) => (
                <tr key={user._id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user._id)}
                      onChange={() => handleSelectUser(user._id)}
                    />
                  </td>
                  <td>
                    <div className="user-info">
                      <img
                        src={user.avatar || '/default-avatar.png'}
                        alt={user.name}
                        className="user-avatar"
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <div className="user-details">
                        <h4>{user.name}</h4>
                        <span className="user-id">ID: {user._id.slice(-6)}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="contact-info">
                      <div className="email">{user.email}</div>
                      {user.phone && <div className="phone">{user.phone}</div>}
                    </div>
                  </td>
                  <td>
                    <span className={`role-badge ${user.role}`}>
                      {user.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td>
                    <div className="status-controls">
                      <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <button
                        onClick={() => handleToggleUserStatus(user._id, user.isActive)}
                        className={`status-toggle ${user.isActive ? 'active' : 'inactive'}`}
                        disabled={updateUserMutation.isLoading}
                        title={user.isActive ? 'Deactivate User' : 'Activate User'}
                      >
                        {user.isActive ? <FaToggleOn /> : <FaToggleOff />}
                      </button>
                    </div>
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="action-btn view"
                        title="View User Details"
                      >
                        <FaEye />
                      </button>
                      <button
                        className="action-btn edit"
                        title="Edit User"
                      >
                        <FaEdit />
                      </button>
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(user._id, user.name)}
                          className="action-btn delete"
                          title="Deactivate User"
                          disabled={deleteUserMutation.isLoading}
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {sortedUsers.length === 0 && (
            <div className="empty-users">
              <h3>No users found</h3>
              <p>No users match your current filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;
