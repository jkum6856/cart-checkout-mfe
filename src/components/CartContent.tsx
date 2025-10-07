import React from "react";
import { CartItem } from "../types";
import "./CartContent.css";

interface CartContentProps {
  items: CartItem[];
  onIncreaseQuantity: (productId: string) => void;
  onDecreaseQuantity: (productId: string) => void;
  onRemoveItem: (cartItemId: string) => void;
}

export const CartContent: React.FC<CartContentProps> = ({
  items,
  onIncreaseQuantity,
  onDecreaseQuantity,
  onRemoveItem,
}) => {
  return (
    <div className="cart-items">
      {items.map((item, index) => (
        <div
          key={item.productId || `item-${index}`}
          className="cart-item"
          data-testid="cart-item"
        >
          {item.product.imageUrl && (
            <img
              src={item.product.imageUrl}
              alt={item.product.name}
              className="item-image"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          )}

          <div className="item-details">
            <h3 data-testid="cart-item-name">{item.product.name}</h3>
            <p className="item-price">${item.product.price.toFixed(2)} each</p>
          </div>

          <div className="quantity-controls">
            <button
              className="quantity-btn"
              onClick={() => onDecreaseQuantity(item.productId)}
              disabled={!item.productId}
            >
              -
            </button>
            <span className="quantity">{item.quantity}</span>
            <button
              className="quantity-btn"
              onClick={() => onIncreaseQuantity(item.productId)}
              disabled={!item.productId}
            >
              +
            </button>
          </div>

          <div className="item-total">
            ${(item.product.price * item.quantity).toFixed(2)}
          </div>

          <button
            className="remove-btn"
            onClick={() => onRemoveItem(item.productId)}
            disabled={!item.productId}
            data-testid="remove-item-button"
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
};
