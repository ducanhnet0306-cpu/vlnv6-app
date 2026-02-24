import { create } from "zustand";
import { ToastData, ToastVariant } from "@/types/toast";

interface ToastState {
    toast: ToastData | null;
    show: (message: string, variant?: ToastVariant, duration?: number) => void;
    hide: () => void;
}

let _toastId = 0;

export const useToastStore = create<ToastState>((set) => ({
    toast: null,
    show: (message, variant = 'info', duration = 3000) => {
        _toastId += 1;
        set({ toast: { id: _toastId, message, variant, duration } });
    },
    hide: () => set({ toast: null }),
}));