import React from "react";
import { useEventBus } from "../hooks/useEventBus";
import { User } from "../types";
import "./CartHeader.css";

interface CartHeaderProps {
  user?: User;
  onLogout: () => void;
}

export const CartHeader: React.FC<CartHeaderProps> = ({ user, onLogout }) => {
  const { navigate } = useEventBus();

  const handleBackToShopping = () => {
    navigate("/");
  };

  return (
    <div className="cart-header">
      <button className="back-button" onClick={handleBackToShopping}>
        ← Back to Shopping
      </button>
      <h1>Shopping Cart</h1>
      {user && (
        <div className="user-info">
          <span>Welcome, {user.username || user.email}!</span>
          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};
