import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaMinus, FaTrash, FaEdit } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import './CartItem.css';

const CartItem = ({ item }) => {
  const [quantity, setQuantity] = useState(item.quantity);
  const [showCustomization, setShowCustomization] = useState(false);
  const [customization, setCustomization] = useState(item.customization || {});
  const { updateCartItem, removeFromCart } = useCart();

  const handleQuantityChange = async (newQuantity) => {
    if (newQuantity < 1 || newQuantity > item.product.countInStock) return;
    
    setQuantity(newQuantity);
    await updateCartItem(item._id, newQuantity, customization);
  };

  const handleCustomizationSave = async () => {
    await updateCartItem(item._id, quantity, customization);
    setShowCustomization(false);
  };

  const handleRemove = () => {
    if (window.confirm('Are you sure you want to remove this item from cart?')) {
      removeFromCart(item._id);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const totalPrice = item.price * quantity;

  return (
    <div className="cart-item">
      <div className="item-image">
        <Link to={`/product/${item.product._id}`}>
          <img
            src={item.product.images?.[0]?.url || '/placeholder-cake.jpg'}
            alt={item.product.name}
            onError={(e) => {
              e.target.src = '/placeholder-cake.jpg';
            }}
          />
        </Link>
      </div>

      <div className="item-details">
        <div className="item-header">
          <Link to={`/product/${item.product._id}`} className="item-name">
            {item.product.name}
          </Link>
          <button className="remove-btn" onClick={handleRemove} title="Remove item">
            <FaTrash />
          </button>
        </div>

        <div className="item-info">
          <span className="item-category">{item.product.category}</span>
          <span className="item-size">{item.product.size}</span>
          <span className="item-weight">{item.product.weight}</span>
        </div>

        {/* Customization Display */}
        {(customization.message || customization.flavor || customization.color) && (
          <div className="customization-display">
            <h5>Customization:</h5>
            {customization.message && (
              <p><strong>Message:</strong> {customization.message}</p>
            )}
            {customization.flavor && (
              <p><strong>Flavor:</strong> {customization.flavor}</p>
            )}
            {customization.color && (
              <p><strong>Color:</strong> {customization.color}</p>
            )}
          </div>
        )}

        <div className="item-actions">
          {/* Quantity Controls */}
          <div className="quantity-controls">
            <button
              className="quantity-btn"
              onClick={() => handleQuantityChange(quantity - 1)}
              disabled={quantity <= 1}
            >
              <FaMinus />
            </button>
            <span className="quantity">{quantity}</span>
            <button
              className="quantity-btn"
              onClick={() => handleQuantityChange(quantity + 1)}
              disabled={quantity >= item.product.countInStock}
            >
              <FaPlus />
            </button>
          </div>

          {/* Customize Button */}
          <button
            className="customize-btn"
            onClick={() => setShowCustomization(!showCustomization)}
          >
            <FaEdit />
            Customize
          </button>

          {/* Price */}
          <div className="item-pricing">
            <div className="unit-price">{formatPrice(item.price)} each</div>
            <div className="total-price">{formatPrice(totalPrice)}</div>
          </div>
        </div>

        {/* Stock Warning */}
        {item.product.countInStock <= 5 && (
          <div className="stock-warning">
            Only {item.product.countInStock} items left in stock
          </div>
        )}
      </div>

      {/* Customization Modal */}
      {showCustomization && (
        <div className="customization-modal">
          <div className="modal-overlay" onClick={() => setShowCustomization(false)} />
          <div className="modal-content">
            <h3>Customize Your Cake</h3>
            
            <div className="form-group">
              <label>Special Message</label>
              <input
                type="text"
                value={customization.message || ''}
                onChange={(e) => setCustomization({
                  ...customization,
                  message: e.target.value
                })}
                placeholder="Happy Birthday, Anniversary wishes, etc."
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label>Flavor Preference</label>
              <select
                value={customization.flavor || ''}
                onChange={(e) => setCustomization({
                  ...customization,
                  flavor: e.target.value
                })}
                className="form-control"
              >
                <option value="">Select flavor</option>
                <option value="vanilla">Vanilla</option>
                <option value="chocolate">Chocolate</option>
                <option value="strawberry">Strawberry</option>
                <option value="butterscotch">Butterscotch</option>
                <option value="red-velvet">Red Velvet</option>
                <option value="black-forest">Black Forest</option>
              </select>
            </div>

            <div className="form-group">
              <label>Color Theme</label>
              <select
                value={customization.color || ''}
                onChange={(e) => setCustomization({
                  ...customization,
                  color: e.target.value
                })}
                className="form-control"
              >
                <option value="">Select color</option>
                <option value="pink">Pink</option>
                <option value="blue">Blue</option>
                <option value="red">Red</option>
                <option value="yellow">Yellow</option>
                <option value="green">Green</option>
                <option value="purple">Purple</option>
                <option value="multi-color">Multi Color</option>
              </select>
            </div>

            <div className="modal-actions">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowCustomization(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleCustomizationSave}
              >
                Save Customization
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartItem;
