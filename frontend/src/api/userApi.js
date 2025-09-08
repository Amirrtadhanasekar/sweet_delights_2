import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const userApi = {
  getProfile: (token) => 
    axios.get(`${API_BASE_URL}/users/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  updateProfile: (userData, token) => 
    axios.put(`${API_BASE_URL}/users/profile`, userData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  // Cart operations
  getCart: (token) => 
    axios.get(`${API_BASE_URL}/users/cart`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  addToCart: (cartData, token) => 
    axios.post(`${API_BASE_URL}/users/cart`, cartData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  updateCartItem: (itemId, updateData, token) => 
    axios.put(`${API_BASE_URL}/users/cart/${itemId}`, updateData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  removeFromCart: (itemId, token) => 
    axios.delete(`${API_BASE_URL}/users/cart/${itemId}`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  // Wishlist operations
  getWishlist: (token) => 
    axios.get(`${API_BASE_URL}/users/wishlist`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  addToWishlist: (wishlistData, token) => 
    axios.post(`${API_BASE_URL}/users/wishlist`, wishlistData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  removeFromWishlist: (productId, token) => 
    axios.delete(`${API_BASE_URL}/users/wishlist/${productId}`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
};

export { userApi };
