import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { productApi } from '../../api/productApi';
import { FaArrowLeft, FaPlus, FaTimes, FaSpinner, FaImage } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './AddProduct.css';

const AddProduct = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: '',
    subCategory: '',
    countInStock: '',
    size: 'Medium',
    weight: '',
    servings: '1',
    featured: false,
    ingredients: [],
    allergens: [],
    tags: [],
    nutritionInfo: {
      calories: '',
      carbs: '',
      protein: '',
      fat: '',
      sugar: '',
    },
  });
  
  const [images, setImages] = useState([]);
  const [imageUrl, setImageUrl] = useState('');
  const [ingredientInput, setIngredientInput] = useState('');
  const [allergenInput, setAllergenInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState({});

  // Predefined categories and subcategories
  const categories = [
    'Chocolate Cakes',
    'Birthday Cakes', 
    'Wedding Cakes',
    'Cupcakes',
    'Pastries',
    'Custom Cakes',
    'Sugar-Free',
    'Vegan Cakes'
  ];

  const subCategories = {
    'Chocolate Cakes': ['Dark Chocolate', 'Milk Chocolate', 'White Chocolate', 'Truffle'],
    'Birthday Cakes': ['Layer Cake', 'Themed Cake', 'Custom Design'],
    'Wedding Cakes': ['Tiered Cake', 'Elegant Design', 'Floral Design'],
    'Cupcakes': ['Classic', 'Gourmet', 'Mini'],
    'Pastries': ['Danish', 'Croissant', 'Tart'],
    'Custom Cakes': ['3D Design', 'Photo Cake', 'Sculpted'],
    'Sugar-Free': ['Diabetic Friendly', 'Low Carb'],
    'Vegan Cakes': ['Plant Based', 'Dairy Free'],
  };

  const createProductMutation = useMutation(
    (productData) => productApi.createProduct(productData, token),
    {
      onSuccess: () => {
        toast.success('Product created successfully!');
        navigate('/admin/products');
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.message || 'Failed to create product';
        toast.error(errorMessage);
        
        if (error.response?.data?.errors) {
          setErrors(error.response.data.errors);
        }
      },
    }
  );

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    
    if (name.startsWith('nutrition.')) {
      const nutritionField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        nutritionInfo: {
          ...prev.nutritionInfo,
          [nutritionField]: value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    }

    // Reset subcategory when category changes
    if (name === 'category') {
      setFormData(prev => ({ ...prev, subCategory: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.price || formData.price <= 0) newErrors.price = 'Valid price is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.countInStock || formData.countInStock < 0) newErrors.countInStock = 'Valid stock quantity is required';
    if (!formData.servings || formData.servings <= 0) newErrors.servings = 'Valid servings count is required';
    
    if (images.length === 0) {
      newErrors.images = 'At least one product image is required';
    }
    
    if (formData.originalPrice && parseFloat(formData.originalPrice) <= parseFloat(formData.price)) {
      newErrors.originalPrice = 'Original price should be higher than current price';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidImageUrl = (url) => {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    return imageExtensions.some(ext => url.toLowerCase().includes(ext)) || 
           url.includes('imgur.com') || 
           url.includes('cloudinary.com') ||
           url.includes('amazonaws.com') ||
           url.includes('googleusercontent.com');
  };

  const addImageByUrl = () => {
    if (!imageUrl.trim()) {
      toast.error('Please enter an image URL');
      return;
    }

    if (!isValidImageUrl(imageUrl)) {
      toast.error('Please enter a valid image URL');
      return;
    }

    if (images.some(img => img.url === imageUrl.trim())) {
      toast.error('This image URL is already added');
      return;
    }

    const img = new Image();
    img.onload = () => {
      setImages(prev => [...prev, {
        url: imageUrl.trim(),
        alt: `Product image ${prev.length + 1}`,
      }]);
      setImageUrl('');
      if (errors.images) {
        setErrors(prev => ({ ...prev, images: undefined }));
      }
    };
    img.onerror = () => {
      toast.error('Unable to load image from this URL');
    };
    img.src = imageUrl.trim();
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    if (errors.images) {
      setErrors(prev => ({ ...prev, images: undefined }));
    }
  };

  const addIngredient = () => {
    if (ingredientInput.trim() && !formData.ingredients.includes(ingredientInput.trim())) {
      setFormData(prev => ({
        ...prev,
        ingredients: [...prev.ingredients, ingredientInput.trim()],
      }));
      setIngredientInput('');
    }
  };

  const removeIngredient = (index) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index),
    }));
  };

  const addAllergen = () => {
    if (allergenInput.trim() && !formData.allergens.includes(allergenInput.trim())) {
      setFormData(prev => ({
        ...prev,
        allergens: [...prev.allergens, allergenInput.trim()],
      }));
      setAllergenInput('');
    }
  };

  const removeAllergen = (index) => {
    setFormData(prev => ({
      ...prev,
      allergens: prev.allergens.filter((_, i) => i !== index),
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const removeTag = (index) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      countInStock: parseInt(formData.countInStock),
      servings: parseInt(formData.servings),
      images: images,
      nutritionInfo: Object.keys(formData.nutritionInfo).reduce((acc, key) => {
        if (formData.nutritionInfo[key]) {
          acc[key] = parseFloat(formData.nutritionInfo[key]);
        }
        return acc;
      }, {}),
    };

    createProductMutation.mutate(productData);
  };

  const commonAllergens = [
    'Eggs', 'Milk', 'Nuts', 'Wheat', 'Soy', 'Gluten'
  ];

  const commonIngredients = [
    'Flour', 'Sugar', 'Butter', 'Eggs', 'Vanilla', 'Chocolate'
  ];

  return (
    <div className="add-product-page">
      <div className="container">
        <div className="page-header">
          <button onClick={() => navigate(-1)} className="back-btn">
            <FaArrowLeft /> Back
          </button>
          <h1>Add New Product</h1>
        </div>

        <form onSubmit={handleSubmit} className="add-product-form">
          <div className="form-sections">
            {/* Basic Information */}
            <div className="form-section">
              <h2>Basic Information</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Product Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`form-control ${errors.name ? 'error' : ''}`}
                    required
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="category">Category *</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className={`form-control ${errors.category ? 'error' : ''}`}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && <span className="error-message">{errors.category}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="subCategory">Sub Category</label>
                  <select
                    id="subCategory"
                    name="subCategory"
                    value={formData.subCategory}
                    onChange={handleInputChange}
                    className="form-control"
                    disabled={!formData.category}
                  >
                    <option value="">Select Sub Category</option>
                    {subCategories[formData.category]?.map(subCat => (
                      <option key={subCat} value={subCat}>
                        {subCat}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="size">Size</label>
                  <select
                    id="size"
                    name="size"
                    value={formData.size}
                    onChange={handleInputChange}
                    className="form-control"
                  >
                    <option value="Small">Small</option>
                    <option value="Medium">Medium</option>
                    <option value="Large">Large</option>
                    <option value="Extra Large">Extra Large</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className={`form-control ${errors.description ? 'error' : ''}`}
                  rows="4"
                  required
                />
                {errors.description && <span className="error-message">{errors.description}</span>}
              </div>
            </div>

            {/* Pricing and Inventory */}
            <div className="form-section">
              <h2>Pricing & Inventory</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Price (₹) *</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    className={`form-control ${errors.price ? 'error' : ''}`}
                    min="0"
                    step="0.01"
                    required
                  />
                  {errors.price && <span className="error-message">{errors.price}</span>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="originalPrice">Original Price (₹)</label>
                  <input
                    type="number"
                    id="originalPrice"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    className={`form-control ${errors.originalPrice ? 'error' : ''}`}
                    min="0"
                    step="0.01"
                  />
                  {errors.originalPrice && <span className="error-message">{errors.originalPrice}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="countInStock">Stock Quantity *</label>
                  <input
                    type="number"
                    id="countInStock"
                    name="countInStock"
                    value={formData.countInStock}
                    onChange={handleInputChange}
                    className={`form-control ${errors.countInStock ? 'error' : ''}`}
                    min="0"
                    required
                  />
                  {errors.countInStock && <span className="error-message">{errors.countInStock}</span>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="weight">Weight</label>
                  <input
                    type="text"
                    id="weight"
                    name="weight"
                    value={formData.weight}
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="e.g., 500g, 1kg"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="servings">Servings *</label>
                  <input
                    type="number"
                    id="servings"
                    name="servings"
                    value={formData.servings}
                    onChange={handleInputChange}
                    className={`form-control ${errors.servings ? 'error' : ''}`}
                    min="1"
                    required
                  />
                  {errors.servings && <span className="error-message">{errors.servings}</span>}
                </div>
                
                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="featured"
                      checked={formData.featured}
                      onChange={handleInputChange}
                    />
                    <span className="checkmark"></span>
                    Featured Product
                  </label>
                </div>
              </div>
            </div>

            {/* Product Images */}
            <div className="form-section">
              <h2>Product Images *</h2>
              
              <div className="image-upload-section">
                <div className="url-input-section">
                  <div className="url-input-wrapper">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addImageByUrl())}
                      className="form-control"
                      placeholder="Enter image URL (e.g., https://example.com/image.jpg)"
                    />
                    <button type="button" onClick={addImageByUrl} className="add-image-btn">
                      <FaImage /> Add Image
                    </button>
                  </div>
                  <small className="help-text">
                    Supported: Direct image URLs, Imgur, Cloudinary, AWS S3, Google Images
                  </small>
                </div>
                
                {errors.images && <span className="error-message">{errors.images}</span>}
                
                {images.length > 0 && (
                  <div className="image-preview">
                    {images.map((image, index) => (
                      <div key={index} className="preview-item">
                        <img src={image.url} alt={image.alt} />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="remove-image"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Ingredients & Allergens */}
            <div className="form-section">
              <h2>Ingredients & Allergens</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Ingredients</label>
                  <div className="tag-input-section">
                    <div className="tag-input-wrapper">
                      <input
                        type="text"
                        value={ingredientInput}
                        onChange={(e) => setIngredientInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
                        className="form-control"
                        placeholder="Add ingredient"
                      />
                      <button type="button" onClick={addIngredient} className="add-tag-btn">
                        <FaPlus />
                      </button>
                    </div>
                    
                    <div className="quick-add">
                      {commonIngredients.map(ingredient => (
                        <button
                          key={ingredient}
                          type="button"
                          onClick={() => {
                            if (!formData.ingredients.includes(ingredient)) {
                              setFormData(prev => ({
                                ...prev,
                                ingredients: [...prev.ingredients, ingredient]
                              }));
                            }
                          }}
                          className="quick-add-btn"
                          disabled={formData.ingredients.includes(ingredient)}
                        >
                          {ingredient}
                        </button>
                      ))}
                    </div>
                    
                    <div className="tags-list">
                      {formData.ingredients.map((ingredient, index) => (
                        <span key={index} className="tag">
                          {ingredient}
                          <button type="button" onClick={() => removeIngredient(index)}>
                            <FaTimes />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Allergens</label>
                  <div className="tag-input-section">
                    <div className="tag-input-wrapper">
                      <input
                        type="text"
                        value={allergenInput}
                        onChange={(e) => setAllergenInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergen())}
                        className="form-control"
                        placeholder="Add allergen"
                      />
                      <button type="button" onClick={addAllergen} className="add-tag-btn">
                        <FaPlus />
                      </button>
                    </div>
                    
                    <div className="quick-add">
                      {commonAllergens.map(allergen => (
                        <button
                          key={allergen}
                          type="button"
                          onClick={() => {
                            if (!formData.allergens.includes(allergen)) {
                              setFormData(prev => ({
                                ...prev,
                                allergens: [...prev.allergens, allergen]
                              }));
                            }
                          }}
                          className="quick-add-btn"
                          disabled={formData.allergens.includes(allergen)}
                        >
                          {allergen}
                        </button>
                      ))}
                    </div>
                    
                    <div className="tags-list">
                      {formData.allergens.map((allergen, index) => (
                        <span key={index} className="tag allergen">
                          {allergen}
                          <button type="button" onClick={() => removeAllergen(index)}>
                            <FaTimes />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Tags</label>
                <div className="tag-input-section">
                  <div className="tag-input-wrapper">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                      className="form-control"
                      placeholder="Add tag"
                    />
                    <button type="button" onClick={addTag} className="add-tag-btn">
                      <FaPlus />
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.tags.map((tag, index) => (
                      <span key={index} className="tag">
                        {tag}
                        <button type="button" onClick={() => removeTag(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Nutrition Information */}
            <div className="form-section">
              <h2>Nutrition Information (per serving)</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="nutrition.calories">Calories</label>
                  <input
                    type="number"
                    id="nutrition.calories"
                    name="nutrition.calories"
                    value={formData.nutritionInfo.calories}
                    onChange={handleInputChange}
                    className="form-control"
                    min="0"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="nutrition.carbs">Carbs (g)</label>
                  <input
                    type="number"
                    id="nutrition.carbs"
                    name="nutrition.carbs"
                    value={formData.nutritionInfo.carbs}
                    onChange={handleInputChange}
                    className="form-control"
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="nutrition.protein">Protein (g)</label>
                  <input
                    type="number"
                    id="nutrition.protein"
                    name="nutrition.protein"
                    value={formData.nutritionInfo.protein}
                    onChange={handleInputChange}
                    className="form-control"
                    min="0"
                    step="0.1"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="nutrition.fat">Fat (g)</label>
                  <input
                    type="number"
                    id="nutrition.fat"
                    name="nutrition.fat"
                    value={formData.nutritionInfo.fat}
                    onChange={handleInputChange}
                    className="form-control"
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="nutrition.sugar">Sugar (g)</label>
                  <input
                    type="number"
                    id="nutrition.sugar"
                    name="nutrition.sugar"
                    value={formData.nutritionInfo.sugar}
                    onChange={handleInputChange}
                    className="form-control"
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="btn btn-secondary"
              disabled={createProductMutation.isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createProductMutation.isLoading}
            >
              {createProductMutation.isLoading ? (
                <>
                  <FaSpinner className="spinner" /> Creating...
                </>
              ) : (
                'Create Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
