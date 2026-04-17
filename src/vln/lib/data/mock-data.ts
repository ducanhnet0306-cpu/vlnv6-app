import { SERVICE_DISPLAY } from "@/constants/service-display";
import { JobItem, JobSuggests } from "@/types/job-dto";

export const sampleProducts: JobItem[] = [
    {
        // 1. OUTSTANDING service - Việc làm nổi bật cao cấp
        id: 70610001,
        user_id: 3605001,
        city_id: 30, // TP.HCM
        district_id: 376, // Bình Thạnh
        category_id: 2,
        subcategory_id: 3,
        category_ids: [2, 3, 11],
        is_company: true,
        job_types: [11],
        title: "GIÁM ĐỐC KINH DOANH - LƯƠNG TRÊN 100 TRIỆU",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/02/06/001/company-premium.jpg"],
        total_images: 5,
        price: 120000000,
        price_display: "100 - 150 triệu/tháng",
        url: "/tuyen-dung-giam-doc-kinh-doanh-id70610001",
        service_id: SERVICE_DISPLAY.OUTSTANDING,
        service_ids: [SERVICE_DISPLAY.OUTSTANDING, SERVICE_DISPLAY.HOT, SERVICE_DISPLAY.URGENT],
        publish_at: "2026-02-06T09:30:00+07:00",
        publish_display: "15 phút trước",
        service_end: "2026-03-06T09:30:00+07:00",
        location: "Quận Bình Thạnh, TP.HCM",
        company_name: "CÔNG TY CP TẬP ĐOÀN VINGROUP",
        company_image: "https://cloud.muaban.net/orgs/2025/01/01/001/vingroup-logo.png",
        is_partner: true,
        org_id: 1001,
        org_level: 3,
        experience: 605, // Trên 5 năm
        sort: 260206093000,
        job_sort: 9999,
        is_expired: false,
        phone: "0909123456",
        phone_display: "0909 123 ****",
        allow_apply: true,
        icon_pos: { x: "50", y: "100" },
        is_job_delete: false,
        org: {
            id: 1001,
            is_partner: true,
            org_level: 3
        }
    },
    {
        // 2. HIGHT service - Cao cấp
        id: 70610002,
        user_id: 3605002,
        city_id: 24, // Hà Nội
        district_id: 289, // Ba Đình
        category_id: 2,
        subcategory_id: 5,
        category_ids: [2, 5, 12],
        is_company: true,
        job_types: [12],
        title: "CHUYÊN VIÊN PHÂN TÍCH TÀI CHÍNH NGÂN HÀNG",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/02/06/002/finance-analyst.jpg"],
        total_images: 3,
        price: 50000000,
        price_display: "40 - 50 triệu/tháng",
        url: "/tuyen-dung-chuyen-vien-tai-chinh-id70610002",
        service_id: SERVICE_DISPLAY.HIGHT,
        service_ids: [SERVICE_DISPLAY.HIGHT],
        publish_at: "2026-02-06T08:45:00+07:00",
        publish_display: "1 giờ trước",
        service_end: "2026-03-06T08:45:00+07:00",
        location: "Quận Ba Đình, Hà Nội",
        company_name: "CÔNG TY TNHH SAMSUNG ELECTRONICS VIỆT NAM",
        company_image: "https://cloud.muaban.net/orgs/2025/01/02/002/samsung-logo.png",
        is_partner: true,
        org_id: 1002,
        org_level: 3,
        experience: 603, // 2-3 năm
        sort: 260206084500,
        job_sort: 8000,
        is_expired: false,
        phone: "0918234567",
        phone_display: "0918 234 ****",
        allow_apply: true,
        icon_pos: { x: "150", y: "200" },
        is_job_delete: false
    },
    {
        // 3. PROFESSIONAL service - Chuyên nghiệp
        id: 70610003,
        user_id: 3605003,
        city_id: 28, // Hải Phòng
        district_id: 347, // Hồng Bàng
        category_id: 2,
        subcategory_id: 7,
        category_ids: [2, 7, 15],
        is_company: true,
        job_types: [15],
        title: "KỸ SƯ CƠ KHÍ CHẾ TẠO MÁY",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/02/06/003/mechanical-engineer.jpg"],
        total_images: 4,
        price: 35000000,
        price_display: "30 - 35 triệu/tháng",
        url: "/tuyen-dung-ky-su-co-khi-id70610003",
        service_id: SERVICE_DISPLAY.PROFESSIONAL,
        service_ids: [SERVICE_DISPLAY.PROFESSIONAL],
        publish_at: "2026-02-06T07:30:00+07:00",
        publish_display: "2 giờ trước",
        service_end: "2026-03-06T07:30:00+07:00",
        location: "Quận Hồng Bàng, Hải Phòng",
        company_name: "CÔNG TY CP VINAMILK",
        company_image: "https://cloud.muaban.net/orgs/2025/01/03/003/vinamilk-logo.png",
        is_partner: false,
        org_id: 1003,
        org_level: 2,
        experience: 604, // 3-5 năm
        sort: 260206073000,
        job_sort: 7000,
        is_expired: false,
        phone: "0927345678",
        phone_display: "0927 345 ****",
        allow_apply: false,
        icon_pos: { x: "250", y: "300" },
        is_job_delete: false
    },
    {
        // 4. STANDARD service - Tiêu chuẩn
        id: 70610004,
        user_id: 3605004,
        city_id: 15, // Đà Nẵng
        district_id: 192, // Hải Châu
        category_id: 2,
        subcategory_id: 8,
        category_ids: [2, 8, 20],
        is_company: false,
        job_types: [20],
        title: "NHÂN VIÊN MARKETING ONLINE",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/02/06/004/marketing-online.jpg"],
        total_images: 2,
        price: 15000000,
        price_display: "12 - 15 triệu/tháng",
        url: "/tuyen-dung-nhan-vien-marketing-id70610004",
        service_id: SERVICE_DISPLAY.STANDARD,
        publish_at: "2026-02-06T06:15:00+07:00",
        publish_display: "3 giờ trước",
        service_end: "2026-03-06T06:15:00+07:00",
        location: "Quận Hải Châu, Đà Nẵng",
        company_name: "CÔNG TY TNHH UNIQLO VIỆT NAM",
        company_image: "https://cloud.muaban.net/orgs/2025/01/04/004/uniqlo-logo.png",
        is_partner: false,
        org_id: 1004,
        org_level: 1,
        experience: 602, // 1-2 năm
        sort: 260206061500,
        job_sort: 5000,
        is_expired: false,
        phone: "0938456789",
        phone_display: "0938 456 ****",
        allow_apply: true,
        icon_pos: { x: "350", y: "400" },
        is_job_delete: false
    },
    {
        // 5. SAVE service - Tiết kiệm
        id: 70610005,
        user_id: 3605005,
        city_id: 13, // Cần Thơ
        district_id: 174, // Ninh Kiều
        category_id: 2,
        subcategory_id: 9,
        category_ids: [2, 9, 25],
        is_company: true,
        job_types: [25],
        title: "NHÂN VIÊN KẾ TOÁN TỔNG HỢP",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/02/06/005/accountant.jpg"],
        total_images: 1,
        price: 12000000,
        price_display: "10 - 12 triệu/tháng",
        url: "/tuyen-dung-ke-toan-tong-hop-id70610005",
        service_id: SERVICE_DISPLAY.SAVE,
        publish_at: "2026-02-06T05:00:00+07:00",
        publish_display: "4 giờ trước",
        service_end: "2026-03-06T05:00:00+07:00",
        location: "Quận Ninh Kiều, Cần Thơ",
        company_name: "CÔNG TY CP MASAN GROUP",
        company_image: "https://cloud.muaban.net/orgs/2025/01/05/005/masan-logo.png",
        is_partner: false,
        org_id: 1005,
        org_level: 2,
        experience: 601, // < 1 năm
        sort: 260206050000,
        job_sort: 4000,
        is_expired: false,
        phone: "0949567890",
        phone_display: "0949 567 ****",
        allow_apply: true,
        icon_pos: { x: "450", y: "500" },
        is_job_delete: false
    },
    {
        // 6. FREE service - Hiển thị miễn phí
        id: 70610006,
        user_id: 3605006,
        city_id: 30, // TP.HCM
        district_id: 363, // Quận 1
        category_id: 2,
        subcategory_id: 10,
        category_ids: [2, 10, 30],
        is_company: false,
        job_types: [30],
        title: "NHÂN VIÊN BÁN HÀNG PART-TIME",
        covers: [],
        total_images: 0,
        price: 0,
        price_display: "Thỏa thuận",
        url: "/tuyen-dung-ban-hang-parttime-id70610006",
        service_id: SERVICE_DISPLAY.FREE,
        publish_at: "2026-02-05T20:30:00+07:00",
        publish_display: "Hôm qua",
        service_end: "2026-03-05T20:30:00+07:00",
        location: "Quận 1, TP.HCM",
        sort: 260205203000,
        job_sort: 1000,
        is_expired: false,
        phone: "0950678901",
        phone_display: "0950 678 ****",
        allow_apply: true,
        icon_pos: { x: "550", y: "600" },
        is_job_delete: false
    },
    {
        // 7. HOT + URGENT service - Tin hot cần gấp
        id: 70610007,
        user_id: 3605007,
        city_id: 24, // Hà Nội
        district_id: 754, // Cầu Giấy
        category_id: 2,
        subcategory_id: 12,
        category_ids: [2, 12, 35],
        is_company: true,
        job_types: [35],
        title: "TUYỂN GẤP LẬP TRÌNH VIÊN JAVA - LÀM NGAY",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/02/06/007/java-developer.jpg"],
        total_images: 3,
        price: 45000000,
        price_display: "40 - 45 triệu/tháng",
        url: "/tuyen-dung-lap-trinh-vien-java-id70610007",
        service_id: SERVICE_DISPLAY.HOT,
        service_ids: [SERVICE_DISPLAY.HOT, SERVICE_DISPLAY.URGENT],
        publish_at: "2026-02-06T10:00:00+07:00",
        publish_display: "5 phút trước",
        service_end: "2026-02-20T10:00:00+07:00",
        location: "Quận Cầu Giấy, Hà Nội",
        company_name: "CÔNG TY TNHH LOTTE VIỆT NAM",
        company_image: "https://cloud.muaban.net/orgs/2025/01/07/007/lotte-logo.png",
        is_partner: true,
        org_id: 1007,
        org_level: 3,
        experience: 603, // 2-3 năm
        sort: 260206100000,
        job_sort: 9500,
        is_expired: false,
        phone: "0961789012",
        phone_display: "0961 789 ****",
        allow_apply: true,
        icon_pos: { x: "650", y: "700" },
        is_job_delete: false
    },
    {
        // 8. URGENT service - Cần gấp
        id: 70610008,
        user_id: 3605008,
        city_id: 30, // TP.HCM
        district_id: 368, // Quận 3
        category_id: 2,
        subcategory_id: 15,
        category_ids: [2, 15, 40],
        is_company: true,
        job_types: [40],
        title: "TUYỂN NHANH NHÂN VIÊN CHĂM SÓC KHÁCH HÀNG",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/02/06/008/customer-service.jpg"],
        total_images: 2,
        price: 10000000,
        price_display: "8 - 10 triệu/tháng",
        url: "/tuyen-dung-cham-soc-khach-hang-id70610008",
        service_id: SERVICE_DISPLAY.URGENT,
        service_ids: [SERVICE_DISPLAY.URGENT],
        publish_at: "2026-02-06T09:45:00+07:00",
        publish_display: "20 phút trước",
        service_end: "2026-02-15T09:45:00+07:00",
        location: "Quận 3, TP.HCM",
        company_name: "CÔNG TY CP FPT",
        company_image: "https://cloud.muaban.net/orgs/2025/01/08/008/fpt-logo.png",
        is_partner: false,
        org_id: 1008,
        org_level: 2,
        experience: 607, // Không yêu cầu
        sort: 260206094500,
        job_sort: 8500,
        is_expired: false,
        phone: "0972890123",
        phone_display: "0972 890 ****",
        allow_apply: true,
        icon_pos: { x: "750", y: "800" },
        is_job_delete: false
    },
    {
        // 9. Multiple services - Kết hợp nhiều dịch vụ
        id: 70610009,
        user_id: 3605009,
        city_id: 28, // Hải Phòng
        district_id: 345, // Ngô Quyền
        category_id: 2,
        subcategory_id: 18,
        category_ids: [2, 18, 45],
        is_company: true,
        job_types: [45],
        title: "QUẢN LÝ CỬA HÀNG THỜI TRANG CAO CẤP",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/02/06/009/store-manager.jpg"],
        total_images: 4,
        price: 30000000,
        price_display: "25 - 30 triệu/tháng",
        url: "/tuyen-dung-quan-ly-cua-hang-id70610009",
        service_id: SERVICE_DISPLAY.HIGHT,
        service_ids: [SERVICE_DISPLAY.HIGHT, SERVICE_DISPLAY.HOT],
        publish_at: "2026-02-06T08:00:00+07:00",
        publish_display: "2 giờ trước",
        service_end: "2026-03-06T08:00:00+07:00",
        location: "Quận Ngô Quyền, Hải Phòng",
        company_name: "CÔNG TY TNHH PANASONIC VIỆT NAM",
        company_image: "https://cloud.muaban.net/orgs/2025/01/09/009/panasonic-logo.png",
        is_partner: true,
        org_id: 1009,
        org_level: 3,
        experience: 604, // 3-5 năm
        sort: 260206080000,
        job_sort: 7500,
        is_expired: false,
        phone: "0983901234",
        phone_display: "0983 901 ****",
        allow_apply: true,
        icon_pos: { x: "850", y: "900" },
        is_job_delete: false
    },
    {
        // 10. Expired job - Tin đã hết hạn
        id: 70610010,
        user_id: 3605010,
        city_id: 15, // Đà Nẵng
        district_id: 193, // Thanh Khê
        category_id: 2,
        subcategory_id: 20,
        category_ids: [2, 20, 50],
        is_company: false,
        job_types: [50],
        title: "NHÂN VIÊN VĂN PHÒNG",
        covers: ["https://cloud.muaban.net/images/thumb-md/2026/01/30/010/office-staff.jpg"],
        total_images: 1,
        price: 8000000,
        price_display: "7 - 8 triệu/tháng",
        url: "/tuyen-dung-nhan-vien-van-phong-id70610010",
        service_id: SERVICE_DISPLAY.FREE,
        publish_at: "2026-01-30T10:00:00+07:00",
        publish_display: "1 tuần trước",
        service_end: "2026-02-05T10:00:00+07:00",
        location: "Quận Thanh Khê, Đà Nẵng",
        sort: 260130100000,
        job_sort: 500,
        is_expired: true,
        phone: "0994012345",
        phone_display: "0994 012 ****",
        allow_apply: false,
        icon_pos: { x: "950", y: "1000" },
        is_job_delete: false
    }
];

