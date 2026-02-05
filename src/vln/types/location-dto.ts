export interface Location {
    id: number;
    parent: number;
    name: string;
    childs?: number[]; // Optional vì có thể không có
    merge_city?: {     // Optional vì không phải tất cả đều có
        id: number;
        name: string;
    };
}

// Type cho toàn bộ response API
export interface LocationResponse {
    [key: string]: Location; // Key là string (dạng "0", "30", "24",...)
}
