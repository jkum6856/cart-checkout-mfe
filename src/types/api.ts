// API-related type definitions

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "customer" | "supplier" | "steward";
  username?: string; // Computed field for backward compatibility
}

export interface UserDetails {
  id: string;
  username: string;
  email: string;
  role?: string;
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  description?: string;
  error?: string;
}

export interface CartItem {
  id?: number;
  productId: string;
  quantity: number;
  product: Product;
}

export interface Cart {
  id: number;
  user_id: number;
  items: CartItem[];
  total: number;
}

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  productId: string;
}

export interface RemoveFromCartRequest {
  userId: string;
  cart_item_id: number;
}