export const hotKeywordSuggestions: JobSuggests[] = [
    {
        id: 2868866,
        name: 'Nhân viên bán hàng quận 1',
        url: '/tag/nhan-vien-ban-hang-quan-1',
        hash_url: '6f51d9e5bd5bcf89965aa0ae5084eb89',
        filter: {
            id: 2868866,
            category_id: 14,
            city_id: 30,
            district_id: 363,
            refer_type_id: 99,
            refer_id: 590,
            url: '/tag/nhan-vien-ban-hang-quan-1',
            hash_url: '6f51d9e5bd5bcf89965aa0ae5084eb89',
        },
    },
    {
        id: 2868867,
        name: 'Tài xế xe tải quận 12',
        url: '/tag/tai-xe-xe-tai-quan-12',
        hash_url: '7f61a9e5bd5bcf89965aa0ae5084eb90',
        filter: {
            id: 2868867,
            category_id: 183,
            city_id: 30,
            district_id: 366,
            refer_type_id: 99,
            refer_id: 591,
            url: '/tag/tai-xe-xe-tai-quan-12',
            hash_url: '7f61a9e5bd5bcf89965aa0ae5084eb90',
        },
    },
    {
        id: 2868868,
        name: 'Thu ngân siêu thị quận Gò Vấp',
        url: '/tag/thu-ngan-sieu-thi-quan-go-vap',
        hash_url: '8f71b9e5bd5bcf89965aa0ae5084eb91',
        filter: {
            id: 2868868,
            category_id: 3066,
            city_id: 30,
            district_id: 377,
            refer_type_id: 99,
            refer_id: 592,
            url: '/tag/thu-ngan-sieu-thi-quan-go-vap',
            hash_url: '8f71b9e5bd5bcf89965aa0ae5084eb91',
        },
    },
    {
        id: 2868869,
        name: 'Nhân viên giao hàng quận Bình Thạnh',
        url: '/tag/nhan-vien-giao-hang-quan-binh-thanh',
        hash_url: '9f81c9e5bd5bcf89965aa0ae5084eb92',
        filter: {
            id: 2868869,
            category_id: 17,
            city_id: 30,
            district_id: 376,
            refer_type_id: 99,
            refer_id: 593,
            url: '/tag/nhan-vien-giao-hang-quan-binh-thanh',
            hash_url: '9f81c9e5bd5bcf89965aa0ae5084eb92',
        },
    },
    {
        id: 2868870,
        name: 'Trình dược viên bệnh viện quận 3',
        url: '/tag/trinh-duoc-vien-benh-vien-quan-3',
        hash_url: 'af91d9e5bd5bcf89965aa0ae5084eb93',
        filter: {
            id: 2868870,
            category_id: 7,
            city_id: 30,
            district_id: 368,
            refer_type_id: 99,
            refer_id: 594,
            url: '/tag/trinh-duoc-vien-benh-vien-quan-3',
            hash_url: 'af91d9e5bd5bcf89965aa0ae5084eb93',
        },
    },
];

