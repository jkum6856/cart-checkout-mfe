import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";
import {
  useGetUserDetailsQuery,
  useUpdateUserDetailsMutation,
  useCreateUserMutation,
  useGetCartQuery,
} from "../services/api";
import { UserDetails } from "../types/api";
import "./CheckoutPage.css";

export const CheckoutPage: React.FC = () => {
  const { user, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [formData, setFormData] = useState<Partial<UserDetails>>({
    username: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  // API hooks
  const {
    data: userDetails,
    isLoading: userDetailsLoading,
    error: userDetailsError,
  } = useGetUserDetailsQuery(user?.id || "", {
    skip: !user?.id,
  });

  const { data: cart } = useGetCartQuery(user?.id || "", {
    skip: !user?.id,
  });

  const [updateUserDetails, { isLoading: isUpdating }] =
    useUpdateUserDetailsMutation();
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();

  // Check if user details exist in database
  const userDetailsExist = userDetails !== null && userDetails !== undefined;

  // Check if user details are complete
  const areDetailsComplete = (details: UserDetails | undefined | null) => {
    return (
      details &&
      details.username &&
      details.email &&
      details.street &&
      details.city &&
      details.state &&
      details.zipCode &&
      details.country
    );
  };

  useEffect(() => {
    if (userDetails) {
      setFormData({
        username: userDetails.username || "",
        email: userDetails.email || "",
        street: userDetails.street || "",
        city: userDetails.city || "",
        state: userDetails.state || "",
        zipCode: userDetails.zipCode || "",
        country: userDetails.country || "",
      });
    } else if (user) {
      // Pre-fill with available user data when no details exist in DB
      setFormData((prev) => ({
        ...prev,
        username: user.username || `${user.firstName} ${user.lastName}` || "",
        email: user.email || "",
      }));
    }
  }, [userDetails, user]);

  // Show form ONLY if user doesn't exist in database
  useEffect(() => {
    if (!userDetailsLoading) {
      if (!userDetailsExist) {
        setIsEditingDetails(true);
      } else {
        setIsEditingDetails(false);
      }
    }
  }, [userDetails, userDetailsLoading, userDetailsExist]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitDetails = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) return;

    try {
      if (userDetailsExist) {
        // User exists in database - UPDATE
        await updateUserDetails({
          userId: user.id,
          ...formData,
        }).unwrap();
      } else {
        // User doesn't exist in database - CREATE
        await createUser({
          //   id: user.id, // Include user ID for BFF validation
          ...formData,
        }).unwrap();
      }

      setIsEditingDetails(false);
    } catch (error) {
      console.error("Failed to save user details:", error);
      alert("Failed to save your details. Please try again.");
    }
  };

  const handleProceedToPayment = () => {
    // TODO: Implement payment processing
    alert("Payment processing will be implemented here");
  };

  if (!isAuthenticated) {
    return (
      <div className="checkout-page">
        <div className="checkout-error">
          <h2>Authentication Required</h2>
          <p>Please log in to proceed with checkout.</p>
        </div>
      </div>
    );
  }

  if (userDetailsLoading) {
    return (
      <div className="checkout-page">
        <div className="loading">Loading your details...</div>
      </div>
    );
  }

  const cartTotal =
    cart?.total ||
    cart?.items?.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    ) ||
    0;

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <h1 className="checkout-title">Checkout</h1>

        {/* User Details Section */}
        <div className="checkout-section">
          <h2 className="section-title">
            {!userDetailsExist
              ? "We need to know a bit about you to complete your purchase"
              : !areDetailsComplete(userDetails)
              ? "Please complete your delivery information"
              : "Delivery Information"}
          </h2>

          {isEditingDetails ? (
            <form onSubmit={handleSubmitDetails} className="user-details-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="username">Full Name *</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username || ""}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email || ""}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="street">Street Address *</label>
                <input
                  type="text"
                  id="street"
                  name="street"
                  value={formData.street || ""}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter your street address"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">City *</label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city || ""}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter your city"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="state">State *</label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={formData.state || ""}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter your state"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="zipCode">ZIP Code *</label>
                  <input
                    type="text"
                    id="zipCode"
                    name="zipCode"
                    value={formData.zipCode || ""}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter ZIP code"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="country">Country *</label>
                  <input
                    type="text"
                    id="country"
                    name="country"
                    value={formData.country || ""}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter your country"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="save-details-btn"
                  disabled={isUpdating || isCreating}
                >
                  {isUpdating || isCreating ? "Saving..." : "Save Details"}
                </button>
              </div>
            </form>
          ) : userDetailsExist ? (
            <div className="user-details-display">
              <div className="details-grid">
                <div className="detail-item">
                  <strong>Name:</strong>{" "}
                  {userDetails?.username || "Not provided"}
                </div>
                <div className="detail-item">
                  <strong>Email:</strong> {userDetails?.email || "Not provided"}
                </div>
                <div className="detail-item">
                  <strong>Address:</strong>{" "}
                  {userDetails?.street || "Not provided"}
                </div>
                <div className="detail-item">
                  <strong>City:</strong>{" "}
                  {userDetails?.city
                    ? `${userDetails.city}, ${userDetails.state || ""} ${
                        userDetails.zipCode || ""
                      }`.trim()
                    : "Not provided"}
                </div>
                <div className="detail-item">
                  <strong>Country:</strong>{" "}
                  {userDetails?.country || "Not provided"}
                </div>
              </div>
              <button
                className="edit-details-btn"
                onClick={() => setIsEditingDetails(true)}
              >
                {areDetailsComplete(userDetails)
                  ? "Edit Details"
                  : "Complete Details"}
              </button>
            </div>
          ) : null}
        </div>

        {/* Order Summary Section */}
        {cart && cart.items && cart.items.length > 0 && (
          <div className="checkout-section">
            <h2 className="section-title">Order Summary</h2>
            <div className="order-summary-checkout">
              {cart.items.map((item, index) => (
                <div
                  key={item.productId || `item-${index}`}
                  className="order-item"
                >
                  <div className="item-info">
                    <span className="item-name">{item.product.name}</span>
                    <span className="item-quantity">x{item.quantity}</span>
                  </div>
                  <span className="item-total">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="order-total">
                <strong>Total: ${cartTotal.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Payment Section */}
        {areDetailsComplete(userDetails) && !isEditingDetails && (
          <div className="checkout-section">
            <h2 className="section-title">Payment</h2>
            <div className="payment-section">
              <p>Payment processing will be available soon.</p>
              <button
                className="proceed-payment-btn"
                onClick={handleProceedToPayment}
              >
                Proceed to Payment (${cartTotal.toFixed(2)})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
