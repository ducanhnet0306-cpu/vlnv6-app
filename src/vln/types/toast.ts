
export type ToastVariant = 'info' | 'success' | 'error' | 'warning';

export interface ToastData {
    id: number;
    message: string;
    variant: ToastVariant;
    duration: number;
}
