const express = require('express');
const {
  getUsers,
  deleteUser,
  getUserById,
  updateUser,
  getDashboardStats,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/users').get(protect, admin, getUsers);
router.route('/users/:id').delete(protect, admin, deleteUser).get(protect, admin, getUserById).put(protect, admin, updateUser);
router.route('/stats').get(protect, admin, getDashboardStats);

module.exports = router;
