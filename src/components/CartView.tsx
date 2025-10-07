import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";
import {
  useGetCartQuery,
  useAddToCartMutation,
  useReduceItemByOneMutation,
  useRemoveFromCartMutation,
} from "../services/api";
import "./CartView.css";

const CartView: React.FC = () => {
  const { user, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );
  const [addToCart] = useAddToCartMutation();
  const [reduceItemByOne] = useReduceItemByOneMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [updatingItems, setUpdatingItems] = useState<Set<number>>(new Set());

  // Early return if not authenticated
  if (!isAuthenticated || !user?.id) {
    return (
      <div className="cart-view">
        <div className="cart-header">
          <h1>Your Cart</h1>
        </div>
        <div className="error">
          <p>Please log in to view your cart.</p>
        </div>
      </div>
    );
  }

  // Fetch cart data
  const {
    data: cart,
    error,
    isLoading,
    refetch,
  } = useGetCartQuery(user.id, {
    pollingInterval: 30000, // Refresh every 30 seconds
  });

  // Debug cart data
  React.useEffect(() => {
    if (cart) {
      console.log("Cart data received:", JSON.stringify(cart, null, 2));
      cart.items?.forEach((item, index) => {
        console.log(`Item ${index}:`, {
          id: item.product.id,
          productId: item.productId,
          quantity: item.quantity,
          product: item.product,
        });
      });
    }
  }, [cart]);

  if (isLoading) {
    return (
      <div className="cart-view">
        <div className="cart-header">
          <h1>Your Cart</h1>
        </div>
        <div className="loading">
          <p>Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cart-view">
        <div className="cart-header">
          <h1>Your Cart</h1>
        </div>
        <div className="error">
          <p>Failed to load cart. Please try again.</p>
          <button onClick={() => refetch()} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const handleQuantityChange = async (
    itemIndex: number,
    newQuantity: number
  ) => {
    if (!user?.id || newQuantity < 1 || !cart?.items[itemIndex]) return;

    console.log(
      `itemIndex ${itemIndex} requested new quantity: ${newQuantity}`
    );

    const item = cart.items[itemIndex];
    const currentQuantity = item.quantity;
    const quantityChange = newQuantity - currentQuantity;

    console.log(
      `${item.product.name}: current=${currentQuantity}, new=${newQuantity}, change=${quantityChange}`
    );

    setUpdatingItems((prev) => new Set(prev).add(itemIndex));

    try {
      if (quantityChange > 0) {
        // Increasing quantity - send the amount to add (always 1 for +1 button)
        const updatePayload = {
          userId: user.id,
          productId: item.productId,
          quantity: 1, // Always add 1 when increasing
        };
        console.log("Increase payload:", updatePayload);

        const result = await addToCart(updatePayload).unwrap();
        console.log("Increase result:", result);
        console.log(`Successfully increased ${item.product.name} by 1`);
      } else if (quantityChange < 0) {
        // Decreasing quantity - use the new reduce by one endpoint
        console.log("Decreasing quantity for product:", item.product.id);

        const reducePayload = {
          productId: item.product.id.toString(),
        };
        console.log("Reduce payload:", reducePayload);

        const result = await reduceItemByOne(reducePayload).unwrap();
        console.log("Reduce result:", result);
        console.log(`Successfully decreased ${item.product.name} by 1`);
      }
    } catch (error) {
      console.error("Failed to update cart item:", error);
      alert("Failed to update item quantity. Please try again.");
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(itemIndex);
        return newSet;
      });
    }
  };

  const handleRemoveItem = async (productId: string, productName: string) => {
    if (
      !confirm(
        `Are you sure you want to remove "${productName}" from your cart?`
      )
    ) {
      return;
    }

    try {
      console.log("Removing item with productId:", productId);

      const removePayload = {
        productId: productId,
      };
      console.log("Remove payload:", removePayload);

      await removeFromCart(removePayload).unwrap();
      console.log(`Successfully removed ${productName} from cart`);
    } catch (error) {
      console.error("Failed to remove cart item:", error);
      alert("Failed to remove item from cart. Please try again.");
    }
  };

  const isEmpty = !cart?.items || cart.items.length === 0;

  const handleBackToHome = () => {
    window.location.href = "/";
  };

  return (
    <div className="cart-view">
      <div className="cart-header">
        <div className="cart-header-left">
          <button onClick={handleBackToHome} className="back-to-home-btn">
            ← Back to Home
          </button>
        </div>
        <h1>Your Cart</h1>
        <div className="cart-header-right">
          {/* Space for future buttons like clear cart */}
        </div>
      </div>

      {isEmpty ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Add some products to get started!</p>
        </div>
      ) : (
        <div className="cart-content">
          <p>Items in cart: {cart.items.length}</p>
          <p>Total: ${cart.total ? cart.total.toFixed(2) : "0.00"}</p>

          <div className="cart-items">
            <h3>Cart Items:</h3>
            {cart.items &&
              cart.items.map((item, index) => {
                // Use productId as identifier since id is undefined
                const itemId = item.id || `${item.productId}-${index}`;
                const isUpdating = updatingItems.has(index); // Use index temporarily
                return (
                  <div
                    key={`cart-item-${itemId}`}
                    className="cart-item"
                    style={{
                      border: "1px solid #ccc",
                      margin: "10px",
                      padding: "15px",
                      backgroundColor: isUpdating ? "#f0f0f0" : "white",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <h4>{item.product.name}</h4>
                        <p>Price: ${item.product.price} each</p>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                          }}
                        >
                          <button
                            onClick={() =>
                              handleQuantityChange(index, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1 || isUpdating}
                            style={{
                              padding: "5px 10px",
                              backgroundColor: "#dc3545",
                              color: "white",
                              border: "none",
                              cursor:
                                item.quantity <= 1 || isUpdating
                                  ? "not-allowed"
                                  : "pointer",
                            }}
                          >
                            -
                          </button>

                          <span
                            style={{ padding: "5px 15px", fontWeight: "bold" }}
                          >
                            {isUpdating ? "..." : item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              handleQuantityChange(index, item.quantity + 1)
                            }
                            disabled={isUpdating}
                            style={{
                              padding: "5px 10px",
                              backgroundColor: "#28a745",
                              color: "white",
                              border: "none",
                              cursor: isUpdating ? "not-allowed" : "pointer",
                            }}
                          >
                            +
                          </button>
                        </div>

                        <div style={{ textAlign: "right" }}>
                          <p>
                            <strong>
                              Total: $
                              {(item.product.price * item.quantity).toFixed(2)}
                            </strong>
                          </p>
                          <button
                            onClick={() =>
                              handleRemoveItem(
                                item.product.id.toString(),
                                item.product.name
                              )
                            }
                            disabled={isUpdating}
                            style={{
                              padding: "5px 10px",
                              backgroundColor: "#6c757d",
                              color: "white",
                              border: "none",
                              cursor: isUpdating ? "not-allowed" : "pointer",
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CartView;
