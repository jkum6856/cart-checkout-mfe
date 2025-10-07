// Hook for event bus functionality
import { useEffect, useCallback } from "react";

declare global {
  interface Window {
    root: any;
  }
}

export interface EventBusConfig {
  eventBus: any;
  EVENT_TYPES: any;
}

// Function to get event bus when needed
const getEventBus = (): EventBusConfig | null => {
  try {
    const rootModule = (window as any).root;
    if (rootModule && rootModule.eventBus && rootModule.EVENT_TYPES) {
      console.log("Cart-checkout-mfe: EventBus found successfully");
      return {
        eventBus: rootModule.eventBus,
        EVENT_TYPES: rootModule.EVENT_TYPES,
      };
    }
    console.warn(
      "Cart-checkout-mfe: window.root or eventBus not available yet"
    );
    return null;
  } catch (error) {
    console.error("Cart-checkout-mfe: Failed to load eventBus:", error);
    return null;
  }
};

export const useEventBus = () => {
  const eventBusConfig = getEventBus();

  const emitEvent = useCallback(
    (eventType: string, payload: any, source = "cart-checkout") => {
      if (eventBusConfig?.eventBus && eventBusConfig?.EVENT_TYPES) {
        eventBusConfig.eventBus.emit(eventType, payload, source);
      }
    },
    [eventBusConfig]
  );

  const navigate = useCallback(
    (path: string) => {
      if (eventBusConfig?.eventBus?.navigate) {
        eventBusConfig.eventBus.navigate(path);
      } else {
        window.history.pushState({}, "", path);
        window.dispatchEvent(new PopStateEvent("popstate", { state: {} }));
      }
    },
    [eventBusConfig]
  );

  const subscribeToEvents = useCallback(
    (eventHandlers: { [eventType: string]: (event: any) => void }) => {
      if (!eventBusConfig?.eventBus || !eventBusConfig?.EVENT_TYPES) {
        console.error(
          "Cart-checkout-mfe: EventBus or EVENT_TYPES not available for listener"
        );
        return () => {};
      }

      const unsubscribers: (() => void)[] = [];

      Object.entries(eventHandlers).forEach(([eventType, handler]) => {
        const unsubscribe = eventBusConfig.eventBus.on(eventType, handler);
        unsubscribers.push(unsubscribe);
      });

      return () => {
        unsubscribers.forEach((unsubscribe) => unsubscribe());
      };
    },
    [eventBusConfig]
  );

  return {
    eventBusConfig,
    emitEvent,
    navigate,
    subscribeToEvents,
  };
};
