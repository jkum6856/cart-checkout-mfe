import React from "react";
import { LoginForm } from "./LoginForm";
import "./LoginModal.css";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
  message?: string;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  message = "Please log in to add items to your cart",
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleLoginSuccess = () => {
    onLoginSuccess();
    onClose();
  };

  return (
    <div className="login-modal-backdrop" onClick={handleBackdropClick}>
      <div className="login-modal-content">
        <div className="login-modal-header">
          <h2>Login Required</h2>
          <button className="login-modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="login-modal-body">
          <p className="login-message">{message}</p>
          <LoginForm onLoginSuccess={handleLoginSuccess} />
        </div>
      </div>
    </div>
  );
};
