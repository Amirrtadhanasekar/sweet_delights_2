import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { productApi } from '../../api/productApi';
import ProductCard from '../../components/ProductCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import {FaBirthdayCake, FaHeart, FaTruck, FaAward, FaArrowRight } from 'react-icons/fa';
import './Home.css';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const { data: productsData, isLoading: productsLoading } = useQuery(
    ['featured-products'],
    () => productApi.getProducts({ featured: true, pageNumber: 1 }),
    {
      onSuccess: (data) => {
        setFeaturedProducts(data.data.products);
      }
    }
  );

  const { data: categoriesData } = useQuery(
    ['categories'],
    productApi.getCategories,
    {
      onSuccess: (data) => {
        setCategories(data.data);
      }
    }
  );

  const features = [
    {
      icon: <FaBirthdayCake />
,
      title: 'Fresh Daily',
      description: 'All our cakes are baked fresh daily with premium ingredients'
    },
    {
      icon: <FaHeart />,
      title: 'Made with Love',
      description: 'Every cake is crafted with passion and attention to detail'
    },
    {
      icon: <FaTruck />,
      title: 'Free Delivery',
      description: 'Free delivery on orders above ₹1000 within city limits'
    },
    {
      icon: <FaAward />,
      title: 'Quality Guaranteed',
      description: '100% satisfaction guarantee or your money back'
    }
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      rating: 5,
      comment: 'Amazing chocolate truffle cake! Perfect for my daughter\'s birthday.',
      avatar: '👩‍🦱'
    },
    {
      name: 'Rajesh Kumar',
      rating: 5,
      comment: 'Best wedding cake ever! All our guests loved it. Highly recommended!',
      avatar: '👨‍🦲'
    },
    {
      name: 'Meera Patel',
      rating: 5,
      comment: 'The customization options are fantastic. Exactly what we wanted!',
      avatar: '👩‍🦰'
    }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Sweet Moments, 
              <span className="highlight"> Sweeter Memories</span>
            </h1>
            <p className="hero-description">
              Indulge in our exquisite collection of handcrafted chocolate cakes, 
              made with the finest ingredients and lots of love. Perfect for every celebration.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                Shop Now <FaArrowRight />
              </Link>
              <Link to="/products?category=Custom Cakes" className="btn btn-secondary btn-lg">
                Custom Orders
              </Link>
            </div>
          </div>
          <div className="hero-image">
            <img 
              src="/hero-cake.jpg" 
              alt="Delicious Chocolate Cake" 
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
              }}
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose Sweet Delights?</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Our Specialties</h2>
          <div className="categories-grid">
            {categories.slice(0, 6).map((category, index) => (
              <Link 
                key={index} 
                to={`/products?category=${encodeURIComponent(category)}`}
                className="category-card"
              >
                <div className="category-image">
                  <img 
                    src={`/categories/${category.toLowerCase().replace(/\s+/g, '-')}.jpg`}
                    alt={category}
                    onError={(e) => {
                      e.target.src = `https://images.unsplash.com/photo-1586985289906-406988974504?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80`;
                    }}
                  />
                </div>
                <div className="category-overlay">
                  <h3>{category}</h3>
                  <span className="category-cta">Explore <FaArrowRight /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Cakes</h2>
            <Link to="/products?featured=true" className="view-all-link">
              View All <FaArrowRight />
            </Link>
          </div>
          
          {productsLoading ? (
            <LoadingSpinner message="Loading delicious cakes..." />
          ) : (
            <div className="products-grid">
              {featuredProducts.slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="container">
          <h2 className="section-title">What Our Customers Say</h2>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="testimonial-card">
                <div className="testimonial-header">
                  <div className="avatar">{testimonial.avatar}</div>
                  <div className="customer-info">
                    <h4>{testimonial.name}</h4>
                    <div className="rating">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <span key={i} className="star">⭐</span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="testimonial-text">"{testimonial.comment}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-content">
            <h2>Stay Sweet with Our Newsletter</h2>
            <p>Get the latest updates on new flavors, special offers, and baking tips!</p>
            <form className="newsletter-form">
              <input 
                type="email" 
                placeholder="Enter your email address"
                className="newsletter-input"
              />
              <button type="submit" className="btn btn-primary">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
