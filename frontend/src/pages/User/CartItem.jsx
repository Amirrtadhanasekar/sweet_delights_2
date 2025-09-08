import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';
import './CartItem.css';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const [isUpdating, setIsUpdating] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const handleQuantityUpdate = async (newQuantity) => {
    if (newQuantity < 1) return;
    
    setIsUpdating(true);
    await updateQuantity(item._id, newQuantity);
    setIsUpdating(false);
  };

  const handleRemove = async () => {
    setIsUpdating(true);
    await removeFromCart(item._id);
    setIsUpdating(false);
  };

  return (
    <div className="cart-item">
      <div className="item-image">
        <Link to={`/products/${item.product._id}`}>
          <img 
            src={item.product.images?.[0]?.url || '/api/placeholder/150/150'} 
            alt={item.product.name}
          />
        </Link>
      </div>

      <div className="item-details">
        <Link to={`/products/${item.product._id}`} className="item-name">
          {item.product.name}
        </Link>
        <p className="item-brand">{item.product.brand}</p>
        
        {item.selectedColor && (
          <div className="item-option">
            <span>Color: {item.selectedColor}</span>
          </div>
        )}
        
        {item.selectedMaterial && (
          <div className="item-option">
            <span>Material: {item.selectedMaterial}</span>
          </div>
        )}

        <div className="item-price">
          {formatPrice(item.product.price)}
        </div>
      </div>

      <div className="item-actions">
        <div className="quantity-controls">
          <button
            onClick={() => handleQuantityUpdate(item.quantity - 1)}
            disabled={isUpdating || item.quantity <= 1}
            className="quantity-btn"
          >
            <FaMinus />
          </button>
          
          <span className="quantity">{item.quantity}</span>
          
          <button
            onClick={() => handleQuantityUpdate(item.quantity + 1)}
            disabled={isUpdating}
            className="quantity-btn"
          >
            <FaPlus />
          </button>
        </div>

        <div className="item-total">
          {formatPrice(item.product.price * item.quantity)}
        </div>

        <button
          onClick={handleRemove}
          disabled={isUpdating}
          className="remove-btn"
          title="Remove from cart"
        >
          <FaTrash />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
