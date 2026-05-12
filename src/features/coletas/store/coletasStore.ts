import { create } from "zustand";
import type { ColetaStatus } from "../types/coleta";

export type ColetasStatusFilter = "todos" | ColetaStatus;

type ColetasUiState = {
  search: string;
  statusFilter: ColetasStatusFilter;
  setSearch: (search: string) => void;
  setStatusFilter: (statusFilter: ColetasStatusFilter) => void;
};

export const useColetasStore = create<ColetasUiState>((set) => ({
  search: "",
  statusFilter: "todos",
  setSearch: (search) => set({ search }),
  setStatusFilter: (statusFilter) => set({ statusFilter })
}));
