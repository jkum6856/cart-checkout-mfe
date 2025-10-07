// Test component to verify the login modal event flow
import React from "react";
import { useEventBus } from "../hooks/useEventBus";

export const TestEventEmitter: React.FC = () => {
  const { emitEvent } = useEventBus();

  const testLoginModalShow = () => {
    console.log("Testing LOGIN_MODAL_SHOW event emission");
    emitEvent("LOGIN_MODAL_SHOW", {
      source: "test-component",
      pendingItem: { productId: "test-product-123", quantity: 1 },
      reason: "add_to_cart",
    });
  };

  const testAddToCart = () => {
    console.log("Testing ADD_TO_CART event emission (unauthenticated)");
    emitEvent("ADD_TO_CART", {
      productId: "test-product-456",
      quantity: 2,
    });
  };

  return (
    <div style={{ padding: "20px", background: "#f0f0f0", margin: "10px" }}>
      <h3>Event Bus Test Component</h3>
      <button
        onClick={testLoginModalShow}
        style={{
          margin: "5px",
          padding: "10px",
          background: "#007bff",
          color: "white",
          border: "none",
        }}
      >
        Test LOGIN_MODAL_SHOW Event
      </button>
      <button
        onClick={testAddToCart}
        style={{
          margin: "5px",
          padding: "10px",
          background: "#28a745",
          color: "white",
          border: "none",
        }}
      >
        Test ADD_TO_CART Event
      </button>
      <p>
        <small>Check console for event logs</small>
      </p>
    </div>
  );
};
