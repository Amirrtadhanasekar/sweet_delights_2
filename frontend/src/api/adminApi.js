import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const adminApi = {
  getDashboardStats: (token) => 
    axios.get(`${API_BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  // User management
  getAllUsers: (token) => 
    axios.get(`${API_BASE_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  getUserById: (id, token) => 
    axios.get(`${API_BASE_URL}/admin/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  updateUser: (id, userData, token) => 
    axios.put(`${API_BASE_URL}/admin/users/${id}`, userData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  deleteUser: (id, token) => 
    axios.delete(`${API_BASE_URL}/admin/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
};

export { adminApi };
