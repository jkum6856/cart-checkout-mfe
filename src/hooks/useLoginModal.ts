// Hook for managing login modal via EventBus
import { useState, useEffect } from "react";
import { useEventBus } from "./useEventBus";

interface LoginModalState {
  isOpen: boolean;
  message?: string;
  pendingItem?: {
    productId: string;
    quantity: number;
  };
  source?: string;
  reason?: string;
}

export const useLoginModal = () => {
  const [modalState, setModalState] = useState<LoginModalState>({
    isOpen: false,
  });

  const { subscribeToEvents, emitEvent } = useEventBus();

  // Listen for login modal events
  useEffect(() => {
    console.log("Setting up login modal event listeners");

    const unsubscribe = subscribeToEvents({
      LOGIN_MODAL_SHOW: (event: any) => {
        console.log("Received LOGIN_MODAL_SHOW event:", event);
        const { source, pendingItem, reason } = event.payload;

        let message = "Please log in to continue";
        if (reason === "add_to_cart" && pendingItem) {
          message = `Please log in to add Product ${pendingItem.productId} to your cart`;
        } else if (reason === "manual_login" && source === "navbar") {
          message = "Please log in to access your account";
        }

        setModalState({
          isOpen: true,
          message,
          pendingItem,
          source,
          reason,
        });
      },

      LOGIN_MODAL_HIDE: (event: any) => {
        console.log("Received LOGIN_MODAL_HIDE event:", event);
        setModalState({
          isOpen: false,
        });
      },
    });

    return unsubscribe;
  }, [subscribeToEvents]);

  const closeModal = () => {
    console.log("Closing login modal manually");
    setModalState({
      isOpen: false,
    });
  };

  const handleLoginSuccess = () => {
    console.log("Login successful, emitting LOGIN_SUCCESS event");

    // Emit LOGIN_SUCCESS event so useCartEvents can process pending items
    emitEvent("LOGIN_SUCCESS", {
      source: "login-modal",
      previousModalState: modalState,
    });

    // Don't close modal immediately - let useCartEvents handle it
    // The modal will be closed by LOGIN_MODAL_HIDE event after processing pending item
  };

  return {
    isOpen: modalState.isOpen,
    message: modalState.message,
    pendingItem: modalState.pendingItem,
    closeModal,
    handleLoginSuccess,
  };
};
