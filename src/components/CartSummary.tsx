import React from "react";
import { useEventBus } from "../hooks/useEventBus";
import { CartItem } from "../types";
import "./CartSummary.css";

interface CartSummaryProps {
  items: CartItem[];
  total?: number;
  itemCount: number;
  onClearCart: () => void;
}

export const CartSummary: React.FC<CartSummaryProps> = ({
  items,
  total,
  itemCount,
  onClearCart,
}) => {
  const { navigate } = useEventBus();

  const handleContinueToProducts = () => {
    navigate("/products");
  };

  const handleCheckout = () => {
    navigate("/checkout");
  };

  // Handle undefined total gracefully
  const safeTotal = total || 0;

  return (
    <div className="cart-summary">
      <h3 className="cart-summary-title">Order Summary</h3>

      {/* Items Summary */}
      <div className="items-summary">
        {items.map((item, index) => (
          <div
            key={item.productId || `summary-item-${index}`}
            className="summary-item"
          >
            <span className="item-name">
              {item.product.name} x{item.quantity}
            </span>
            <span className="item-total">
              ${(item.product.price * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <div className="total">
        <span>Total</span>
        <span>${safeTotal.toFixed(2)}</span>
      </div>

      <div className="cart-actions">
        <button className="checkout-btn" onClick={handleCheckout}>
          Proceed to Checkout
        </button>
        <button
          className="continue-shopping-btn"
          onClick={handleContinueToProducts}
        >
          Continue Shopping
        </button>
        <button className="clear-cart-btn" onClick={onClearCart}>
          Clear Cart
        </button>
      </div>
    </div>
  );
};
