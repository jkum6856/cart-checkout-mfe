import React from "react";
import { Provider } from "react-redux";
import { store } from "./store/store";
import { CartManager } from "./components/CartManager";
import { CheckoutPage } from "./components/CheckoutPage";

export default function Root(props: any) {
  const currentPath = window.location.pathname;

  return (
    <Provider store={store}>
      {currentPath === "/checkout" ? <CheckoutPage /> : <CartManager />}
    </Provider>
  );
}
