import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/User/Home';
import Products from './pages/User/Products';
import ProductDetail from './pages/User/ProductDetail';
import Cart from './pages/User/Cart';
import Checkout from './pages/User/Checkout';
import Wishlist from './pages/User/Wishlist';
import Orders from './pages/User/Orders';
import TrackOrder from './pages/User/TrackOrder';

// Auth Pages
import LoginUser from './pages/Auth/LoginUser';
import SignupUser from './pages/Auth/SignupUser';
import LoginAdmin from './pages/Auth/LoginAdmin';

// Admin Pages
import Dashboard from './pages/Admin/Dashboard';
import AdminProducts from './pages/Admin/Products';
import AddProduct from './pages/Admin/AddProduct';
import UpdateProduct from './pages/Admin/UpdateProduct';
import AdminOrders from './pages/Admin/Orders';
import UpdateOrder from './pages/Admin/UpdateOrder';
import ManageUsers from './pages/Admin/ManageUsers';

import './styles/global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Router>
              <div className="App">
                <Navbar />
                <main className="main-content">
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/login" element={<LoginUser />} />
                    <Route path="/signup" element={<SignupUser />} />
                    <Route path="/admin/login" element={<LoginAdmin />} />

                    {/* Protected User Routes */}
                    <Route path="/cart" element={
                      <ProtectedRoute>
                        <Cart />
                      </ProtectedRoute>
                    } />
                    <Route path="/checkout" element={
                      <ProtectedRoute>
                        <Checkout />
                      </ProtectedRoute>
                    } />
                    <Route path="/wishlist" element={
                      <ProtectedRoute>
                        <Wishlist />
                      </ProtectedRoute>
                    } />
                    <Route path="/orders" element={
                      <ProtectedRoute>
                        <Orders />
                      </ProtectedRoute>
                    } />
                    <Route path="/track-order/:id" element={
                      <ProtectedRoute>
                        <TrackOrder />
                      </ProtectedRoute>
                    } />

                    {/* Protected Admin Routes */}
                    <Route path="/admin/dashboard" element={
                      <ProtectedRoute adminOnly>
                        <Dashboard />
                      </ProtectedRoute>
                    } />
                    <Route path="/admin/products" element={
                      <ProtectedRoute adminOnly>
                        <AdminProducts />
                      </ProtectedRoute>
                    } />
                    <Route path="/admin/add-product" element={
                      <ProtectedRoute adminOnly>
                        <AddProduct />
                      </ProtectedRoute>
                    } />
                    <Route path="/admin/products/:id/edit" element={
                      <ProtectedRoute adminOnly>
                        <UpdateProduct />
                      </ProtectedRoute>
                    } />
                    <Route path="/admin/orders" element={
                      <ProtectedRoute adminOnly>
                        <AdminOrders />
                      </ProtectedRoute>
                    } />
                    <Route path="/admin/orders/:id" element={
                      <ProtectedRoute adminOnly>
                        <UpdateOrder />
                      </ProtectedRoute>
                    } />
                    <Route path="/admin/users" element={
                      <ProtectedRoute adminOnly>
                        <ManageUsers />
                      </ProtectedRoute>
                    } />
                  </Routes>
                </main>
                <Footer />
                <Toaster 
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: '#8B4513',
                      color: '#fff',
                    },
                  }}
                />
              </div>
            </Router>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
