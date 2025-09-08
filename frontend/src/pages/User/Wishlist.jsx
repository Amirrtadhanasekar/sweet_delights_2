import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import ProductCard from '../../components/ProductCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { FaHeart, FaShoppingCart } from 'react-icons/fa';
import './Wishlist.css';

const Wishlist = () => {
  const { items, loading } = useWishlist();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="wishlist-page">
        <div className="container">
          <div className="auth-required">
            <FaHeart className="heart-icon" />
            <h2>Please Login</h2>
            <p>You need to login to view your wishlist.</p>
            <Link to="/login" className="btn btn-primary">
              Login Now
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner message="Loading your wishlist..." />;
  }

  return (
    <div className="wishlist-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <FaHeart className="page-icon" />
            <div>
              <h1>My Wishlist</h1>
              <p>Your saved favorite cakes</p>
            </div>
          </div>
          <div className="wishlist-count">
            {items.length} item{items.length !== 1 ? 's' : ''}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="empty-wishlist">
            <div className="empty-content">
              <FaHeart className="empty-icon" />
              <h2>Your wishlist is empty</h2>
              <p>Start adding some delicious cakes to your wishlist!</p>
              <div className="empty-actions">
                <Link to="/products" className="btn btn-primary">
                  <FaShoppingCart />
                  Start Shopping
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="wishlist-content">
            <div className="wishlist-grid">
              {items.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            
            <div className="wishlist-actions">
              <Link to="/products" className="btn btn-outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