// Dữ liệu mẫu cho tìm kiếm
export const recentSearches = [
    "Thợ mộc tại Thủ Đức",
    "Thư ký",
    "Kế toán ở Hóc Môn",
    "Giao hàng TP.HCM",
    "Tài xế quận 3"
];

export const defaultSeoTags = [
    { id: '1', label: 'Công nhân chăn nuôi', url: '/cong-nhan-chan-nuoi', color: '#fef3c7' },
    { id: '2', label: 'Công nhân nuôi lớn', url: '/cong-nhan-nuoi-lon', color: '#fee2e2' },
    { id: '3', label: 'Công nhân Acecook', url: '/cong-nhan-acecook', color: '#dbeafe' },
    { id: '4', label: 'Nhân viên bán hàng', url: '/nhan-vien-ban-hang', color: '#fef3c7' },
    { id: '5', label: 'Thợ may', url: '/tho-may', color: '#fee2e2' },
    { id: '6', label: 'Lái xe', url: '/lai-xe', color: '#dbeafe' },
    { id: '7', label: 'Bảo vệ', url: '/bao-ve', color: '#fef3c7' },
    { id: '8', label: 'Phục vụ nhà hàng', url: '/phuc-vu-nha-hang', color: '#fee2e2' },
];

// Dữ liệu mẫu cho bộ lọc
export const industries = [
    'Tất cả',
    'Bán hàng tại quầy',
    'Bảo vệ',
    'Bốc vác',
    'Buông phòng',
    'Các ngành nghề khác',
    'Cất tóc, gội đầu',
    'Chăm sóc khách hàng',
    'Công nhân',
    'Công nhân dệt may',
    'Công nhân điện và điện tử',
    'Công nhân thời vụ',
    'Công nhân thực phẩm và đồ uống',
    'Đầu bếp',
    'Giao chợ hàng',
    'Giáo viên',
    'Giúp việc, tạp vụ',
    'Hành chính nhân sự'
];

