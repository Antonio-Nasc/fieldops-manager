import type { PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { useSyncColetas } from "../../features/coletas/hooks/useSyncColetas";
import {
  configureReactQueryOnlineManager,
  queryClient,
  useReactQueryFocusManager
} from "../lib/queryClient";

function ColetasSyncController() {
  useSyncColetas();
  return null;
}

export function AppProviders({ children }: PropsWithChildren) {
  configureReactQueryOnlineManager();
  useReactQueryFocusManager();

  return (
    <QueryClientProvider client={queryClient}>
      <ColetasSyncController />
      {children}
    </QueryClientProvider>
  );
}
