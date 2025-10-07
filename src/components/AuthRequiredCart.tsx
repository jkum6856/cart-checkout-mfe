import React from "react";
import { LoginForm } from "./LoginForm";
import { CartHeader } from "./CartHeader";
import "./AuthRequiredCart.css";

interface AuthRequiredCartProps {
  onLoginSuccess: () => void;
}

export const AuthRequiredCart: React.FC<AuthRequiredCartProps> = ({
  onLoginSuccess,
}) => {
  return (
    <div className="cart-manager">
      <CartHeader onLogout={() => {}} />

      <div className="auth-required">
        <h2>Login Required</h2>
        <p>Please log in to view and manage your shopping cart.</p>
        <LoginForm onLoginSuccess={onLoginSuccess} />
      </div>
    </div>
  );
};
