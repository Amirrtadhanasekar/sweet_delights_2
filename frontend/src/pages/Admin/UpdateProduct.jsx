import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { productApi } from '../../api/productApi';
import { FaArrowLeft, FaPlus, FaTimes, FaUpload } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './AddProduct.css'; // Reusing the same styles

const UpdateProduct = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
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
    servings: '',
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
  const [ingredientInput, setIngredientInput] = useState('');
  const [allergenInput, setAllergenInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: productData, isLoading } = useQuery(
    ['product', id],
    () => productApi.getProductById(id),
    {
      enabled: !!id,
      onSuccess: (data) => {
        const product = data.data;
        setFormData({
          name: product.name || '',
          description: product.description || '',
          price: product.price || '',
          originalPrice: product.originalPrice || '',
          category: product.category || '',
          subCategory: product.subCategory || '',
          countInStock: product.countInStock || '',
          size: product.size || 'Medium',
          weight: product.weight || '',
          servings: product.servings || '',
          featured: product.featured || false,
          ingredients: product.ingredients || [],
          allergens: product.allergens || [],
          tags: product.tags || [],
          nutritionInfo: {
            calories: product.nutritionInfo?.calories || '',
            carbs: product.nutritionInfo?.carbs || '',
            protein: product.nutritionInfo?.protein || '',
            fat: product.nutritionInfo?.fat || '',
            sugar: product.nutritionInfo?.sugar || '',
          },
        });
        setImages(product.images || []);
      }
    }
  );

  const { data: categoriesData } = useQuery('categories', productApi.getCategories);
  const categories = categoriesData?.data || [];

  const updateProductMutation = useMutation(
    (productData) => productApi.updateProduct(id, productData, token),
    {
      onSuccess: () => {
        toast.success('Product updated successfully!');
        queryClient.invalidateQueries(['product', id]);
        queryClient.invalidateQueries(['admin-products']);
        navigate('/admin/products');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update product');
      },
    }
  );

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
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
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setImages(prev => [...prev, {
            file,
            url: event.target.result,
            alt: file.name,
          }]);
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const addIngredient = () => {
    if (ingredientInput.trim()) {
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
    if (allergenInput.trim()) {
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
    if (tagInput.trim()) {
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
    
    if (!formData.name || !formData.description || !formData.price || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      countInStock: parseInt(formData.countInStock),
      servings: parseInt(formData.servings),
      images: images.map(img => ({
        url: img.url,
        alt: img.alt,
      })),
      nutritionInfo: Object.keys(formData.nutritionInfo).reduce((acc, key) => {
        if (formData.nutritionInfo[key]) {
          acc[key] = parseFloat(formData.nutritionInfo[key]);
        }
        return acc;
      }, {}),
    };

    updateProductMutation.mutate(productData);
  };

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

  if (isLoading) {
    return (
      <div className="add-product-page">
        <div className="container">
          <div className="loading-spinner"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="add-product-page">
      <div className="container">
        <div className="page-header">
          <button onClick={() => navigate(-1)} className="back-btn">
            <FaArrowLeft /> Back
          </button>
          <h1>Update Product</h1>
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
                    className="form-control"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="category">Category *</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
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
                  className="form-control"
                  rows="4"
                  required
                />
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
                    className="form-control"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="originalPrice">Original Price (₹)</label>
                  <input
                    type="number"
                    id="originalPrice"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    className="form-control"
                    min="0"
                    step="0.01"
                  />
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
                    className="form-control"
                    min="0"
                    required
                  />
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
                    className="form-control"
                    min="1"
                    required
                  />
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
              <h2>Product Images</h2>
              
              <div className="image-upload-section">
                <div className="upload-area">
                  <input
                    type="file"
                    id="images"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="file-input"
                  />
                  <label htmlFor="images" className="upload-label">
                    <FaUpload />
                    <span>Click to upload more images</span>
                    <small>Support: JPG, PNG, GIF (Max 5MB each)</small>
                  </label>
                </div>
                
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
                    <div className="tags-list">
                      {formData.allergens.map((allergen, index) => (
                        <span key={index} className="tag">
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
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={updateProductMutation.isLoading}
            >
              {updateProductMutation.isLoading ? 'Updating...' : 'Update Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProduct;
