import { useEffect } from "react";
import * as Network from "expo-network";
import { AppState, Platform } from "react-native";
import type { AppStateStatus } from "react-native";
import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1000 * 60 * 60 * 24,
      networkMode: "always",
      retry: 1,
      staleTime: 1000 * 60
    },
    mutations: {
      networkMode: "always",
      retry: 0
    }
  }
});

let onlineManagerConfigured = false;

export function configureReactQueryOnlineManager() {
  if (onlineManagerConfigured) {
    return;
  }

  onlineManager.setEventListener((setOnline) => {
    let receivedListenerEvent = false;

    const subscription = Network.addNetworkStateListener((state) => {
      receivedListenerEvent = true;
      setOnline(Boolean(state.isConnected) && state.isInternetReachable !== false);
    });

    void Network.getNetworkStateAsync()
      .then((state) => {
        if (!receivedListenerEvent) {
          setOnline(Boolean(state.isConnected) && state.isInternetReachable !== false);
        }
      })
      .catch(() => {
        setOnline(false);
      });

    return () => subscription.remove();
  });

  onlineManagerConfigured = true;
}

export function useReactQueryFocusManager() {
  useEffect(() => {
    const onAppStateChange = (status: AppStateStatus) => {
      if (Platform.OS !== "web") {
        focusManager.setFocused(status === "active");
      }
    };

    const subscription = AppState.addEventListener("change", onAppStateChange);
    return () => subscription.remove();
  }, []);
}
