import React from "react";
import { useEventBus } from "../hooks/useEventBus";
import "./EmptyCart.css";

export const EmptyCart: React.FC = () => {
  const { navigate } = useEventBus();

  const handleContinueToProducts = () => {
    navigate("/products");
  };

  const handleBrowseCategories = () => {
    navigate("/");
  };

  const handleSuggestionClick = (path: string) => {
    navigate(path);
  };

  return (
    <div className="empty-cart">
      {/* Cart Icon */}
      <svg className="empty-cart-icon" viewBox="0 0 24 24">
        <path d="M7,18C5.9,18 5,18.9 5,20S5.9,22 7,22 9,21.1 9,20 8.1,18 7,18M1,2V4H3L6.6,11.59L5.24,14.04C5.09,14.32 5,14.65 5,15A2,2 0 0,0 7,17H19V15H7.42A0.25,0.25 0 0,1 7.17,14.75C7.17,14.7 7.18,14.66 7.2,14.63L8.1,13H15.55C16.3,13 16.96,12.58 17.3,11.97L20.88,5H5.21L4.27,2H1M17,18C15.9,18 15,18.9 15,20S15.9,22 17,22 19,21.1 19,20 18.1,18 17,18Z" />
      </svg>

      <h2>Your cart is empty</h2>
      <p>
        Looks like you haven't added any items to your cart yet. Start shopping
        to fill it up with amazing products!
      </p>

      <div className="empty-cart-actions">
        <button
          className="continue-shopping-btn"
          onClick={handleContinueToProducts}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10,17L15,12L10,7V10H3V14H10V17Z" />
          </svg>
          Start Shopping
        </button>
        <button
          className="browse-categories-btn"
          onClick={handleBrowseCategories}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4,6H20V8H4V6M4,11H20V13H4V11M4,16H20V18H4V16Z" />
          </svg>
          Browse Categories
        </button>
      </div>

      {/* Suggestions Section */}
      <div className="suggestions-section">
        <h3 className="suggestions-title">Popular Sections</h3>

        <div
          className="suggestion-item"
          onClick={() => handleSuggestionClick("/products")}
        >
          <svg className="suggestion-icon" viewBox="0 0 24 24">
            <path d="M19,7H18V6A4,4 0 0,0 14,2H10A4,4 0 0,0 6,6V7H5A1,1 0 0,0 4,8V19A3,3 0 0,0 7,22H17A3,3 0 0,0 20,19V8A1,1 0 0,0 19,7M10,4H14A2,2 0 0,1 16,6V7H8V6A2,2 0 0,1 10,4M18,19A1,1 0 0,1 17,20H7A1,1 0 0,1 6,19V9H8V10A1,1 0 0,0 9,11H10A1,1 0 0,0 11,10V9H13V10A1,1 0 0,0 14,11H15A1,1 0 0,0 16,10V9H18V19Z" />
          </svg>
          <span className="suggestion-text">All Products</span>
        </div>

        <div
          className="suggestion-item"
          onClick={() => handleSuggestionClick("/products?category=featured")}
        >
          <svg className="suggestion-icon" viewBox="0 0 24 24">
            <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z" />
          </svg>
          <span className="suggestion-text">Featured Items</span>
        </div>

        <div
          className="suggestion-item"
          onClick={() =>
            handleSuggestionClick("/products?category=bestsellers")
          }
        >
          <svg className="suggestion-icon" viewBox="0 0 24 24">
            <path d="M16,6L18.29,8.29L13.41,13.17L9.41,9.17L2,16.59L3.41,18L9.41,12L13.41,16L19.71,9.71L22,12V6H16Z" />
          </svg>
          <span className="suggestion-text">Best Sellers</span>
        </div>

        <div
          className="suggestion-item"
          onClick={() => handleSuggestionClick("/products?category=deals")}
        >
          <svg className="suggestion-icon" viewBox="0 0 24 24">
            <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z" />
          </svg>
          <span className="suggestion-text">Special Deals</span>
        </div>
      </div>
    </div>
  );
};
