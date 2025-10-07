import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useLoginMutation } from "../services/api";
import { setCredentials } from "../store/authSlice";
import { ToastService } from "../services/toastService";
import "./LoginForm.css";

interface LoginFormProps {
  onLoginSuccess?: () => void;
  onCancel?: () => void;
  showAsModal?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onLoginSuccess,
  onCancel,
  showAsModal = false,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      console.log("Attempting login with BFF API:", { email });

      // Use the BFF authentication endpoint
      const response = await login({ email, password }).unwrap();
      console.log("BFF login response:", response);
      console.log("User object in response:", response.user);

      // Store the token from BFF response in localStorage
      if (response.token) {
        localStorage.setItem("auth_token", response.token);
        console.log("Token stored in localStorage:", response.token);
      }

      // Dispatch credentials to Redux store
      dispatch(setCredentials(response));

      // Emit LOGIN_SUCCESS event with role information for role-based routing
      const eventBusConfig = getEventBus();
      if (
        eventBusConfig?.eventBus &&
        eventBusConfig?.EVENT_TYPES &&
        response.user
      ) {
        console.log("Emitting LOGIN_SUCCESS event with user:", response.user);
        console.log("User role:", response.user.role);

        // Small delay to ensure all state is updated before navigation
        setTimeout(() => {
          eventBusConfig.eventBus.emit(
            eventBusConfig.EVENT_TYPES.LOGIN_SUCCESS,
            {
              user: response.user,
            },
            "login-form"
          );
        }, 100);

        // Show success toast through global toast service (only for customers)
        if (response.user.role === "customer") {
          ToastService.showSuccess(`Welcome back, ${response.user.username}!`);
        }
      } else {
        console.warn(
          "Unable to emit LOGIN_SUCCESS event - missing eventBus or user data"
        );
      }

      // Call success callback
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err: any) {
      console.error("BFF login failed:", err);

      // Handle different error scenarios
      let errorMessage = "Login failed. Please check your credentials.";

      if (err?.status === 401) {
        errorMessage = "Invalid email or password.";
      } else if (err?.status === 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (err?.data?.message) {
        errorMessage = err.data.message;
      } else if (!navigator.onLine) {
        errorMessage =
          "No internet connection. Please check your connection and try again.";
      }

      setError(errorMessage);
      // Also show error toast
      ToastService.showError(errorMessage);
    }
  };

  const handleCancel = () => {
    setEmail("");
    setPassword("");
    setError("");
    if (onCancel) {
      onCancel();
    }
  };

  const getEventBus = () => {
    try {
      const rootModule = (window as any).root;
      if (rootModule && rootModule.eventBus && rootModule.EVENT_TYPES) {
        return {
          eventBus: rootModule.eventBus,
          EVENT_TYPES: rootModule.EVENT_TYPES,
        };
      }
      return null;
    } catch (error) {
      console.error("Failed to load eventBus:", error);
      return null;
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="login-form">
      <h2>Customer Login</h2>
      <p className="login-subtitle">Please log in to add items to your cart</p>

      {error && <div className="error-message">{error}</div>}

      <div className="form-group">
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="Enter your email"
          disabled={isLoading}
          data-testid="login-email-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="Enter your password"
          disabled={isLoading}
          data-testid="login-password-input"
        />
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="login-btn"
          disabled={isLoading}
          data-testid="login-submit-button"
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>

        {showAsModal && (
          <button
            type="button"
            className="cancel-btn"
            onClick={handleCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
        )}
      </div>

      <div className="demo-credentials">
        <p>
          <strong>Authentication via BFF Layer:</strong>
        </p>
        <p>Please use valid credentials from the BFF authentication system.</p>
        <p>
          The BFF server (port 3000) handles user authentication and token
          generation.
        </p>

        <div className="credentials-section">
          <h4>Login Process:</h4>
          <p>• Enter your email and password</p>
          <p>
            • Authentication is validated by BFF at <code>/api/auth/login</code>
          </p>
          <p>• On success, you'll receive a JWT token valid for 24 hours</p>
          <p>
            • The token is automatically stored and attached to future requests
          </p>
        </div>
      </div>
    </form>
  );

  if (showAsModal) {
    return (
      <div className="modal-backdrop">
        <div className="modal-content">{formContent}</div>
      </div>
    );
  }

  return <div className="login-container">{formContent}</div>;
};
