import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const productApi = {
  getProducts: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axios.get(`${API_BASE_URL}/products?${queryString}`);
  },
  
  getProductById: (id) => 
    axios.get(`${API_BASE_URL}/products/${id}`),
  
  getCategories: () => 
    axios.get(`${API_BASE_URL}/products/categories`),
  
  createProduct: (productData, token) => 
    axios.post(`${API_BASE_URL}/products`, productData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  updateProduct: (id, productData, token) => 
    axios.put(`${API_BASE_URL}/products/${id}`, productData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  deleteProduct: (id, token) => 
    axios.delete(`${API_BASE_URL}/products/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  
  createReview: (productId, reviewData, token) => 
    axios.post(`${API_BASE_URL}/products/${productId}/reviews`, reviewData, {
      headers: { Authorization: `Bearer ${token}` }
    }),
};

export { productApi };
