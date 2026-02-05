import { CardProductType } from "@/components/listing/card-product";

// Logo công ty mẫu - dùng hình đại diện
const PLACEHOLDER_LOGO = "@/assets/images/image_logo.png";

export const sampleProducts: CardProductType[] = [
    {
        id: "JOB001",
        jobTitle: "Frontend Developer React Native",
        companyName: "Tech Solutions Inc.",
        companyLogo: require("@/assets/images/image_logo.png"),
        salaryMin: 15,
        salaryMax: 25,
        jobCategory: "IT - Software",
        location: "Ho Chi Minh City",
        benefits: [
            "Health insurance",
            "13th month salary",
            "Remote work option"
        ],
        isHot: true,
        isUrgent: true,
        url: "/it-software/frontend-developer-react-native",
        phoneNumber: "033 985 ****",
        postedTime: "3 phút trước"
    },
    {
        id: "JOB002",
        jobTitle: "Senior Backend Engineer",
        companyName: "Fintech Global",
        companyLogo: require("@/assets/images/image_logo.png"),
        salaryMin: 25,
        salaryMax: 40,
        jobCategory: "IT - Software",
        location: "Hanoi",
        benefits: [
            "Stock options",
            "Flexible hours",
            "Premium healthcare"
        ],
        isHot: true,
        isUrgent: false,
        url: "/it-software/senior-backend-engineer",
        phoneNumber: "098 765 ****",
        postedTime: "5 phút trước"
    },
    {
        id: "JOB003",
        jobTitle: "Cần tuyển gấp nhân viên bán hàng, trực quầy đi làm ngay",
        companyName: "Công Ty TNHH Thời Trang & Mỹ Phẩm Âu Châu (ACFC)",
        companyLogo: require("@/assets/images/image_logo.png"),
        salaryMin: 14.5,
        salaryMax: 21.5,
        jobCategory: "Giúp việc, tạp vụ",
        location: "Huyện Xuyên Mộc, Bà Rịa - Vũng Tàu",
        benefits: [
            "Nhận lương cạnh tranh, môi trường chuyên nghiệp v...",
            "Thưởng hiệu suất hàng năm (2 lần/năm)",
            "Lương và thưởng theo năng lực"
        ],
        isHot: true,
        isUrgent: true,
        url: "/giup-viec/nhan-vien-ban-hang",
        phoneNumber: "033 985 ****",
        postedTime: "3 phút trước"
    },
    {
        id: "JOB004",
        jobTitle: "DevOps Engineer",
        companyName: "Cloud Services Co.",
        companyLogo: require("@/assets/images/image_logo.png"),
        salaryMin: 18,
        salaryMax: 30,
        jobCategory: "IT - Infrastructure",
        location: "Remote",
        benefits: [
            "Full remote",
            "AWS/Azure certification support",
            "Equipment allowance"
        ],
        isHot: false,
        isUrgent: false,
        url: "/it-infrastructure/devops-engineer",
        phoneNumber: "032 165 ****",
        postedTime: "1 giờ trước"
    },
    {
        id: "JOB005",
        jobTitle: "UI/UX Designer",
        companyName: "Creative Agency X",
        companyLogo: require("@/assets/images/image_logo.png"),
        salaryMin: 10,
        salaryMax: 18,
        jobCategory: "Design",
        location: "Ho Chi Minh City",
        benefits: [
            "Creative freedom",
            "Apple equipment",
            "Learning stipend"
        ],
        isHot: true,
        isUrgent: true,
        url: "/design/ui-ux-designer",
        phoneNumber: "078 901 ****",
        postedTime: "30 phút trước"
    }
];

// Dữ liệu mẫu cho tìm kiếm
export const recentSearches = [
    "Thợ mộc tại Thủ Đức",
    "Thư ký",
    "Kế toán ở Hóc Môn",
    "Giao hàng TP.HCM",
    "Tài xế quận 3"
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