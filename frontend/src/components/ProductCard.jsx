import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart, FaStar, FaEye } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import toast from 'react-hot-toast';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const { isAuthenticated } = useAuth();
  const { addToCart, isInCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    if (product.countInStock <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    addToCart(product._id, 1);
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please login to add items to wishlist');
      return;
    }

    if (isInWishlist(product._id)) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product._id);
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <FaStar
        key={index}
        className={index < Math.floor(rating) ? 'star filled' : 'star'}
      />
    ));
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getDiscountPercentage = () => {
    if (product.originalPrice && product.originalPrice > product.price) {
      return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    }
    return 0;
  };

  const discount = getDiscountPercentage();

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`} className="product-link">
        {/* Product Image */}
        <div className="product-image-container">
          {!imageError ? (
            <img
              src={product.images?.[0]?.url || '/placeholder-cake.jpg'}
              alt={product.name}
              className={`product-image ${imageLoading ? 'loading' : ''}`}
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageError(true);
                setImageLoading(false);
              }}
            />
          ) : (
            <div className="image-placeholder">
              <span>🍰</span>
            </div>
          )}
          
          {/* Badges */}
          <div className="product-badges">
            {product.featured && <span className="badge featured">Featured</span>}
            {discount > 0 && <span className="badge discount">{discount}% OFF</span>}
            {product.countInStock <= 5 && product.countInStock > 0 && (
              <span className="badge low-stock">Only {product.countInStock} left</span>
            )}
            {product.countInStock === 0 && <span className="badge out-of-stock">Out of Stock</span>}
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <button
              className={`wishlist-btn ${isInWishlist(product._id) ? 'active' : ''}`}
              onClick={handleWishlistToggle}
              title={isInWishlist(product._id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              {isInWishlist(product._id) ? <FaHeart /> : <FaRegHeart />}
            </button>
            <Link to={`/product/${product._id}`} className="quick-view-btn" title="Quick View">
              <FaEye />
            </Link>
          </div>
        </div>

        {/* Product Info */}
        <div className="product-info">
          <div className="product-category">{product.category}</div>
          <h3 className="product-name">{product.name}</h3>
          
          {/* Rating */}
          <div className="product-rating">
            <div className="stars">
              {renderStars(product.rating)}
            </div>
            <span className="rating-count">({product.numReviews})</span>
          </div>

          {/* Product Details */}
          <div className="product-details">
            <span className="product-size">{product.size}</span>
            <span className="product-weight">{product.weight}</span>
            <span className="product-servings">{product.servings} servings</span>
          </div>

          {/* Price */}
          <div className="product-pricing">
            <span className="current-price">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="original-price">{formatPrice(product.originalPrice)}</span>
            )}
          </div>

          {/* Ingredients Preview */}
          {product.ingredients && product.ingredients.length > 0 && (
            <div className="ingredients-preview">
              <span className="ingredients-label">Key Ingredients:</span>
              <span className="ingredients-list">
                {product.ingredients.slice(0, 3).join(', ')}
                {product.ingredients.length > 3 && '...'}
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Add to Cart Button */}
      <div className="product-actions">
        <button
          className={`add-to-cart-btn ${isInCart(product._id) ? 'in-cart' : ''}`}
          onClick={handleAddToCart}
          disabled={product.countInStock === 0}
        >
          <FaShoppingCart />
          {product.countInStock === 0
            ? 'Out of Stock'
            : isInCart(product._id)
            ? 'Added to Cart'
            : 'Add to Cart'
          }
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
