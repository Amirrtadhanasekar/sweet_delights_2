const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  name: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
    min: 0,
  },
  originalPrice: {
    type: Number,
    min: 0,
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: [
      'Chocolate Cakes',
      'Birthday Cakes',
      'Wedding Cakes',
      'Cupcakes',
      'Pastries',
      'Custom Cakes',
      'Sugar-Free',
      'Vegan Cakes'
    ],
  },
  subCategory: {
    type: String,
    enum: [
      'Dark Chocolate',
      'Milk Chocolate',
      'White Chocolate',
      'Truffle',
      'Fudge',
      'Mousse',
      'Layer Cake',
      'Cheesecake'
    ],
  },
  images: [{
    url: {
      type: String,
      required: true,
    },
    alt: String,
  }],
  countInStock: {
    type: Number,
    required: [true, 'Please add count in stock'],
    min: 0,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  numReviews: {
    type: Number,
    default: 0,
  },
  reviews: [reviewSchema],
  ingredients: [String],
  allergens: [String],
  size: {
    type: String,
    enum: ['Small', 'Medium', 'Large', 'Extra Large'],
    default: 'Medium',
  },
  weight: {
    type: String,
    required: true,
  },
  servings: {
    type: Number,
    required: true,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  tags: [String],
  nutritionInfo: {
    calories: Number,
    carbs: Number,
    protein: Number,
    fat: Number,
    sugar: Number,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Product', productSchema);
