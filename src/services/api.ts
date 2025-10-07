import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  User,
  UserDetails,
  LoginRequest,
  LoginResponse,
  Cart,
  AddToCartRequest,
  UpdateCartItemRequest,
} from "../types/api";

// Enhanced base query with proper error handling for BFF responses
const baseQueryWithAuth = fetchBaseQuery({
  baseUrl: "http://localhost:3000/api",
  prepareHeaders: (headers, { getState }) => {
    // Get token from localStorage or state
    const token = localStorage.getItem("auth_token");
    console.log("prepareHeaders - Token from localStorage:", token);

    if (token) {
      // Ensure lowercase 'bearer' to match BFF authentication middleware
      headers.set("authorization", `bearer ${token}`);
      console.log(
        "prepareHeaders - Authorization header set:",
        `bearer ${token}`
      );
    } else {
      console.warn("prepareHeaders - No token found in localStorage");
    }

    headers.set("Content-Type", "application/json");

    return headers;
  },
});

// Custom base query with error handling
const baseQueryWithErrorHandling = async (
  args: any,
  api: any,
  extraOptions: any
) => {
  const result = await baseQueryWithAuth(args, api, extraOptions);

  // Handle BFF authentication error format
  if (result.error && result.error.status === 401) {
    console.error("Authentication failed:", result.error);
    // Clear invalid token from localStorage
    localStorage.removeItem("auth_token");

    // Dispatch logout action if available
    // api.dispatch(logout());
  }

  return result;
};

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: baseQueryWithErrorHandling,
  tagTypes: ["User", "Cart"],
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      transformResponse: (response: any) => {
        console.log("Login API response:", response);
        if (response && response.data) {
          // Transform BFF response to match our interface
          const transformedResponse = {
            user: {
              ...response.data.user,
              username:
                response.data.user.firstName +
                " " +
                response.data.user.lastName, // Create username from firstName + lastName
            },
            token: response.data.token,
          };
          console.log("Transformed login response:", transformedResponse);
          return transformedResponse;
        }
        return response;
      },
      invalidatesTags: ["User", "Cart"],
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["User", "Cart"],
    }),
    getCart: builder.query<Cart, string>({
      query: (userId) => {
        const token = localStorage.getItem("auth_token");
        console.log("getCart - Token:", token);
        console.log("getCart - UserId:", userId);
        return `/cart/${userId}`;
      },
      transformResponse: (response: any) => {
        console.log("Cart API response:", response);
        if (response && response.data) {
          return response.data;
        }
        return response;
      },
      providesTags: ["Cart"],
    }),
    addToCart: builder.mutation<Cart, AddToCartRequest & { userId: string }>({
      query: ({ userId, ...item }) => {
        console.log("RTK Query addToCart - userId:", userId);
        console.log("RTK Query addToCart - body item:", item);
        return {
          url: `/cart/items`,
          method: "POST",
          body: item,
        };
      },
      transformResponse: (response: any) => {
        console.log("Add to cart API response:", response);
        if (response && response.data) {
          return response.data;
        }
        return response;
      },
      invalidatesTags: ["Cart"],
    }),
    updateCartItem: builder.mutation<
      Cart,
      UpdateCartItemRequest & { productId: string }
    >({
      query: ({ productId }) => ({
        url: `/cart/items/${productId}`,
        method: "PUT",
        // body: { quantity },
      }),
      transformResponse: (response: any) => {
        console.log("Update cart item API response:", response);
        if (response && response.data) {
          return response.data;
        }
        return response;
      },
      invalidatesTags: ["Cart"],
    }),
    removeFromCart: builder.mutation<void, { productId: String }>({
      query: ({ productId }) => {
        console.log("RTK Query removeFromCart - productId:", productId);
        return {
          url: `/cart/items/${productId}`,
          method: "DELETE",
        };
      },
      transformResponse: (response: any) => {
        console.log("Remove from cart API response:", response);
        // API returns 204 No Content, so response might be empty
        return response;
      },
      invalidatesTags: ["Cart"],
    }),
    reduceItemByOne: builder.mutation<Cart, { productId: string }>({
      query: ({ productId }) => {
        console.log("RTK Query reduceItemByOne - productId:", productId);
        return {
          url: `/cart/items/${productId}`,
          method: "PUT",
        };
      },
      transformResponse: (response: any) => {
        console.log("Reduce item by one API response:", response);
        if (response && response.data) {
          return response.data;
        }
        return response;
      },
      invalidatesTags: ["Cart"],
    }),
    clearCart: builder.mutation<void, string>({
      query: (userId) => ({
        url: `/cart`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),
    getUserDetails: builder.query<UserDetails, string>({
      query: (userId) => {
        console.log("getUserDetails - UserId:", userId);
        return `/users/${userId}`;
      },
      transformResponse: (response: any) => {
        console.log("Get user details API response:", response);
        if (response && response.data) {
          return response.data;
        }
        return response;
      },
      providesTags: ["User"],
    }),
    updateUserDetails: builder.mutation<
      UserDetails,
      { userId: string } & Partial<UserDetails>
    >({
      query: ({ userId, ...userData }) => {
        console.log("Update user details - userId:", userId);
        console.log("Update user details - data:", userData);
        return {
          url: `/users/${userId}`,
          method: "PUT",
          body: userData,
        };
      },
      transformResponse: (response: any) => {
        console.log("Update user details API response:", response);
        if (response && response.data) {
          return response.data;
        }
        return response;
      },
      invalidatesTags: ["User"],
    }),
    createUser: builder.mutation<UserDetails, Partial<UserDetails>>({
      query: (userData) => {
        console.log("Create user - data:", userData);
        return {
          url: `/users`,
          method: "POST",
          body: userData,
        };
      },
      transformResponse: (response: any) => {
        console.log("Create user API response:", response);
        if (response && response.data) {
          return response.data;
        }
        return response;
      },
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
  useReduceItemByOneMutation,
  useClearCartMutation,
  useGetUserDetailsQuery,
  useUpdateUserDetailsMutation,
  useCreateUserMutation,
} = authApi;
