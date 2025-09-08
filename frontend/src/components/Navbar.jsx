import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { FaShoppingCart, FaHeart, FaUser, FaBars, FaTimes, FaBirthdayCake } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { getCartItemsCount } = useCart();
  const { getWishlistItemsCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setUserDropdown(false);
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const isAdmin = user?.role === 'admin';

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-brand">
          <Link to="/" className="brand-link">
            <FaBirthdayCake className="brand-icon" />
            <span className="brand-text">Sweet Delights</span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button 
          className="mobile-menu-btn"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>

        {/* Navigation links */}
        <div className={`nav-links ${isOpen ? 'nav-links-open' : ''}`}>
          <Link 
            to="/" 
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Home
          </Link>
          <Link 
            to="/products" 
            className={`nav-link ${isActive('/products') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Products
          </Link>
          
          {isAuthenticated && !isAdmin && (
            <>
              <Link 
                to="/cart" 
                className={`nav-link cart-link ${isActive('/cart') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <FaShoppingCart />
                <span className="nav-text">Cart</span>
                {getCartItemsCount() > 0 && (
                  <span className="badge">{getCartItemsCount()}</span>
                )}
              </Link>
              <Link 
                to="/wishlist" 
                className={`nav-link wishlist-link ${isActive('/wishlist') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <FaHeart />
                <span className="nav-text">Wishlist</span>
                {getWishlistItemsCount() > 0 && (
                  <span className="badge">{getWishlistItemsCount()}</span>
                )}
              </Link>
            </>
          )}

          {/* User menu */}
          {isAuthenticated ? (
            <div className="user-menu">
              <button 
                className="user-btn"
                onClick={() => setUserDropdown(!userDropdown)}
              >
                <FaUser />
                <span className="user-name">{user.name}</span>
              </button>
              
              {userDropdown && (
                <div className="user-dropdown">
                  {isAdmin ? (
                    <>
                      <Link 
                        to="/admin/dashboard" 
                        className="dropdown-item"
                        onClick={() => {
                          setUserDropdown(false);
                          setIsOpen(false);
                        }}
                      >
                        Dashboard
                      </Link>
                      <Link 
                        to="/admin/products" 
                        className="dropdown-item"
                        onClick={() => {
                          setUserDropdown(false);
                          setIsOpen(false);
                        }}
                      >
                        Manage Products
                      </Link>
                      <Link 
                        to="/admin/orders" 
                        className="dropdown-item"
                        onClick={() => {
                          setUserDropdown(false);
                          setIsOpen(false);
                        }}
                      >
                        Manage Orders
                      </Link>
                      <Link 
                        to="/admin/users" 
                        className="dropdown-item"
                        onClick={() => {
                          setUserDropdown(false);
                          setIsOpen(false);
                        }}
                      >
                        Manage Users
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link 
                        to="/orders" 
                        className="dropdown-item"
                        onClick={() => {
                          setUserDropdown(false);
                          setIsOpen(false);
                        }}
                      >
                        My Orders
                      </Link>
                      <Link 
                        to="/profile" 
                        className="dropdown-item"
                        onClick={() => {
                          setUserDropdown(false);
                          setIsOpen(false);
                        }}
                      >
                        Profile
                      </Link>
                    </>
                  )}
                  <div className="dropdown-divider"></div>
                  <button 
                    onClick={handleLogout}
                    className="dropdown-item logout-btn"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-links">
              <Link 
                to="/login" 
                className={`nav-link ${isActive('/login') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
              <Link 
                to="/signup" 
                className="nav-link btn-signup"
                onClick={() => setIsOpen(false)}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
