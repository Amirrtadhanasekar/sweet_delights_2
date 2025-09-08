import React, { useState, useEffect } from 'react';
import './PriceFilter.css';

const PriceFilter = ({ onPriceChange, minPrice = 0, maxPrice = 10000 }) => {
  const [priceRange, setPriceRange] = useState([minPrice, maxPrice]);
  const [localRange, setLocalRange] = useState([minPrice, maxPrice]);

  useEffect(() => {
    setPriceRange([minPrice, maxPrice]);
    setLocalRange([minPrice, maxPrice]);
  }, [minPrice, maxPrice]);

  const handleRangeChange = (index, value) => {
    const newRange = [...localRange];
    newRange[index] = parseInt(value);
    
    // Ensure min <= max
    if (index === 0 && newRange[0] > newRange[1]) {
      newRange[1] = newRange[0];
    }
    if (index === 1 && newRange[1] < newRange[0]) {
      newRange[0] = newRange[1];
    }
    
    setLocalRange(newRange);
  };

  const applyPriceFilter = () => {
    setPriceRange(localRange);
    onPriceChange(localRange);
  };

  const resetPriceFilter = () => {
    setLocalRange([minPrice, maxPrice]);
    setPriceRange([minPrice, maxPrice]);
    onPriceChange([minPrice, maxPrice]);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="price-filter">
      <h3>Price Range</h3>
      
      <div className="price-inputs">
        <div className="price-input-group">
          <label>Min Price</label>
          <input
            type="number"
            min={minPrice}
            max={maxPrice}
            value={localRange[0]}
            onChange={(e) => handleRangeChange(0, e.target.value)}
            className="price-input"
          />
        </div>
        
        <div className="price-input-group">
          <label>Max Price</label>
          <input
            type="number"
            min={minPrice}
            max={maxPrice}
            value={localRange[1]}
            onChange={(e) => handleRangeChange(1, e.target.value)}
            className="price-input"
          />
        </div>
      </div>

      <div className="price-range-slider">
        <input
          type="range"
          min={minPrice}
          max={maxPrice}
          value={localRange[0]}
          onChange={(e) => handleRangeChange(0, e.target.value)}
          className="range-slider min-slider"
        />
        <input
          type="range"
          min={minPrice}
          max={maxPrice}
          value={localRange[1]}
          onChange={(e) => handleRangeChange(1, e.target.value)}
          className="range-slider max-slider"
        />
      </div>

      <div className="price-display">
        <span>{formatPrice(localRange[0])} - {formatPrice(localRange[1])}</span>
      </div>

      <div className="price-actions">
        <button className="btn btn-primary btn-sm" onClick={applyPriceFilter}>
          Apply
        </button>
        <button className="btn btn-outline btn-sm" onClick={resetPriceFilter}>
          Reset
        </button>
      </div>

      {/* Quick Price Ranges */}
      <div className="quick-ranges">
        <h4>Quick Ranges</h4>
        <div className="quick-range-buttons">
          {[
            [500, 1000],
            [1000, 2000],
            [2000, 5000],
            [5000, 10000]
          ].map(([min, max]) => (
            <button
              key={`${min}-${max}`}
              className={`quick-range-btn ${
                priceRange[0] === min && priceRange[1] === max ? 'active' : ''
              }`}
              onClick={() => {
                setLocalRange([min, max]);
                setPriceRange([min, max]);
                onPriceChange([min, max]);
              }}
            >
              {formatPrice(min)} - {formatPrice(max)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PriceFilter;
