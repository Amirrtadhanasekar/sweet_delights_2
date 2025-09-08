import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const authApi = {
  register: (userData) => 
    axios.post(`${API_BASE_URL}/auth/register`, userData),
  
  login: (credentials, isAdmin = false) => {
    const endpoint = isAdmin ? '/auth/admin/login' : '/auth/login';
    return axios.post(`${API_BASE_URL}${endpoint}`, credentials);
  },
};

export { authApi };
