/**
 * Simple JWT token generation utility for mock authentication
 * This creates a basic JWT-like token structure for development/demo purposes
 */

interface JWTPayload {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  role: "customer" | "supplier" | "steward";
  iat: number; // issued at
  exp: number; // expiration
}

// Simple base64 URL encode (for demo purposes)
function base64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

// Simple base64 URL decode (for demo purposes)
function base64UrlDecode(str: string): string {
  // Add padding if needed
  str += "==".substr(0, (4 - (str.length % 4)) % 4);
  // Replace URL-safe characters
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  return atob(str);
}

/**
 * Generate a JWT-like token for demo purposes
 */
export function generateJWTToken(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  role: "customer" | "supplier" | "steward";
}): string {
  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  const now = Math.floor(Date.now() / 1000);
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    role: user.role,
    iat: now,
    exp: now + 24 * 60 * 60, // 24 hours from now
  };

  // Create JWT structure: header.payload.signature
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));

  // For demo purposes, we'll create a simple signature based on the content
  const signature = base64UrlEncode(`signature_${user.id}_${now}`);

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Decode a JWT token (for demo purposes)
 */
export function decodeJWTToken(token: string): JWTPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(parts[1]));
    return payload;
  } catch (error) {
    console.error("Failed to decode JWT token:", error);
    return null;
  }
}

/**
 * Check if a JWT token is expired
 */
export function isTokenExpired(token: string): boolean {
  const payload = decodeJWTToken(token);
  if (!payload) {
    return true;
  }

  const now = Math.floor(Date.now() / 1000);
  return payload.exp < now;
}

/**
 * Validate a JWT token (basic validation for demo)
 */
export function validateJWTToken(token: string): boolean {
  if (!token || typeof token !== "string") {
    return false;
  }

  // Check format
  const parts = token.split(".");
  if (parts.length !== 3) {
    return false;
  }

  // Check if expired
  if (isTokenExpired(token)) {
    return false;
  }

  return true;
}
