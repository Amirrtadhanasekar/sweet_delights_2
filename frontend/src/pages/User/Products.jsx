import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import { productApi } from '../../api/productApi';
import ProductCard from '../../components/ProductCard';
import SearchBar from '../../components/SearchBar';
import CategoryFilter from '../../components/CategoryFilter';
import PriceFilter from '../../components/PriceFilter';
import LoadingSpinner from '../../components/LoadingSpinner';
import { FaFilter, FaTimes, FaSort } from 'react-icons/fa';
import './Products.css';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || '',
    featured: searchParams.get('featured') || '',
    minPrice: 0,
    maxPrice: 10000,
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
  });

  const { data: productsData, isLoading, error } = useQuery(
    ['products', filters],
    () => productApi.getProducts({
      keyword: filters.keyword,
      category: filters.category,
      featured: filters.featured,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      pageNumber: filters.page,
    }),
    {
      keepPreviousData: true,
    }
  );

  const { data: categoriesData } = useQuery('categories', productApi.getCategories);

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 0 && value !== 10000 && value !== 'createdAt' && value !== 'desc' && value !== 1) {
        params.set(key, value.toString());
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const handleSearch = (keyword) => {
    setFilters(prev => ({ ...prev, keyword, page: 1 }));
  };

  const handleCategoryChange = (category) => {
    setFilters(prev => ({ ...prev, category, page: 1 }));
  };

  const handlePriceChange = ([minPrice, maxPrice]) => {
    setFilters(prev => ({ ...prev, minPrice, maxPrice, page: 1 }));
  };

  const handleSortChange = (sortBy, sortOrder = 'desc') => {
    setFilters(prev => ({ ...prev, sortBy, sortOrder, page: 1 }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAllFilters = () => {
    setFilters({
      keyword: '',
      category: '',
      featured: '',
      minPrice: 0,
      maxPrice: 10000,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
    });
  };

  const products = productsData?.data?.products || [];
  const totalPages = productsData?.data?.pages || 1;
  const currentPage = productsData?.data?.page || 1;
  const totalProducts = productsData?.data?.total || 0;
  const categories = categoriesData?.data || [];

  const sortOptions = [
    { value: 'createdAt-desc', label: 'Newest First' },
    { value: 'createdAt-asc', label: 'Oldest First' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'rating-desc', label: 'Highest Rated' },
    { value: 'name-asc', label: 'Name: A to Z' },
  ];

  const activeFiltersCount = [
    filters.keyword,
    filters.category,
    filters.featured,
    filters.minPrice > 0,
    filters.maxPrice < 10000,
  ].filter(Boolean).length;

  if (error) {
    return (
      <div className="products-page">
        <div className="container">
          <div className="error-message">
            <h2>Oops! Something went wrong</h2>
            <p>Unable to load products. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="products-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-content">
            <h1>Our Delicious Cakes</h1>
            <p>Discover our handcrafted collection of premium chocolate cakes</p>
          </div>
          <SearchBar onSearch={handleSearch} />
        </div>

        {/* Filters and Sort Bar */}
        <div className="filters-bar">
          <div className="filters-left">
            <button
              className="filters-toggle"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter />
              Filters
              {activeFiltersCount > 0 && (
                <span className="filters-count">{activeFiltersCount}</span>
              )}
            </button>
            
            {activeFiltersCount > 0 && (
              <button className="clear-filters" onClick={clearAllFilters}>
                Clear All
              </button>
            )}
          </div>

          <div className="sort-controls">
            <FaSort />
            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                handleSortChange(sortBy, sortOrder);
              }}
              className="sort-select"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="products-content">
          {/* Sidebar Filters */}
          <aside className={`filters-sidebar ${showFilters ? 'show' : ''}`}>
            <div className="sidebar-header">
              <h3>Filters</h3>
              <button
                className="close-sidebar"
                onClick={() => setShowFilters(false)}
              >
                <FaTimes />
              </button>
            </div>

            <CategoryFilter
              categories={categories}
              selectedCategory={filters.category}
              onCategoryChange={handleCategoryChange}
            />

            <PriceFilter
              onPriceChange={handlePriceChange}
              minPrice={0}
              maxPrice={10000}
            />

            {/* Featured Filter */}
            <div className="filter-section">
              <h4>Special</h4>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={filters.featured === 'true'}
                  onChange={(e) =>
                    setFilters(prev => ({
                      ...prev,
                      featured: e.target.checked ? 'true' : '',
                      page: 1
                    }))
                  }
                />
                <span className="checkmark"></span>
                Featured Products Only
              </label>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="products-main">
            {/* Results Info */}
            <div className="results-info">
              <p>
                Showing {products.length} of {totalProducts} products
                {filters.keyword && ` for "${filters.keyword}"`}
                {filters.category && ` in "${filters.category}"`}
              </p>
            </div>

            {/* Products Loading State */}
            {isLoading ? (
              <LoadingSpinner message="Loading delicious cakes..." />
            ) : products.length > 0 ? (
              <>
                <div className="products-grid">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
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
                            className={`pagination-btn ${
                              page === currentPage ? 'active' : ''
                            }`}
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </button>
                        );
                      } else if (
                        page === currentPage - 3 ||
                        page === currentPage + 3
                      ) {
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
              </>
            ) : (
              <div className="no-products">
                <div className="no-products-content">
                  <span className="no-products-icon">🍰</span>
                  <h3>No cakes found</h3>
                  <p>
                    We couldn't find any cakes matching your criteria.
                    Try adjusting your filters or search terms.
                  </p>
                  <button className="btn btn-primary" onClick={clearAllFilters}>
                    Clear Filters
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Overlay */}
      {showFilters && <div className="filter-overlay" onClick={() => setShowFilters(false)} />}
    </div>
  );
};

export default Products;
