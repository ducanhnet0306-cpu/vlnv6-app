import { CardProductType } from "@/components/listing/card-product";

// Sample company logo - using a placeholder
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