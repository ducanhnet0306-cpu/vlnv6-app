/**
 * Chuyển chuỗi thành slug thân thiện với URL và thêm `id` vào cuối.
 * Ví dụ: "Công ty ABC" + id123 => "cong-ty-abc-id123"
 */
export function slugify(input: string, id: string | number): string {
    if (!input) return '';

    // Cắt khoảng trắng đầu/cuối và chuyển về chữ thường
    const trimmed = input.trim().toLowerCase();

    // Chuẩn hóa Unicode để tách dấu, sau đó loại bỏ ký tự kết hợp
    const normalized = trimmed.normalize('NFKD').replace(/\p{Diacritic}/gu, '');

    // Loại bỏ ký tự không phải chữ/số, không phải khoảng trắng, không phải dấu gạch ngang
    const cleaned = normalized.replace(/[^a-z0-9\s-]/g, '');

    // Thay khoảng trắng và các gạch ngang liên tiếp bằng một dấu gạch ngang
    const slug = cleaned.replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '');

    return `${slug}-id${id}`;
}

export default slugify;
