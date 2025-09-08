import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../../context/AuthContext';
import { productApi } from '../../api/productApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaSortAmountUp,
  FaStar,
  FaToggleOn,
  FaToggleOff
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import './Products.css';

const AdminProducts = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    keyword: '',
    category: '',
    featured: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
  });
  
  const [showFilters, setShowFilters] = useState(false);

  const { data: productsData, isLoading, error } = useQuery(
    ['admin-products', filters],
    () => productApi.getProducts(filters),
    {
      keepPreviousData: true,
    }
  );

  const { data: categoriesData } = useQuery('categories', productApi.getCategories);

  const deleteProductMutation = useMutation(
    (productId) => productApi.deleteProduct(productId, token),
    {
      onSuccess: () => {
        toast.success('Product deleted successfully!');
        queryClient.invalidateQueries(['admin-products']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete product');
      },
    }
  );

  const products = productsData?.data?.products || [];
  const totalPages = productsData?.data?.pages || 1;
  const currentPage = productsData?.data?.page || 1;
  const totalProducts = productsData?.data?.total || 0;
  const categories = categoriesData?.data || [];

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, page: 1 }));
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (window.confirm(`Are you sure you want to delete "${productName}"?`)) {
      deleteProductMutation.mutate(productId);
    }
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStockStatus = (count) => {
    if (count === 0) return { status: 'Out of Stock', class: 'out-of-stock' };
    if (count <= 5) return { status: 'Low Stock', class: 'low-stock' };
    return { status: 'In Stock', class: 'in-stock' };
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading products..." />;
  }

  if (error) {
    return (
      <div className="admin-products-page">
        <div className="container">
          <div className="error-message">
            <h2>Error Loading Products</h2>
            <p>Unable to load products. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-products-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-left">
            <h1>Products Management</h1>
            <p>Manage your cake inventory and product catalog</p>
          </div>
          <Link to="/admin/add-product" className="btn btn-primary">
            <FaPlus />
            Add New Product
          </Link>
        </div>

        {/* Filters and Search */}
        <div className="products-controls">
          <div className="search-section">
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-wrapper">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={filters.keyword}
                  onChange={(e) => setFilters(prev => ({ ...prev, keyword: e.target.value }))}
                  className="search-input"
                />
              </div>
              <button type="submit" className="search-btn">
                Search
              </button>
            </form>
          </div>

          <div className="filter-section">
            <button
              className="filter-toggle"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter />
              Filters
            </button>

            <div className="sort-controls">
              <select
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split('-');
                  setFilters(prev => ({ ...prev, sortBy, sortOrder, page: 1 }));
                }}
                className="sort-select"
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
                <option value="price-asc">Price Low to High</option>
                <option value="price-desc">Price High to Low</option>
                <option value="rating-desc">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="advanced-filters">
            <div className="filter-group">
              <label>Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value, page: 1 }))}
                className="filter-select"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Featured</label>
              <select
                value={filters.featured}
                onChange={(e) => setFilters(prev => ({ ...prev, featured: e.target.value, page: 1 }))}
                className="filter-select"
              >
                <option value="">All Products</option>
                <option value="true">Featured Only</option>
                <option value="false">Non-Featured</option>
              </select>
            </div>

            <button
              className="clear-filters"
              onClick={() => setFilters({
                keyword: '',
                category: '',
                featured: '',
                sortBy: 'createdAt',
                sortOrder: 'desc',
                page: 1,
              })}
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Results Info */}
        <div className="results-info">
          <span>Showing {products.length} of {totalProducts} products</span>
        </div>

        {/* Products Table */}
        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stockStatus = getStockStatus(product.countInStock);
                return (
                  <tr key={product._id}>
                    <td>
                      <div className="product-info">
                        <img
                          src={product.images?.[0]?.url || '/placeholder-cake.jpg'}
                          alt={product.name}
                          className="product-image"
                          onError={(e) => {
                            e.target.src = '/placeholder-cake.jpg';
                          }}
                        />
                        <div className="product-details">
                          <h4>{product.name}</h4>
                          <span className="product-id">ID: {product._id.slice(-6)}</span>
                          {product.featured && (
                            <span className="featured-badge">Featured</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>
                      <div className="price-info">
                        <span className="current-price">{formatPrice(product.price)}</span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="original-price">{formatPrice(product.originalPrice)}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`stock-status ${stockStatus.class}`}>
                        {product.countInStock} units
                      </span>
                      <div className="stock-label">{stockStatus.status}</div>
                    </td>
                    <td>
                      <div className="rating-info">
                        <div className="stars">
                          {[...Array(5)].map((_, index) => (
                            <FaStar
                              key={index}
                              className={index < Math.floor(product.rating) ? 'star filled' : 'star'}
                            />
                          ))}
                        </div>
                        <span className="rating-text">
                          {product.rating.toFixed(1)} ({product.numReviews})
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{formatDate(product.createdAt)}</td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          to={`/product/${product._id}`}
                          className="action-btn view"
                          title="View Product"
                          target="_blank"
                        >
                          <FaEye />
                        </Link>
                        <Link
                          to={`/admin/products/${product._id}/edit`}
                          className="action-btn edit"
                          title="Edit Product"
                        >
                          <FaEdit />
                        </Link>
                        <button
                          onClick={() => handleDeleteProduct(product._id, product.name)}
                          className="action-btn delete"
                          title="Delete Product"
                          disabled={deleteProductMutation.isLoading}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {products.length === 0 && (
            <div className="empty-products">
              <h3>No products found</h3>
              <p>No products match your current filters.</p>
              <Link to="/admin/add-product" className="btn btn-primary">
                Add Your First Product
              </Link>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              className="pagination-btn"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              Previous
            </button>

            {[...Array(totalPages)].map((_, index) => {
              const page = index + 1;
              if (
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 2 && page <= currentPage + 2)
              ) {
                return (
                  <button
                    key={page}
                    className={`pagination-btn ${page === currentPage ? 'active' : ''}`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                );
              } else if (page === currentPage - 3 || page === currentPage + 3) {
                return <span key={page}>...</span>;
              }
              return null;
            })}

            <button
              className="pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
