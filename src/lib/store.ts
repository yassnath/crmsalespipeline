import { create } from "zustand";

type UiStore = {
  sidebarOpen: boolean;
  commandOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCommandOpen: (open: boolean) => void;
};

export const useUiStore = create<UiStore>((set) => ({
  sidebarOpen: true,
  commandOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setCommandOpen: (open) => set({ commandOpen: open })
}));