export const salaryRanges = [
    'Tất cả',
    'Dưới 5 triệu',
    '5 - 10 triệu',
    '10 - 15 triệu',
    '15 - 20 triệu',
    '20 - 30 triệu',
    'Trên 30 triệu',
    'Thỏa thuận'
];

export const salaryRangeOptions = [
    { label: 'Dưới 3 triệu', min: 0, max: 3 },
    { label: '3 - 5 triệu', min: 3, max: 5 },
    { label: '5 - 7 triệu', min: 5, max: 7 },
    { label: '7 - 10 triệu', min: 7, max: 10 },
    { label: '10 - 15 triệu', min: 10, max: 15 },
    { label: '15 - 20 triệu', min: 15, max: 20 },
    { label: '20 - 25 triệu', min: 20, max: 25 },
    { label: '25 - 35 triệu', min: 25, max: 35 },
    { label: '35 - 50 triệu', min: 35, max: 50 },
    { label: '50 triệu - 5 tỷ', min: 50, max: 5000 },
];

export const jobTypes = [
    'Tất cả',
    'Toàn thời gian',
    'Bán thời gian',
    'Thời vụ - Ngắn hạn',
    'Thực tập',
    'Làm tại nhà'
];

export const educationLevels = [
    'Trung học',
    'Trung cấp/Nghề',
    'Cao đẳng',
    'Đại học',
    'Sau đại học',
    'Khác'
];

