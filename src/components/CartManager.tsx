import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store/store";
import {
  useGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
  useClearCartMutation,
  useAddToCartMutation,
  useReduceItemByOneMutation,
} from "../services/api";
import { logout } from "../store/authSlice";
import { CartHeader } from "./CartHeader";
import { CartContent } from "./CartContent";
import { CartSummary } from "./CartSummary";
import { EmptyCart } from "./EmptyCart";
import { AuthRequiredCart } from "./AuthRequiredCart";
import { LoginModal } from "./LoginModal";
import { useCartEvents } from "../hooks/useCartEvents";
import { useLoginModal } from "../hooks/useLoginModal";
import { useEventBus } from "../hooks/useEventBus";
import "./CartManager.css";

export const CartManager: React.FC = () => {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  const { isAuthenticated, user, token } = useSelector(
    (state: RootState) => state.auth
  );
  const dispatch = useDispatch();
  const { navigate } = useEventBus();

  // Custom hooks for cart events and login modal
  const { pendingCartItem, setPendingCartItem, handlePendingCartItem } =
    useCartEvents();

  const {
    isOpen: isLoginModalOpen,
    message: loginMessage,
    closeModal: closeLoginModal,
    handleLoginSuccess,
  } = useLoginModal();

  // Debug auth state and handle invalid state
  useEffect(() => {
    console.log("Cart-checkout-mfe: Auth state changed", {
      isAuthenticated,
      user: user?.username || user?.email,
      tokenExists: !!token,
      storedToken: !!localStorage.getItem("auth_token"),
      currentPath,
      shouldShowLogout: isAuthenticated && currentPath !== "/cart",
    });

    // Handle edge case where token exists but user is null (invalid state)
    if (isAuthenticated && !user) {
      console.warn(
        "Cart-checkout-mfe: Invalid auth state - token exists but user is null. Logging out."
      );
      dispatch(logout());
    }
  }, [isAuthenticated, user, token, currentPath, dispatch]);

  // Listen for route changes
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // API hooks
  const {
    data: cart,
    isLoading: cartLoading,
    error: cartError,
  } = useGetCartQuery(user?.id || "", { skip: !isAuthenticated || !user?.id });
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [clearCart] = useClearCartMutation();
  const [addToCart] = useAddToCartMutation();
  const [reduceItemByOne] = useReduceItemByOneMutation();

  const handleIncreaseQuantity = async (productId: string) => {
    try {
      if (!user?.id) {
        throw new Error("User ID not available");
      }

      await addToCart({
        userId: user.id,
        productId: productId,
        quantity: 1,
      }).unwrap();
    } catch (error) {
      console.error("Failed to increase item quantity:", error);
      alert("Failed to increase item quantity.");
    }
  };

  const handleDecreaseQuantity = async (productId: string) => {
    try {
      if (!user?.id) {
        throw new Error("User ID not available");
      }

      await reduceItemByOne({
        productId: productId,
      }).unwrap();
    } catch (error) {
      console.error("Failed to decrease item quantity:", error);
      alert("Failed to decrease item quantity.");
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    try {
      if (!user?.id) {
        throw new Error("User ID not available");
      }

      await removeFromCart({ productId: cartItemId }).unwrap();
    } catch (error) {
      console.error("Failed to remove item from cart:", error);
      alert("Failed to remove item from cart.");
    }
  };

  const handleClearCart = async () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      try {
        if (!user?.id) {
          throw new Error("User ID not available");
        }

        await clearCart(user.id).unwrap();
      } catch (error) {
        console.error("Failed to clear cart:", error);
        alert("Failed to clear cart.");
      }
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  // On non-cart pages, only show login modal when needed
  if (currentPath !== "/cart") {
    return (
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => {
          closeLoginModal();
          setPendingCartItem(null);
        }}
        onLoginSuccess={handleLoginSuccess}
        message={loginMessage || "Please log in to add items to your cart"}
      />
    );
  }

  // On cart page - show full cart interface
  if (!isAuthenticated) {
    return (
      <>
        <AuthRequiredCart onLoginSuccess={handleLoginSuccess} />
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => {
            closeLoginModal();
            setPendingCartItem(null);
          }}
          onLoginSuccess={handleLoginSuccess}
          message={loginMessage || "Please log in to add items to your cart"}
        />
      </>
    );
  }

  return (
    <div className="cart-manager">
      <CartHeader user={user} onLogout={handleLogout} />

      {cartLoading ? (
        <div className="loading">Loading your cart...</div>
      ) : cartError ? (
        <div className="error">Error loading cart. Please try again.</div>
      ) : !cart || !cart.items || cart.items.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="cart-content">
          <CartContent
            items={cart.items}
            onIncreaseQuantity={handleIncreaseQuantity}
            onDecreaseQuantity={handleDecreaseQuantity}
            onRemoveItem={handleRemoveItem}
          />
          <CartSummary
            items={cart.items}
            total={
              cart.total ||
              cart.items.reduce(
                (sum, item) => sum + item.product.price * item.quantity,
                0
              )
            }
            itemCount={cart.items.length}
            onClearCart={handleClearCart}
          />
        </div>
      )}

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => {
          closeLoginModal();
          setPendingCartItem(null);
        }}
        onLoginSuccess={handleLoginSuccess}
        message={loginMessage || "Please log in to add items to your cart"}
      />
    </div>
  );
};
