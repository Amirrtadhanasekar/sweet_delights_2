import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const orderApi = {
  createOrder: (orderData, token) => 
    axios.post(`${API_BASE_URL}/orders`, orderData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  getOrderById: (id, token) => 
    axios.get(`${API_BASE_URL}/orders/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  getMyOrders: (token) => 
    axios.get(`${API_BASE_URL}/orders/myorders`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  updateOrderToPaid: (id, paymentResult, token) => 
    axios.put(`${API_BASE_URL}/orders/${id}/pay`, paymentResult, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  // Admin operations
  getAllOrders: (token) => 
    axios.get(`${API_BASE_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  updateOrderStatus: (id, statusData, token) => 
    axios.put(`${API_BASE_URL}/orders/${id}/status`, statusData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  markAsDelivered: (id, token) => 
    axios.put(`${API_BASE_URL}/orders/${id}/deliver`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }),
};

export { orderApi };