export const experienceLevels = [
    '< 1 năm',
    '1-2 năm',
    '2-3 năm',
    '3-5 năm',
    'Trên 5 năm',
    'Không yêu cầu'
];

// Dữ liệu mẫu cho địa điểm
export const provinces = [
    'Toàn quốc',
    'Hồ Chí Minh',
    'Hà Nội',
    'Đà Nẵng',
    'Cần Thơ',
    'Hải Phòng',
    'Bình Dương',
    'Đồng Nai',
    'Bà Rịa - Vũng Tàu',
    'Khánh Hòa',
    'Lâm Đồng',
    'Thừa Thiên Huế',
    'Quảng Nam',
    'Kiên Giang'
];

export const districtsByProvince: { [key: string]: string[] } = {
    'Hồ Chí Minh': [
        'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5',
        'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10',
        'Quận 11', 'Quận 12', 'Thủ Đức', 'Bình Thạnh', 'Gò Vấp',
        'Phú Nhuận', 'Tân Bình', 'Tân Phú', 'Bình Tân'
    ],
    'Hà Nội': [
        'Ba Đình', 'Hoàn Kiếm', 'Tây Hồ', 'Long Biên', 'Cầu Giấy',
        'Đống Đa', 'Hai Bà Trưng', 'Hoàng Mai', 'Thanh Xuân'
    ]
};

// Dữ liệu mẫu cho thẻ SEO
export interface SeoTag {
    id: string;
    label: string;
    url: string;
    color?: string;
}

export const seoTags: SeoTag[] = [
    { id: '1', label: 'Công nhân chăn nuôi', url: '/cong-nhan-chan-nuoi', color: '#fef3c7' },
    { id: '2', label: 'Công nhân nuôi lớn', url: '/cong-nhan-nuoi-lon', color: '#fee2e2' },
    { id: '3', label: 'Công nhân Acecook', url: '/cong-nhan-acecook', color: '#dbeafe' },
    { id: '4', label: 'Nhân viên bán hàng', url: '/nhan-vien-ban-hang', color: '#fef3c7' },
    { id: '5', label: 'Thợ may', url: '/tho-may', color: '#fee2e2' },
    { id: '6', label: 'Lái xe', url: '/lai-xe', color: '#dbeafe' },
    { id: '7', label: 'Bảo vệ', url: '/bao-ve', color: '#fef3c7' },
    { id: '8', label: 'Phục vụ nhà hàng', url: '/phuc-vu-nha-hang', color: '#fee2e2' },
];