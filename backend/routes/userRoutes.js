const express = require('express');
const {
  getUserProfile,
  updateUserProfile,
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);
router.route('/cart').get(protect, getCart).post(protect, addToCart);
router.route('/cart/:itemId').put(protect, updateCartItem).delete(protect, removeFromCart);
router.route('/wishlist').get(protect, getWishlist).post(protect, addToWishlist);
router.route('/wishlist/:productId').delete(protect, removeFromWishlist);

module.exports = router;
