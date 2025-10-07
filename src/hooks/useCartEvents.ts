// Hook for handling cart-related events
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";
import { useAddToCartMutation } from "../services/api";
import { useEventBus } from "./useEventBus";

interface PendingCartItem {
  productId: string;
  quantity: number;
}

export const useCartEvents = () => {
  const [pendingCartItem, setPendingCartItem] =
    useState<PendingCartItem | null>(null);
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth
  );
  const { eventBusConfig, emitEvent, subscribeToEvents } = useEventBus();
  const [addToCart] = useAddToCartMutation();

  // Listen for add to cart events from other MFEs
  useEffect(() => {
    console.log("Cart-checkout-mfe: Setting up event listeners", {
      eventBus: !!eventBusConfig?.eventBus,
      EVENT_TYPES: !!eventBusConfig?.EVENT_TYPES,
    });

    if (!eventBusConfig?.eventBus) return;

    const unsubscribe = subscribeToEvents({
      [eventBusConfig?.EVENT_TYPES?.ADD_TO_CART || "ADD_TO_CART"]: (
        event: any
      ) => {
        console.log("Cart-checkout-mfe: Received ADD_TO_CART event:", event);
        handleAddToCartEvent(
          event.payload.productId,
          event.payload.quantity || 1
        );
      },

      LOGIN_SUCCESS: async (event: any) => {
        console.log("Cart-checkout-mfe: Received LOGIN_SUCCESS event:", event);
        if (pendingCartItem) {
          await handlePendingCartItem();
        } else {
          // No pending cart item, just close the login modal
          console.log("No pending cart item, closing login modal");
          emitEvent("LOGIN_MODAL_HIDE", {
            source: "cart-checkout",
            success: true,
            message: "Successfully logged in!",
          });
        }
      },
    });

    return unsubscribe;
  }, [isAuthenticated, eventBusConfig, pendingCartItem]);

  const handleAddToCartEvent = async (productId: string, quantity: number) => {
    console.log("Cart-checkout-mfe: handleAddToCartEvent called", {
      productId,
      quantity,
      isAuthenticated,
      user,
      currentPath: window.location.pathname,
    });

    if (!isAuthenticated) {
      console.log(
        "Cart-checkout-mfe: User not authenticated, storing pending item"
      );
      setPendingCartItem({ productId, quantity });

      // Emit event to show login modal
      emitEvent("LOGIN_MODAL_SHOW", {
        source: "cart-checkout",
        pendingItem: { productId, quantity },
        reason: "add_to_cart",
      });

      return { type: "SHOW_LOGIN_MODAL", pendingItem: { productId, quantity } };
    }

    try {
      if (!user?.id) {
        throw new Error("User ID not available");
      }

      const addToCartPayload = {
        userId: user.id,
        productId: productId,
        quantity: quantity,
      };

      console.log(
        "Cart-checkout-mfe: Sending add to cart request:",
        addToCartPayload
      );

      await addToCart(addToCartPayload).unwrap();

      // Emit cart updated event
      if (eventBusConfig?.eventBus && eventBusConfig?.EVENT_TYPES) {
        emitEvent(eventBusConfig.EVENT_TYPES.CART_UPDATED, {
          itemCount: 1, // This would ideally come from the actual cart count
        });
      }

      console.log("Item added to cart successfully");
      return {
        type: "SUCCESS",
        message: `Product ${productId} added to cart successfully!`,
      };
    } catch (error: any) {
      console.error("Failed to add item to cart:", error);

      // Handle case where cart API is not implemented yet
      if (error.status === 404) {
        console.log("Cart API not implemented, showing demo success message");

        // Emit cart updated event anyway for demo purposes
        if (eventBusConfig?.eventBus && eventBusConfig?.EVENT_TYPES) {
          emitEvent(eventBusConfig.EVENT_TYPES.CART_UPDATED, { itemCount: 1 });
        }

        return {
          type: "DEMO_SUCCESS",
          message: `Demo: Product ${productId} would be added to cart (Cart API not implemented yet)`,
        };
      } else {
        return {
          type: "ERROR",
          message: "Failed to add item to cart. Please try again.",
        };
      }
    }
  };

  const handlePendingCartItem = async () => {
    if (!pendingCartItem || !isAuthenticated || !user?.id) {
      setPendingCartItem(null);
      return null;
    }

    try {
      await addToCart({
        userId: user.id,
        productId: pendingCartItem.productId,
        quantity: pendingCartItem.quantity,
      }).unwrap();

      // Emit cart updated event
      if (eventBusConfig?.eventBus && eventBusConfig?.EVENT_TYPES) {
        emitEvent(eventBusConfig.EVENT_TYPES.CART_UPDATED, { itemCount: 1 });
      }

      setPendingCartItem(null);
      console.log("Pending cart item processed successfully after login");

      // Emit event to hide login modal
      emitEvent("LOGIN_MODAL_HIDE", {
        source: "cart-checkout",
        success: true,
        message: "Item added to cart after login!",
      });

      return { type: "SUCCESS", message: "Item added after login!" };
    } catch (error: any) {
      console.error("Failed to process pending cart item:", error);

      // Handle case where cart API is not implemented yet
      if (error.status === 404) {
        const result = {
          type: "DEMO_SUCCESS",
          message: `Demo: Product ${pendingCartItem.productId} would be added to cart (Cart API not implemented yet)`,
        };
        setPendingCartItem(null);

        // Emit event to hide login modal
        emitEvent("LOGIN_MODAL_HIDE", {
          source: "cart-checkout",
          success: true,
          message: result.message,
        });

        return result;
      } else {
        const result = {
          type: "ERROR",
          message: "Failed to add item to cart. Please try again.",
        };
        setPendingCartItem(null);

        // Emit event to hide login modal with error
        emitEvent("LOGIN_MODAL_HIDE", {
          source: "cart-checkout",
          success: false,
          error: result.message,
        });

        return result;
      }
    }
  };

  return {
    pendingCartItem,
    setPendingCartItem,
    handleAddToCartEvent,
    handlePendingCartItem,
  };
};
